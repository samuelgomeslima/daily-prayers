export type Mass = {
  /** 0 is Sunday, as in Date.prototype.getDay(). */
  day: number;
  /** "HH:MM", or null when the source gives no time. */
  time: string | null;
  name: string;
  neighborhood: string | null;
  notes: string[];
};

export type ConfessionPlace = {
  name: string;
  address: string;
  neighborhood: string | null;
  city: string | null;
  phone: string | null;
  /** Null when the source does not tie the confessions to specific days. */
  days: number[] | null;
  schedule: string[];
};

export type MassTimes = {
  source: { name: string; credit: string; url: string; updatedAt: string | null };
  fetchedAt: string;
  notices: { day: number; text: string }[];
  masses: Mass[];
  confessions: ConfessionPlace[];
};

type Filter = { day: number; neighborhood?: string | null; search?: string };

export function filterMasses(masses: Mass[], filter: Filter): Mass[];
export function groupMassesByTime(masses: Mass[]): { time: string | null; masses: Mass[] }[];
export function filterConfessions(confessions: ConfessionPlace[], filter: Filter): ConfessionPlace[];
export function listNeighborhoods(items: { neighborhood: string | null }[]): string[];
