import type { SupabaseClient } from '@supabase/supabase-js';

import { logFailure } from '@/utils/error-report';
import type { Practice } from '@/utils/life-plan';
import type { PrayedChaplet } from '@/utils/rosary-counters';

// Everything the person marks is saved on the device first and sent to Supabase afterwards.
// "rows" is the last copy received from the database and "pending" are the changes it has not
// confirmed yet. What the screens show is always the first with the second on top.

export type Rows = {
  life_plan_practices: Practice;
  life_plan_marks: { practice_id: string; done_on: string };
  mass_attendances: { attended_on: string };
  confessions: { confessed_on: string };
  prayer_marks: { prayed_on: string; prayer_id: string };
  /** Only those of a mark of the plan or of the assistant. The counter reads and keeps the whole list. */
  rosary_completions: PrayedChaplet;
};

export type TableName = keyof Rows;
export type Snapshot = { [T in TableName]: Record<string, Rows[T]> };

/** A row to save or, when "remove" is true, to delete. "id" tells apart two edits of one row. */
export type Change<T extends TableName = TableName> = {
  [K in T]: { id: string; table: K; row: Rows[K]; remove: boolean };
}[T];

export type DevotionData = { rows: Snapshot; pending: Record<string, Change> };

const PRACTICE_COLUMNS =
  'id, title, description, category, frequency, weekdays, time_of_day, tracker, created_at';

const PRIMARY_KEYS: { [T in TableName]: (keyof Rows[T] & string)[] } = {
  life_plan_practices: ['id'],
  life_plan_marks: ['practice_id', 'done_on'],
  mass_attendances: ['attended_on'],
  confessions: ['confessed_on'],
  prayer_marks: ['prayed_on', 'prayer_id'],
  rosary_completions: ['id'],
};

// A practice must exist before its marks, so the order matters.
const TABLES = Object.keys(PRIMARY_KEYS) as TableName[];

export const emptySnapshot = (): Snapshot => ({
  life_plan_practices: {},
  life_plan_marks: {},
  mass_attendances: {},
  confessions: {},
  prayer_marks: {},
  rosary_completions: {},
});

export const emptyData = (): DevotionData => ({ rows: emptySnapshot(), pending: {} });

function rowKey(table: TableName, row: object): string {
  return PRIMARY_KEYS[table].map((column) => (row as Record<string, string>)[column]).join('|');
}

const changeKey = (change: Change) => `${change.table}/${rowKey(change.table, change.row)}`;

/** Adds changes to the ones waiting. Removing a practice also forgets its marks. */
export function addChanges(data: DevotionData, changes: Change[]): DevotionData {
  const pending = { ...data.pending };

  for (const change of changes) {
    pending[changeKey(change)] = change;

    if (change.table === 'life_plan_practices' && change.remove) {
      for (const [key, other] of Object.entries(pending)) {
        if (other.table === 'life_plan_marks' && other.row.practice_id === change.row.id) {
          delete pending[key];
        }
      }
    }
  }

  return { ...data, pending };
}

function applyChanges(rows: Snapshot, changes: Change[]): Snapshot {
  const next: Record<TableName, Record<string, unknown>> = {
    life_plan_practices: { ...rows.life_plan_practices },
    life_plan_marks: { ...rows.life_plan_marks },
    mass_attendances: { ...rows.mass_attendances },
    confessions: { ...rows.confessions },
    prayer_marks: { ...rows.prayer_marks },
    rosary_completions: { ...rows.rosary_completions },
  };

  for (const { table, row, remove } of changes) {
    if (remove) {
      delete next[table][rowKey(table, row)];
    } else {
      next[table][rowKey(table, row)] = row;
    }
  }

  return next as Snapshot;
}

export function currentRows(data: DevotionData): Snapshot {
  return applyChanges(data.rows, Object.values(data.pending));
}

/** Moves the confirmed changes to "rows", except those edited again while they were sent. */
export function settleChanges(
  data: DevotionData,
  sent: Change[],
  rejected: Change[] = [],
): DevotionData {
  const pending = { ...data.pending };

  for (const change of [...sent, ...rejected]) {
    if (pending[changeKey(change)]?.id === change.id) {
      delete pending[changeKey(change)];
    }
  }

  return { rows: applyChanges(data.rows, sent), pending };
}

/** Postgres refused the values (classes 22 and 23): sending the same row again never works. */
function isRefusedForGood(error: { code?: string }) {
  return /^(22|23)...$/.test(error.code ?? '');
}

/**
 * Sends the changes and reports what happened to each. `error` is set when some of them are
 * still waiting, for instance without internet.
 */
export async function sendChanges(supabase: SupabaseClient, userId: string, changes: Change[]) {
  const sent: Change[] = [];
  const rejected: Change[] = [];

  const save = async (table: TableName, group: Change[]) => {
    const { error } = await supabase.from(table).upsert(
      group.map(({ row }) => {
        // The database sets "created_at" itself and does not let it be edited.
        const { created_at, ...values } = row as { created_at?: string };
        return { ...values, user_id: userId };
      }),
      {
        onConflict:
          table === 'life_plan_practices' ||
          table === 'life_plan_marks' ||
          table === 'rosary_completions'
            ? PRIMARY_KEYS[table].join(',')
            : ['user_id', ...PRIMARY_KEYS[table]].join(','),
        ignoreDuplicates: table !== 'life_plan_practices',
      },
    );
    return error;
  };

  try {
    for (const table of TABLES) {
      const group = changes.filter((change) => change.table === table && !change.remove);

      if (group.length === 0) {
        continue;
      }

      const error = await save(table, group);

      if (!error) {
        sent.push(...group);
      } else if (isRefusedForGood(error)) {
        // One bad row refuses the whole group, so find it and keep the others.
        for (const change of group) {
          const rowError = await save(table, [change]);

          if (!rowError) {
            sent.push(change);
          } else if (isRefusedForGood(rowError)) {
            logFailure('O banco recusou um registro.', rowError);
            rejected.push(change);
          } else {
            throw rowError;
          }
        }
      } else {
        throw error;
      }
    }

    for (const change of changes.filter(({ remove }) => remove)) {
      let query = supabase.from(change.table).delete().eq('user_id', userId);

      for (const column of PRIMARY_KEYS[change.table]) {
        query = query.eq(column, (change.row as Record<string, string>)[column]);
      }

      const { error } = await query;

      if (error) {
        throw error;
      }

      sent.push(change);
    }

    return { sent, rejected, error: null };
  } catch (error) {
    return { sent, rejected, error };
  }
}

const PAGE_SIZE = 1000;

/** Supabase returns at most 1000 rows per request, so longer lists come in pages. */
async function fetchTable<T extends TableName>(
  supabase: SupabaseClient,
  userId: string,
  table: T,
  since?: { column: string; day: string },
): Promise<Record<string, Rows[T]>> {
  const columns =
    table === 'life_plan_practices' ? PRACTICE_COLUMNS : PRIMARY_KEYS[table].join(', ');
  const result: Record<string, Rows[T]> = {};

  for (let from = 0; ; from += PAGE_SIZE) {
    let query = supabase.from(table).select(columns).eq('user_id', userId);

    if (since) {
      query = query.gte(since.column, since.day);
    }

    for (const column of PRIMARY_KEYS[table]) {
      query = query.order(column);
    }

    const { data, error } = await query.range(from, from + PAGE_SIZE - 1);

    if (error) {
      throw error;
    }

    for (const row of data as unknown as Rows[T][]) {
      result[rowKey(table, row)] = row;
    }

    if (data.length < PAGE_SIZE) {
      return result;
    }
  }
}

/** All Masses and confessions, and the marks since the given day, which is as far as the screens go back. */
export async function fetchSnapshot(
  supabase: SupabaseClient,
  userId: string,
  marksSince: string,
): Promise<Snapshot> {
  const [practices, marks, masses, confessions, prayers] = await Promise.all([
    fetchTable(supabase, userId, 'life_plan_practices'),
    fetchTable(supabase, userId, 'life_plan_marks', { column: 'done_on', day: marksSince }),
    fetchTable(supabase, userId, 'mass_attendances'),
    fetchTable(supabase, userId, 'confessions'),
    fetchTable(supabase, userId, 'prayer_marks', { column: 'prayed_on', day: marksSince }),
  ]);

  return {
    life_plan_practices: practices,
    life_plan_marks: marks,
    mass_attendances: masses,
    confessions,
    prayer_marks: prayers,
    rosary_completions: {},
  };
}
