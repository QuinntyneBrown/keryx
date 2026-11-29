using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Audit;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-101 AC5, AC6, AC7; L2-108 AC1
// Description: A dashboard is its owner's alone. Renaming, setting as default or deleting another
// staff member's dashboard by its id answers 404 dashboard_not_found, as an unknown id does, and
// changes nothing of theirs: their names, their default, their dashboards and the audit trail
// stay as they were.
public sealed class AnotherPersonsDashboardTests
{
    [Theory]
    [InlineData("rename")]
    [InlineData("default")]
    [InlineData("delete")]
    public async Task Given_another_staff_members_dashboard_When_it_is_changed_Then_it_is_404_dashboard_not_found_and_nothing_changes(string action)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var owner = await StaffClient.OpenAsync(factory, "staff-first");
        await DashboardCards.DefaultAsync(owner);
        var theirs = await SetDefaultDashboardTests.CreateAsync(owner, "Events desk");
        var before = (await ListAsync(owner)).GetRawText();
        var entries = await EntryCountAsync(factory);
        using var client = await StaffClient.OpenAsync(factory, "staff-second");
        await DashboardCards.DefaultAsync(client);

        using var response = action switch
        {
            "rename" => await RenameDashboardTests.RenameAsync(client, theirs, """{"name":"Taken over"}""", "\"1\""),
            "default" => await SetDefaultDashboardTests.SetDefaultAsync(client, theirs),
            _ => await DeleteDashboardTests.DeleteAsync(client, theirs),
        };

        await DashboardCards.ProblemAsync(response, HttpStatusCode.NotFound, "dashboard_not_found");
        Assert.Equal(before, (await ListAsync(owner)).GetRawText());
        Assert.Equal(entries + 1, await EntryCountAsync(factory));
        var mine = await ListAsync(client);
        Assert.Equal(["My dashboard"], mine.GetProperty("items").EnumerateArray().Select(item => item.GetProperty("name").GetString()));
    }

    private static Task<JsonElement> ListAsync(HttpClient client) =>
        client.GetFromJsonAsync<JsonElement>(new Uri("/admin/v1/dashboards", UriKind.Relative), TestContext.Current.CancellationToken);

    /// <summary>The audit trail's entries: the second person's own "My dashboard" adds the one.</summary>
    private static async Task<int> EntryCountAsync(ApiFactory factory)
    {
        await using var store = TestStore.Open(factory.Store);
        return await store.AuditEntries.CountAsync(TestContext.Current.CancellationToken);
    }
}
