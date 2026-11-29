/** The switcher's count after the dashboard's name: "· 3 dashboards", "· 1 dashboard" (L2-100 AC6). */
export function dashboardCountLabel(count: number): string {
  return `· ${count} ${count === 1 ? 'dashboard' : 'dashboards'}`;
}
