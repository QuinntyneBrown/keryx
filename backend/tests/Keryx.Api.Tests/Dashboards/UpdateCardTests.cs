using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Audit;
using Keryx.Domain.Dashboards;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-103 AC4, AC6; L2-102 AC1, AC5; L2-105 AC2, AC5; L2-108 AC1, AC4
// Description: Staff configure one card of their dashboard with the version they read: only the
// fields sent change (a title of its own or, sent as null, its made title again; its settings,
// validated with every default filled; its size), the other cards and the order stay, the version
// goes up and the change is audited as card_configured with no settings. An unknown card, a
// setting the catalogue refuses, a bad title or size, an unknown field, a stale or missing version
// are each refused with their code and change nothing.
public sealed class UpdateCardTests
{
    private const string Subject = "staff-card-configurer";

    [Fact]
    public async Task Given_an_upcoming_events_card_When_its_settings_and_title_are_configured_Then_only_that_card_changes()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory, Subject);
        var (id, before) = await DashboardCards.DefaultAsync(client);
        var events = before[4];
        var original = await CardsJsonAsync(client, id);

        using var response = await DashboardCards.SendAsync(
            client, HttpMethod.Patch, DashboardCards.Card(id, events),
            """{"title":" Toronto this month ","settings":{"range":"30d","region":"toronto"}}""", "\"1\"");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("\"2\"", response.Headers.ETag?.ToString());
        var dashboard = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(2, dashboard.GetProperty("version").GetInt32());
        var cards = dashboard.GetProperty("cards").EnumerateArray().ToList();
        Assert.Equal(before, cards.Select(card => card.GetProperty("id").GetString()));
        var configured = cards[4];
        Assert.Equal("Toronto this month", configured.GetProperty("title").GetString());
        Assert.Equal("tall", configured.GetProperty("size").GetString());
        Assert.Equal(
            """{"category":"any","count":5,"range":"30d","region":"toronto","status":"published"}""",
            configured.GetProperty("settings").GetRawText());
        Assert.Equal(
            original.Where((_, index) => index != 4),
            cards.Where((_, index) => index != 4).Select(card => card.GetRawText()));
        Assert.Equal(
            [(Subject, AuditAction.CardConfigured, id, factory.Time.GetUtcNow(), 0)],
            await CardEntriesAsync(factory));
    }

    [Fact]
    public async Task Given_a_card_with_a_title_of_its_own_When_null_is_sent_Then_it_takes_its_made_title_again_and_keeps_the_rest()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);
        using (var titled = await DashboardCards.SendAsync(client, HttpMethod.Patch, DashboardCards.Card(id, before[0]), """{"title":"Next up"}""", "\"1\""))
        {
            Assert.Equal(HttpStatusCode.OK, titled.StatusCode);
        }

        using var response = await DashboardCards.SendAsync(
            client, HttpMethod.Patch, DashboardCards.Card(id, before[0]), """{"title":null,"size":"wide"}""", "\"2\"");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var card = (await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken)).GetProperty("cards")[0];
        Assert.Equal(JsonValueKind.Null, card.GetProperty("title").ValueKind);
        Assert.Equal("wide", card.GetProperty("size").GetString());
        Assert.Equal(
            """{"category":"any","order":"next_to_start","region":"any","status":"published"}""",
            card.GetProperty("settings").GetRawText());
    }

    // One row per refusal (L2-102 AC1, AC5; L2-108 AC4): the status, the code and the setting it names.
    [Theory]
    [InlineData("""{"settings":{"range":"14d"}}""", 400, "card_config_invalid", "range")]
    [InlineData("""{"settings":{"region":"atlantis"}}""", 400, "card_config_invalid", "region")]
    [InlineData("""{"settings":{"order":"next_to_start"}}""", 400, "card_config_invalid", "settings")]
    [InlineData("""{"title":""}""", 400, "validation_failed", null)]
    [InlineData("""{"title":"   "}""", 400, "validation_failed", null)]
    [InlineData("""{"title":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}""", 400, "validation_failed", null)]
    [InlineData("""{"title":7}""", 400, "validation_failed", null)]
    [InlineData("""{"size":"huge"}""", 400, "validation_failed", null)]
    [InlineData("""{"type":"metric"}""", 400, "validation_failed", null)]
    public async Task Given_a_change_the_card_refuses_When_it_is_sent_Then_it_is_refused_with_its_code_and_nothing_changes(string body, int status, string code, string? setting)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);
        var original = await CardsJsonAsync(client, id);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Patch, DashboardCards.Card(id, before[4]), body, "\"1\"");

        var problem = await DashboardCards.ProblemAsync(response, (HttpStatusCode)status, code);
        if (setting is not null)
        {
            Assert.Equal(setting, problem.GetProperty("setting").GetString());
        }

        await AssertUnchangedAsync(factory, client, id, original);
    }

    [Fact]
    public async Task Given_a_card_id_the_dashboard_does_not_hold_When_it_is_configured_Then_it_is_404_card_not_found()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DashboardCards.DefaultAsync(client);
        var original = await CardsJsonAsync(client, id);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Patch, DashboardCards.Card(id, "crd_aaaaaaaaaaaa"), """{"size":"wide"}""", "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.NotFound, "card_not_found");
        await AssertUnchangedAsync(factory, client, id, original);
    }

    [Theory]
    [InlineData(null, 428, "if_match_required")]
    [InlineData("\"7\"", 412, "dashboard_conflict")]
    public async Task Given_no_version_or_a_stale_one_When_a_card_is_configured_Then_it_is_refused_and_nothing_changes(string? ifMatch, int status, string code)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);
        var original = await CardsJsonAsync(client, id);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Patch, DashboardCards.Card(id, before[4]), """{"size":"wide"}""", ifMatch);

        await DashboardCards.ProblemAsync(response, (HttpStatusCode)status, code);
        await AssertUnchangedAsync(factory, client, id, original);
    }

    [Fact]
    public async Task Given_a_body_over_16_KB_When_a_card_is_configured_Then_it_is_413_request_too_large()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);
        var original = await CardsJsonAsync(client, id);

        using var response = await DashboardCards.SendAsync(
            client, HttpMethod.Patch, DashboardCards.Card(id, before[4]), "{\"size\":\"wide\"" + new string(' ', 16 * 1024) + "}", "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.RequestEntityTooLarge, "request_too_large");
        await AssertUnchangedAsync(factory, client, id, original);
    }

    [Fact]
    public async Task Given_another_staff_members_dashboard_When_its_card_is_configured_Then_it_is_404_dashboard_not_found()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var owner = await StaffClient.OpenAsync(factory, "staff-first");
        var (theirs, cards) = await DashboardCards.DefaultAsync(owner);
        var original = await CardsJsonAsync(owner, theirs);
        using var client = await StaffClient.OpenAsync(factory, "staff-second");

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Patch, DashboardCards.Card(theirs, cards[4]), """{"size":"wide"}""", "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.NotFound, "dashboard_not_found");
        Assert.Equal(original, await CardsJsonAsync(owner, theirs));
    }

    private static async Task<List<string>> CardsJsonAsync(HttpClient client, string id)
    {
        var dashboard = await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
        return [.. dashboard.GetProperty("cards").EnumerateArray().Select(card => card.GetRawText())];
    }

    private static async Task AssertUnchangedAsync(ApiFactory factory, HttpClient client, string id, List<string> original)
    {
        var dashboard = await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
        Assert.Equal(1, dashboard.GetProperty("version").GetInt32());
        Assert.Equal(original, dashboard.GetProperty("cards").EnumerateArray().Select(card => card.GetRawText()));
        Assert.Empty(await CardEntriesAsync(factory));
    }

    private static async Task<List<(string, AuditAction, string, DateTimeOffset, int)>> CardEntriesAsync(ApiFactory factory)
    {
        await using var store = TestStore.Open(factory.Store);
        var entries = await store.AuditEntries.Where(entry => entry.Action != AuditAction.DashboardCreated).OrderBy(entry => entry.Id)
            .ToListAsync(TestContext.Current.CancellationToken);
        return [.. entries.Select(entry => (entry.SubjectId, entry.Action, entry.TargetId, entry.OccurredAt, entry.ChangedFields.Count))];
    }
}
