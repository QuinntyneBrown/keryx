using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Audit;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-101 AC7, AC8; L2-105 AC5; L2-108 AC1
// Description: Staff delete one of their dashboards: it and its cards are gone, the others stay
// as they are, the answer names the default, and the change is audited as dashboard_deleted.
// Deleting the default makes the oldest remaining dashboard the default; the only dashboard
// cannot be deleted (409 last_dashboard) and nothing changes.
public sealed class DeleteDashboardTests
{
    private const string Subject = "staff-dashboard-deleter";

    [Fact]
    public async Task Given_a_dashboard_that_is_not_the_default_When_it_is_deleted_Then_it_and_its_cards_are_gone_and_the_default_stays()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory, Subject);
        var (first, cards) = await DashboardCards.DefaultAsync(client);
        var id = await SetDefaultDashboardTests.CreateAsync(client, "Events desk");

        using var response = await DeleteAsync(client, id);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var answer = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal([("default_id", first)], answer.EnumerateObject().Select(property => (property.Name, property.Value.GetString())));
        using var gone = await client.GetAsync(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
        await DashboardCards.ProblemAsync(gone, HttpStatusCode.NotFound, "dashboard_not_found");
        Assert.Equal([first], await IdsAsync(client));
        Assert.Equal(cards, await DashboardCards.CardsAsync(client, first));
        Assert.Equal(cards.Count, await CardCountAsync(factory));
        Assert.Equal([(Subject, AuditAction.DashboardDeleted, id)], await DeletedEntriesAsync(factory));
    }

    [Fact]
    public async Task Given_the_default_of_three_When_it_is_deleted_Then_the_oldest_remaining_is_the_default()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (first, _) = await DashboardCards.DefaultAsync(client);
        var second = await SetDefaultDashboardTests.CreateAsync(client, "Events desk");
        factory.Time.Advance(TimeSpan.FromMinutes(1));
        var third = await SetDefaultDashboardTests.CreateAsync(client, "Sunday checks");
        using (var made = await SetDefaultDashboardTests.SetDefaultAsync(client, third))
        {
            Assert.Equal(HttpStatusCode.OK, made.StatusCode);
        }

        using var response = await DeleteAsync(client, third);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var answer = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(first, answer.GetProperty("default_id").GetString());
        var page = await client.GetFromJsonAsync<JsonElement>(new Uri("/admin/v1/dashboards", UriKind.Relative), TestContext.Current.CancellationToken);
        Assert.Equal(first, page.GetProperty("default_id").GetString());
        Assert.Equal([first, second], await IdsAsync(client));
    }

    [Fact]
    public async Task Given_the_default_When_the_oldest_remaining_was_made_later_Then_it_is_the_default()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (first, _) = await DashboardCards.DefaultAsync(client);
        factory.Time.Advance(TimeSpan.FromMinutes(1));
        var second = await SetDefaultDashboardTests.CreateAsync(client, "Events desk");
        factory.Time.Advance(TimeSpan.FromMinutes(1));
        await SetDefaultDashboardTests.CreateAsync(client, "Sunday checks");

        using var response = await DeleteAsync(client, first);

        var answer = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(second, answer.GetProperty("default_id").GetString());
    }

    [Fact]
    public async Task Given_the_only_dashboard_When_it_is_deleted_Then_it_is_409_last_dashboard_and_nothing_changes()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DashboardCards.DefaultAsync(client);

        using var response = await DeleteAsync(client, id);

        await DashboardCards.ProblemAsync(response, HttpStatusCode.Conflict, "last_dashboard");
        Assert.Equal([id], await IdsAsync(client));
        Assert.Equal(cards, await DashboardCards.CardsAsync(client, id));
        Assert.Empty(await DeletedEntriesAsync(factory));
    }

    internal static Task<HttpResponseMessage> DeleteAsync(HttpClient client, string id) =>
        DashboardCards.SendAsync(client, HttpMethod.Delete, new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), null, null);

    private static async Task<List<string>> IdsAsync(HttpClient client)
    {
        var page = await client.GetFromJsonAsync<JsonElement>(new Uri("/admin/v1/dashboards", UriKind.Relative), TestContext.Current.CancellationToken);
        return [.. page.GetProperty("items").EnumerateArray().Select(item => item.GetProperty("id").GetString()!)];
    }

    private static async Task<int> CardCountAsync(ApiFactory factory)
    {
        await using var store = TestStore.Open(factory.Store);
        return await store.DashboardCards.CountAsync(TestContext.Current.CancellationToken);
    }

    private static async Task<List<(string, AuditAction, string)>> DeletedEntriesAsync(ApiFactory factory)
    {
        await using var store = TestStore.Open(factory.Store);
        var entries = await store.AuditEntries.Where(entry => entry.Action == AuditAction.DashboardDeleted).OrderBy(entry => entry.Id)
            .ToListAsync(TestContext.Current.CancellationToken);
        return [.. entries.Select(entry => (entry.SubjectId, entry.Action, entry.TargetId))];
    }
}
