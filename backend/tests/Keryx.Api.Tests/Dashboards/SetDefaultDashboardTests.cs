using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Audit;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-101 AC6; L2-100 AC4; L2-105 AC5; L2-108 AC1
// Description: Staff make another of their dashboards their default: it is answered as the
// default, the previous one is no longer marked, the list names it as the default from then on,
// and the change is audited as dashboard_default_set. Asked of the default itself, nothing changes
// and nothing is audited.
public sealed class SetDefaultDashboardTests
{
    private const string Subject = "staff-default-setter";

    [Fact]
    public async Task Given_a_dashboard_that_is_not_the_default_When_it_is_set_as_default_Then_it_is_the_default_from_then_on()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory, Subject);
        var (previous, _) = await DashboardCards.DefaultAsync(client);
        var id = await CreateAsync(client, "Events desk");

        using var response = await SetDefaultAsync(client, id);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var dashboard = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(id, dashboard.GetProperty("id").GetString());
        Assert.True(dashboard.GetProperty("is_default").GetBoolean());
        Assert.Equal(1, dashboard.GetProperty("version").GetInt32());
        var page = await ListAsync(client);
        Assert.Equal(id, page.GetProperty("default_id").GetString());
        Assert.Equal([false, true], page.GetProperty("items").EnumerateArray().Select(item => item.GetProperty("is_default").GetBoolean()));
        var before = await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{previous}", UriKind.Relative), TestContext.Current.CancellationToken);
        Assert.False(before.GetProperty("is_default").GetBoolean());
        Assert.Equal([(Subject, AuditAction.DashboardDefaultSet, id)], await DefaultEntriesAsync(factory));
    }

    [Fact]
    public async Task Given_the_default_When_it_is_set_as_default_Then_nothing_changes_and_nothing_is_audited()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DashboardCards.DefaultAsync(client);

        using var response = await SetDefaultAsync(client, id);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True((await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken)).GetProperty("is_default").GetBoolean());
        Assert.Equal(id, (await ListAsync(client)).GetProperty("default_id").GetString());
        Assert.Empty(await DefaultEntriesAsync(factory));
    }

    internal static Task<HttpResponseMessage> SetDefaultAsync(HttpClient client, string id) =>
        DashboardCards.SendAsync(client, HttpMethod.Post, new Uri($"/admin/v1/dashboards/{id}/default", UriKind.Relative), null, null);

    internal static async Task<string> CreateAsync(HttpClient client, string name)
    {
        using var made = await CreateDashboardTests.CreateAsync(client, JsonSerializer.Serialize(new { name, start = "default_layout" }));
        Assert.Equal(HttpStatusCode.Created, made.StatusCode);
        return (await made.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken)).GetProperty("id").GetString()!;
    }

    private static Task<JsonElement> ListAsync(HttpClient client) =>
        client.GetFromJsonAsync<JsonElement>(new Uri("/admin/v1/dashboards", UriKind.Relative), TestContext.Current.CancellationToken);

    private static async Task<List<(string, AuditAction, string)>> DefaultEntriesAsync(ApiFactory factory)
    {
        await using var store = TestStore.Open(factory.Store);
        var entries = await store.AuditEntries.Where(entry => entry.Action == AuditAction.DashboardDefaultSet).OrderBy(entry => entry.Id)
            .ToListAsync(TestContext.Current.CancellationToken);
        return [.. entries.Select(entry => (entry.SubjectId, entry.Action, entry.TargetId))];
    }
}
