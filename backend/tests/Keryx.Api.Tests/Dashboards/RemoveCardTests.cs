using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Audit;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-103 AC5; L2-105 AC2, AC5; L2-108 AC1
// Description: Staff remove one card of their dashboard with the version they read: the card is
// gone, the others keep their order with no gap, the version goes up and the change is audited as
// card_removed. Added again at its former position (Undo), it returns there. An unknown card, a
// stale or missing version and another person's dashboard are each refused and change nothing.
public sealed class RemoveCardTests
{
    private const string Subject = "staff-card-remover";

    [Fact]
    public async Task Given_nine_cards_When_the_fifth_is_removed_Then_eight_remain_in_order_and_the_version_is_2()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory, Subject);
        var (id, before) = await DashboardCards.DefaultAsync(client);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Delete, DashboardCards.Card(id, before[4]), null, "\"1\"");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("\"2\"", response.Headers.ETag?.ToString());
        var dashboard = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(2, dashboard.GetProperty("version").GetInt32());
        Assert.Equal(before.Where((_, index) => index != 4), dashboard.GetProperty("cards").EnumerateArray().Select(card => card.GetProperty("id").GetString()));
        Assert.Equal(before.Where((_, index) => index != 4), await DashboardCards.CardsAsync(client, id));
        Assert.Equal([(Subject, AuditAction.CardRemoved, id, factory.Time.GetUtcNow(), 0)], await CardEntriesAsync(factory));
    }

    [Fact]
    public async Task Given_a_removed_card_When_it_is_added_again_at_its_position_Then_it_returns_to_its_place()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);
        using (var removed = await DashboardCards.SendAsync(client, HttpMethod.Delete, DashboardCards.Card(id, before[4]), null, "\"1\""))
        {
            Assert.Equal(HttpStatusCode.OK, removed.StatusCode);
        }

        using var response = await DashboardCards.SendAsync(
            client, HttpMethod.Post, DashboardCards.Cards(id),
            """{"type":"events_list","settings":{"range":"7d","count":5,"region":"any","category":"any","status":"published"},"size":"tall","position":4}""", "\"2\"");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var after = await DashboardCards.CardsAsync(client, id);
        Assert.Equal(before.Where((_, index) => index != 4), after.Where((_, index) => index != 4));
        var returned = (await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken)).GetProperty("cards")[4];
        Assert.Equal(("events_list", "tall"), (returned.GetProperty("type").GetString(), returned.GetProperty("size").GetString()));
    }

    [Theory]
    [InlineData("crd_aaaaaaaaaaaa", "\"1\"", 404, "card_not_found")]
    [InlineData(null, null, 428, "if_match_required")]
    [InlineData(null, "\"4\"", 412, "dashboard_conflict")]
    public async Task Given_a_removal_the_dashboard_refuses_When_it_is_sent_Then_it_is_refused_and_nothing_changes(string? cardId, string? ifMatch, int status, string code)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Delete, DashboardCards.Card(id, cardId ?? before[4]), null, ifMatch);

        await DashboardCards.ProblemAsync(response, (HttpStatusCode)status, code);
        Assert.Equal(before, await DashboardCards.CardsAsync(client, id));
        Assert.Empty(await CardEntriesAsync(factory));
    }

    [Fact]
    public async Task Given_another_staff_members_dashboard_When_its_card_is_removed_Then_it_is_404_dashboard_not_found()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var owner = await StaffClient.OpenAsync(factory, "staff-first");
        var (theirs, cards) = await DashboardCards.DefaultAsync(owner);
        using var client = await StaffClient.OpenAsync(factory, "staff-second");

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Delete, DashboardCards.Card(theirs, cards[4]), null, "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.NotFound, "dashboard_not_found");
        Assert.Equal(cards, await DashboardCards.CardsAsync(owner, theirs));
    }

    private static async Task<List<(string, AuditAction, string, DateTimeOffset, int)>> CardEntriesAsync(ApiFactory factory)
    {
        await using var store = TestStore.Open(factory.Store);
        var entries = await store.AuditEntries.Where(entry => entry.Action != AuditAction.DashboardCreated).OrderBy(entry => entry.Id)
            .ToListAsync(TestContext.Current.CancellationToken);
        return [.. entries.Select(entry => (entry.SubjectId, entry.Action, entry.TargetId, entry.OccurredAt, entry.ChangedFields.Count))];
    }
}
