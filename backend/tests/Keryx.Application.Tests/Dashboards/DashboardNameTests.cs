using Keryx.Domain.Dashboards;

namespace Keryx.Application.Tests.Dashboards;

// Unit Test
// Traces to: L2-101 AC2, AC3
// Description: A dashboard's name is 1 to 60 characters once trimmed, with no control character,
// and two names are the same ignoring case and surrounding spaces. One case per row of the name
// table, which the admin app's dashboardNameValidation tests share (Keep named dashboards design).
public sealed class DashboardNameTests
{
    /// <summary>The name table: a name as sent, and whether it is accepted.</summary>
    public static TheoryData<string, bool> Names { get; } = new()
    {
        { "Events desk", true },
        { "  Events desk  ", true },
        { "", false },
        { "   ", false },
        { new string('a', 60), true },
        { new string('a', 61), false },
        { " " + new string('a', 60) + " ", true },
        { "Events\tdesk", false },
        { "Events\u0000desk", false },
        { "Événements · Toronto", true },
    };

    [Theory]
    [MemberData(nameof(Names))]
    public void A_name_is_accepted_by_its_row(string name, bool accepted) =>
        Assert.Equal(accepted, DashboardName.IsValid(name));

    [Fact]
    public void No_name_is_refused() => Assert.False(DashboardName.IsValid(null));

    [Theory]
    [InlineData("My dashboard", "MY DASHBOARD")]
    [InlineData("  my dashboard ", "MY DASHBOARD")]
    [InlineData("Événements", "ÉVÉNEMENTS")]
    public void Names_match_ignoring_case_and_surrounding_spaces(string name, string key) =>
        Assert.Equal(key, DashboardName.Normalize(name));
}
