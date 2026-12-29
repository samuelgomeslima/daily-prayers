/**
 * The closed test that Google Play asks for before the app goes public. Google is the one who keeps
 * the e-mails of the testers, in a Google Group, so they never reach our database.
 */
export const ANDROID_TEST: { groupUrl: `https://${string}` | ''; optInUrl: `https://${string}` | '' } = {
  /** The group of testers: https://groups.google.com/g/<group>. Without it, nobody is invited. */
  groupUrl: 'https://groups.google.com/g/teste-santificai-vos',
  /**
   * https://play.google.com/apps/testing/<package>. Only fill it after opening it from an account of
   * the group: Google Play takes some hours to turn it on. Without it, the page promises no app yet.
   */
  optInUrl: '',
};
