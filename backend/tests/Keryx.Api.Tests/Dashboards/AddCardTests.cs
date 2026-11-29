using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Audit;
using Keryx.Domain.Dashboards;
using Keryx.Domain.Sources;
using Microsoft.EntityFrameworkCore;
using static Keryx.Api.Tests.Runs.CollectionRuns;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-102 AC1; L2-103 AC2, AC3; L2-105 AC2, AC5; L2-108 AC1, AC4; L2-085 AC1
// Description: Staff add a card to their dashboard with the version they read in If-Match. It is
// placed at the end with its settings validated against the catalogue and every default filled,
// the dashboard's version goes up, and the change is audited with no card settings. An unknown
// type, a value outside its list, a setting the type does not take, a region or source that does
// not exist, a 25th card, a stale or missing version, an unknown field and a body over 16 KB are
// each refused with their code, and change nothing.
public sealed class AddCardTests
{
    private const string Subject = "staff-card-adder";

    [Fact]
    public async Task Given_their_dashboard_at_version_1_When_a_card_is_added_Then_it_is_last_with_its_defaults_and_the_version_is_2()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory, Subject);
        var (id, before) = await DashboardCards.DefaultAsync(client);

        using var response = await DashboardCards.SendAsync(
            client, HttpMethod.Post, DashboardCards.Cards(id),
            """{"type":"events_list","settings":{"range":"30d","region":"toronto","count":3},"title":"  Toronto this month  ","size":"tall"}""",
            "\"1\"");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal("\"2\"", response.Headers.ETag?.ToString());
        Assert.Equal($"/admin/v1/dashboards/{id}", response.Headers.Location?.ToString());
        var dashboard = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(2, dashboard.GetProperty("version").GetInt32());
        var cards = dashboard.GetProperty("cards").EnumerateArray().ToList();
        Assert.Equal(before.Count + 1, cards.Count);
        Assert.Equal(before, cards.Take(before.Count).Select(card => card.GetProperty("id").GetString()));
        var added = cards[^1];
        Assert.Matches("^crd_[a-z2-7]{12}$", added.GetProperty("id").GetString());
        Assert.Equal("events_list", added.GetProperty("type").GetString());
        Assert.Equal("Toronto this month", added.GetProperty("title").GetString());
        Assert.Equal("tall", added.GetProperty("size").GetString());
        Assert.Equal(
            """{"category":"any","count":3,"range":"30d","region":"toronto","status":"published"}""",
            added.GetProperty("settings").GetRawText());
        Assert.Equal(cards.Select(card => card.GetProperty("id").GetString()), await DashboardCards.CardsAsync(client, id));
        Assert.Equal(
            [(Subject, AuditAction.CardAdded, id, factory.Time.GetUtcNow(), 0)],
            await CardEntriesAsync(factory));
    }

    [Fact]
    public async Task Given_no_size_title_or_settings_When_a_card_is_added_Then_it_is_small_with_its_made_title_and_its_defaults()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DashboardCards.DefaultAsync(client);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), """{"type":"metric"}""", "\"1\"");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var added = (await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken)).GetProperty("cards").EnumerateArray().Last();
        Assert.Equal("small", added.GetProperty("size").GetString());
        Assert.Equal(JsonValueKind.Null, added.GetProperty("title").ValueKind);
        Assert.Equal("""{"metric":"new_articles","window":"24h"}""", added.GetProperty("settings").GetRawText());
    }

    [Fact]
    public async Task Given_a_position_When_a_card_is_added_Then_it_takes_that_place_and_the_rest_follow()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), """{"type":"run_status","position":0}""", "\"1\"");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var after = await DashboardCards.CardsAsync(client, id);
        Assert.Equal(before, after.Skip(1));
    }

    [Fact]
    public async Task Given_a_source_in_the_catalogue_When_a_source_feed_card_is_added_Then_it_names_its_source()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var source = await AddSourceAsync(factory, SourceKind.Rss, "https://gracebarbell.ca/feed", "Grace Barbell Club", "toronto");
        var (id, _) = await DashboardCards.DefaultAsync(client);

        using var response = await DashboardCards.SendAsync(
            client, HttpMethod.Post, DashboardCards.Cards(id), $$$"""{"type":"source_feed","settings":{"source":"{{{source}}}"}}""", "\"1\"");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var added = (await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken)).GetProperty("cards").EnumerateArray().Last();
        Assert.Equal("Grace Barbell Club", added.GetProperty("source_name").GetString());
        Assert.Equal($$"""{"count":5,"source":"{{source}}"}""", added.GetProperty("settings").GetRawText());
    }

    // One row per refusal of the catalogue (L2-102 AC1): the code, and the setting it names.
    [Theory]
    [InlineData("""{"type":"bar_chart"}""", "card_type_unknown", null)]
    [InlineData("""{"type":"LatestEvent"}""", "card_type_unknown", null)]
    [InlineData("""{"type":"events_list","settings":{"range":"14d"}}""", "card_config_invalid", "range")]
    [InlineData("""{"type":"events_list","settings":{"count":11}}""", "card_config_invalid", "count")]
    [InlineData("""{"type":"events_list","settings":{"count":2}}""", "card_config_invalid", "count")]
    [InlineData("""{"type":"events_list","settings":{"count":"five"}}""", "card_config_invalid", "count")]
    [InlineData("""{"type":"events_list","settings":{"count":5.5}}""", "card_config_invalid", "count")]
    [InlineData("""{"type":"events_list","settings":{"range":true}}""", "card_config_invalid", "range")]
    [InlineData("""{"type":"events_list","settings":{"order":"next_to_start"}}""", "card_config_invalid", "settings")]
    [InlineData("""{"type":"events_list","settings":{"order":null}}""", "card_config_invalid", "settings")]
    [InlineData("""{"type":"events_list","settings":{"region":"atlantis"}}""", "card_config_invalid", "region")]
    [InlineData("""{"type":"latest_articles","settings":{"category":"knitting"}}""", "card_config_invalid", "category")]
    [InlineData("""{"type":"metric","settings":{"metric":"needs_review","window":"7d"}}""", "card_config_invalid", "window")]
    [InlineData("""{"type":"source_feed"}""", "card_config_invalid", "source")]
    [InlineData("""{"type":"source_feed","settings":{"source":"src_aaaaaaaaaaaa"}}""", "card_config_invalid", "source")]
    public async Task Given_a_card_the_catalogue_refuses_When_it_is_added_Then_it_is_400_with_its_code_and_nothing_changes(string body, string code, string? setting)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), body, "\"1\"");

        var problem = await DashboardCards.ProblemAsync(response, HttpStatusCode.BadRequest, code);
        if (setting is null)
        {
            Assert.False(problem.TryGetProperty("setting", out _));
        }
        else
        {
            Assert.Equal(setting, problem.GetProperty("setting").GetString());
        }

        await AssertUnchangedAsync(factory, client, id, before);
    }

    [Fact]
    public async Task Given_a_removed_source_When_a_source_feed_card_names_it_Then_it_is_card_config_invalid_source()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var source = await AddSourceAsync(factory, SourceKind.Rss, "https://gracebarbell.ca/feed", "Grace Barbell Club", "toronto");
        await using (var store = TestStore.Open(factory.Store))
        {
            (await store.Sources.SingleAsync(row => row.PublicId == source, TestContext.Current.CancellationToken)).Remove(factory.Time.GetUtcNow());
            await store.SaveChangesAsync(TestContext.Current.CancellationToken);
        }

        var (id, before) = await DashboardCards.DefaultAsync(client);

        using var response = await DashboardCards.SendAsync(
            client, HttpMethod.Post, DashboardCards.Cards(id), $$$"""{"type":"source_feed","settings":{"source":"{{{source}}}"}}""", "\"1\"");

        var problem = await DashboardCards.ProblemAsync(response, HttpStatusCode.BadRequest, "card_config_invalid");
        Assert.Equal("source", problem.GetProperty("setting").GetString());
        await AssertUnchangedAsync(factory, client, id, before);
    }

    // The title is 1 to 60 characters once trimmed, or none; the size one of the five (L2-102 AC5).
    [Theory]
    [InlineData("""{"type":"run_status","title":""}""")]
    [InlineData("""{"type":"run_status","title":"   "}""")]
    [InlineData("""{"type":"run_status","title":"Upcoming events across Toronto, Mississauga, Brampton, Markham"}""")]
    [InlineData("""{"type":"run_status","title":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}""")]
    [InlineData("""{"type":"run_status","size":"huge"}""")]
    [InlineData("""{"type":"run_status","position":10}""")]
    [InlineData("""{"type":"run_status","position":-1}""")]
    [InlineData("""{"type":"run_status","titel":"Collection"}""")]
    [InlineData("""{"type":"run_status","settings":["count"]}""")]
    public async Task Given_a_title_size_position_or_field_out_of_bounds_When_a_card_is_added_Then_it_is_400_validation_failed(string body)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), body, "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.BadRequest, "validation_failed");
        await AssertUnchangedAsync(factory, client, id, before);
    }

    [Fact]
    public async Task Given_a_title_of_60_characters_When_a_card_is_added_Then_it_is_kept_whole()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DashboardCards.DefaultAsync(client);
        var title = new string('a', 60);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), $$"""{"type":"run_status","title":"{{title}}"}""", "\"1\"");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var added = (await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken)).GetProperty("cards").EnumerateArray().Last();
        Assert.Equal(title, added.GetProperty("title").GetString());
    }

    [Fact]
    public async Task Given_a_dashboard_of_24_cards_When_another_is_added_Then_it_is_409_card_limit()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);
        for (var count = before.Count; count < Dashboard.MaxCards - 1; count++)
        {
            await DashboardCards.AddAsync(factory, id, CardType.RunStatus, new Dictionary<string, string>(), CardSize.Small);
        }

        using (var last = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), """{"type":"run_status"}""", "\"1\""))
        {
            Assert.Equal(HttpStatusCode.Created, last.StatusCode);
        }

        var full = await DashboardCards.CardsAsync(client, id);
        using var response = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), """{"type":"run_status"}""", "\"2\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.Conflict, "card_limit");
        Assert.Equal(Dashboard.MaxCards, full.Count);
        Assert.Equal(full, await DashboardCards.CardsAsync(client, id));
    }

    [Fact]
    public async Task Given_a_version_the_dashboard_has_moved_on_from_When_a_card_is_added_Then_it_is_412_dashboard_conflict()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DashboardCards.DefaultAsync(client);
        using (var first = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), """{"type":"run_status"}""", "\"1\""))
        {
            Assert.Equal(HttpStatusCode.Created, first.StatusCode);
        }

        var before = await DashboardCards.CardsAsync(client, id);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), """{"type":"metric"}""", "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.PreconditionFailed, "dashboard_conflict");
        Assert.Equal(before, await DashboardCards.CardsAsync(client, id));
        Assert.Single(await CardEntriesAsync(factory));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("1")]
    [InlineData("W/\"1\"")]
    public async Task Given_no_strong_version_When_a_card_is_added_Then_it_is_refused_and_nothing_changes(string? ifMatch)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), """{"type":"metric"}""", ifMatch);

        if (ifMatch is null)
        {
            await DashboardCards.ProblemAsync(response, HttpStatusCode.PreconditionRequired, "if_match_required");
        }
        else
        {
            await DashboardCards.ProblemAsync(response, HttpStatusCode.PreconditionFailed, "dashboard_conflict");
        }

        await AssertUnchangedAsync(factory, client, id, before);
    }

    [Fact]
    public async Task Given_a_body_over_16_KB_When_a_card_is_added_Then_it_is_413_request_too_large()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, before) = await DashboardCards.DefaultAsync(client);
        var padding = new string(' ', 16 * 1024);

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(id), "{\"type\":\"metric\"" + padding + "}", "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.RequestEntityTooLarge, "request_too_large");
        await AssertUnchangedAsync(factory, client, id, before);
    }

    [Fact]
    public async Task Given_another_staff_members_dashboard_When_a_card_is_added_to_it_Then_it_is_404_dashboard_not_found()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var owner = await StaffClient.OpenAsync(factory, "staff-first");
        var (theirs, before) = await DashboardCards.DefaultAsync(owner);
        using var client = await StaffClient.OpenAsync(factory, "staff-second");

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Post, DashboardCards.Cards(theirs), """{"type":"metric"}""", "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.NotFound, "dashboard_not_found");
        Assert.Equal(before, await DashboardCards.CardsAsync(owner, theirs));
    }

    private static async Task AssertUnchangedAsync(ApiFactory factory, HttpClient client, string id, List<string> before)
    {
        var dashboard = await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
        Assert.Equal(1, dashboard.GetProperty("version").GetInt32());
        Assert.Equal(before, dashboard.GetProperty("cards").EnumerateArray().Select(card => card.GetProperty("id").GetString()!));
        Assert.Empty(await CardEntriesAsync(factory));
    }

    /// <summary>The card entries of the audit trail: who, what, which dashboard, when, and how many changed fields (none).</summary>
    private static async Task<List<(string, AuditAction, string, DateTimeOffset, int)>> CardEntriesAsync(ApiFactory factory)
    {
        await using var store = TestStore.Open(factory.Store);
        var entries = await store.AuditEntries.Where(entry => entry.Action != AuditAction.DashboardCreated).OrderBy(entry => entry.Id)
            .ToListAsync(TestContext.Current.CancellationToken);
        return [.. entries.Select(entry => (entry.SubjectId, entry.Action, entry.TargetId, entry.OccurredAt, entry.ChangedFields.Count))];
    }
}
