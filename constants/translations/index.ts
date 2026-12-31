import { assistant } from './assistant';
import type { Catalogue } from './catalogue';
import { confession } from './confession';
import { library } from './library';
import { lifePlan } from './life-plan';
import { liturgicalYear } from './liturgical-year';
import { messages } from './messages';
import { novenaReminders } from './novena-reminders';
import { privacy } from './privacy';
import { rosary } from './rosary';
import { screens } from './screens';

/** A text without an entry here is shown in Portuguese, and the test of this folder tells which. */
export const TRANSLATIONS: Catalogue = {
  ...screens,
  ...messages,
  ...liturgicalYear,
  ...confession,
  ...lifePlan,
  ...novenaReminders,
  ...privacy,
  ...rosary,
  ...library,
  ...assistant,
};
