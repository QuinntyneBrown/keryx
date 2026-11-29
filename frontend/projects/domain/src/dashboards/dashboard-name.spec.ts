import { dashboardCountLabel, dashboardNameValidation } from '../public-api';

// The switcher's count after the dashboard's name (L2-100 AC6).
describe('dashboardCountLabel', () => {
  it.each([
    [1, '· 1 dashboard'],
    [2, '· 2 dashboards'],
    [20, '· 20 dashboards'],
  ] as const)('%i reads %s', (count, words) => {
    expect(dashboardCountLabel(count)).toBe(words);
  });
});

// The name table the backend's DashboardNameTests share (L2-101 AC2): 1 to 60 characters once
// trimmed, none of them a control character.
describe('dashboardNameValidation', () => {
  it.each([
    ['Events desk', null],
    ['  Events desk  ', null],
    ['', 'Enter a name of 1 to 60 characters.'],
    ['   ', 'Enter a name of 1 to 60 characters.'],
    ['a'.repeat(60), null],
    ['a'.repeat(61), 'Enter a name of 1 to 60 characters.'],
    [` ${'a'.repeat(60)} `, null],
    ['Events\tdesk', 'Enter a name of 1 to 60 characters.'],
    ['Events\u0000desk', 'Enter a name of 1 to 60 characters.'],
    ['Événements · Toronto', null],
  ] as const)('%j reads %s', (name, error) => {
    expect(dashboardNameValidation(name)).toBe(error);
  });
});
