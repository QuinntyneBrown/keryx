/** The switcher's count after the dashboard's name: "· 3 dashboards", "· 1 dashboard" (L2-100 AC6). */
export function dashboardCountLabel(count: number): string {
  return `· ${count} ${count === 1 ? 'dashboard' : 'dashboards'}`;
}

/** The longest name a dashboard takes, once trimmed (L2-101 AC2). */
export const MAX_DASHBOARD_NAME_LENGTH = 60;

export const DASHBOARD_NAME_MESSAGE = 'Enter a name of 1 to 60 characters.';

/**
 * What is wrong with a dashboard's name, or null when it may be sent (L2-101 AC2): trimmed, it
 * is 1 to 60 characters, none of them a control character (Unicode category Cc), as the API's
 * `DashboardName` rule reads it.
 */
export function dashboardNameValidation(name: string): string | null {
  const trimmed = name.trim();
  const valid =
    trimmed.length >= 1 && trimmed.length <= MAX_DASHBOARD_NAME_LENGTH && !/\p{Cc}/u.test(trimmed);
  return valid ? null : DASHBOARD_NAME_MESSAGE;
}

/** What the name field says when the API answers `dashboard_name_taken` (L2-101 AC3). */
export const DASHBOARD_NAME_TAKEN_MESSAGE = 'You already have a dashboard with this name.';
