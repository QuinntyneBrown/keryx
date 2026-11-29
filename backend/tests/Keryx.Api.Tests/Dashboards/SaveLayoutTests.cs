using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Audit;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-104 AC6; L2-105 AC2, AC4, AC5; L2-108 AC1, AC4
// Description: Staff save their dashboard's layout, every card's id and size in order, with the
// version they read: the order and sizes come back the same from another session, the version
// goes up and the change is audited as layout_saved. Five layouts sent one after another each
// carry the version the last answer gave, and the last one is what is stored. The same layout
// again saves and records nothing. A layout that does not list exactly the dashboard's cards once
// each, with a known size, is 400 layout_invalid; a stale or missing version and another person's
// dashboard are refused; each changes nothing.
public sealed class SaveLayoutTests
{
    private const string Subject = "staff-card-arranger";

    /// <summary>
    /// The layout rule's refusals (Arrange cards design), each named as the domain test names it:
    /// a card left out, a card twice, a card the dashboard does not hold, one card too many, a size
    /// outside the five, no cards at all, and no list.
    /// </summary>
    public static TheoryData<string> Refusals { get; } = new()
    {
        "left_out",
        "twice",
        "not_on_the_dashboard",
        "one_too_many",
        "unknown_size",
        "empty",
        "absent",
    };

    [Fact]
    public async Task Given_nine_cards_When_they_are_saved_reversed_with_the_first_full_Then_another_session_reads_that_layout_at_version_2()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory, Subject);
        var (id, before) = await DashboardCards.DefaultAsync(client);
        var layout = before.AsEnumerable().Reverse().Select((card, index) => (card, index == 0 ? "full" : "small")).ToList();

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Put, Layout(id), Body(layout), "\"1\"");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("\"2\"", response.Headers.ETag?.ToString());
        var saved = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(2, saved.GetProperty("version").GetInt32());
        Assert.Equal(layout, Arrangement(saved));
        using var other = await StaffClient.OpenAsync(factory, Subject);
        Assert.Equal(layout, Arrangement(await ReadAsync(other, id)));
        Assert.Equal([(Subject, AuditAction.LayoutSaved, id, factory.Time.GetUtcNow(), 0)], await LayoutEntriesAsync(factory));
    }

    [Fact]
    public async Task Given_five_resizes_of_one_card_When_each_is_sent_with_the_last_answers_version_Then_the_last_is_stored_at_version_6()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DashboardCards.DefaultAsync(client);
        var sizes = new[] { "small", "wide", "tall", "full", "wide" };
        var etag = "\"1\"";

        foreach (var size in sizes)
        {
            using var response = await DashboardCards.SendAsync(client, HttpMethod.Put, Layout(id), Body(WithFirst(cards, size)), etag);
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            etag = response.Headers.ETag!.ToString();
        }

        Assert.Equal("\"6\"", etag);
        var stored = await ReadAsync(client, id);
        Assert.Equal(6, stored.GetProperty("version").GetInt32());
        Assert.Equal(WithFirst(cards, "wide"), Arrangement(stored));
        Assert.Equal(5, (await LayoutEntriesAsync(factory)).Count);
    }

    [Fact]
    public async Task Given_the_stored_layout_When_it_is_saved_again_Then_nothing_is_saved_or_recorded()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DashboardCards.DefaultAsync(client);
        var stored = Arrangement(await ReadAsync(client, id));

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Put, Layout(id), Body(stored), "\"1\"");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("\"1\"", response.Headers.ETag?.ToString());
        Assert.Equal(1, (await ReadAsync(client, id)).GetProperty("version").GetInt32());
        Assert.Empty(await LayoutEntriesAsync(factory));
    }

    [Theory]
    [MemberData(nameof(Refusals))]
    public async Task Given_a_layout_that_is_not_the_dashboards_cards_once_each_When_it_is_sent_Then_it_is_400_layout_invalid_and_nothing_changes(string refusal)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, _) = await DashboardCards.DefaultAsync(client);
        var stored = Arrangement(await ReadAsync(client, id));

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Put, Layout(id), RefusedBody(refusal, stored), "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.BadRequest, "layout_invalid");
        var after = await ReadAsync(client, id);
        Assert.Equal(1, after.GetProperty("version").GetInt32());
        Assert.Equal(stored, Arrangement(after));
        Assert.Empty(await LayoutEntriesAsync(factory));
    }

    [Theory]
    [InlineData(null, 428, "if_match_required")]
    [InlineData("\"4\"", 412, "dashboard_conflict")]
    public async Task Given_a_layout_without_the_stored_version_When_it_is_sent_Then_it_is_refused_and_nothing_changes(string? ifMatch, int status, string code)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DashboardCards.DefaultAsync(client);
        var stored = Arrangement(await ReadAsync(client, id));

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Put, Layout(id), Body(WithFirst(cards, "small")), ifMatch);

        await DashboardCards.ProblemAsync(response, (HttpStatusCode)status, code);
        Assert.Equal(stored, Arrangement(await ReadAsync(client, id)));
        Assert.Empty(await LayoutEntriesAsync(factory));
    }

    [Fact]
    public async Task Given_a_layout_with_a_field_it_does_not_define_When_it_is_sent_Then_it_is_400_validation_failed()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (id, cards) = await DashboardCards.DefaultAsync(client);
        var body = Body(WithFirst(cards, "small"))[..^1] + ""","order":"reversed"}""";

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Put, Layout(id), body, "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.BadRequest, "validation_failed");
        Assert.Empty(await LayoutEntriesAsync(factory));
    }

    [Fact]
    public async Task Given_another_staff_members_dashboard_When_its_layout_is_saved_Then_it_is_404_dashboard_not_found()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var owner = await StaffClient.OpenAsync(factory, "staff-first");
        var (theirs, cards) = await DashboardCards.DefaultAsync(owner);
        var stored = Arrangement(await ReadAsync(owner, theirs));
        using var client = await StaffClient.OpenAsync(factory, "staff-second");

        using var response = await DashboardCards.SendAsync(client, HttpMethod.Put, Layout(theirs), Body(WithFirst(cards, "small")), "\"1\"");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.NotFound, "dashboard_not_found");
        Assert.Equal(stored, Arrangement(await ReadAsync(owner, theirs)));
    }

    private static Uri Layout(string id) => new($"/admin/v1/dashboards/{id}/layout", UriKind.Relative);

    /// <summary>The cards in their order, the first at <paramref name="size"/> and the rest small.</summary>
    private static List<(string, string)> WithFirst(List<string> cards, string size) =>
        [.. cards.Select((card, index) => (card, index == 0 ? size : "small"))];

    private static string Body(IEnumerable<(string Id, string Size)> layout) =>
        JsonSerializer.Serialize(new { cards = layout.Select(entry => new { id = entry.Id, size = entry.Size }) });

    private static string RefusedBody(string refusal, List<(string Id, string Size)> stored) => refusal switch
    {
        "left_out" => Body(stored.Take(8)),
        "twice" => Body([.. stored.Take(8), stored[0]]),
        "not_on_the_dashboard" => Body([.. stored.Take(8), ("crd_aaaaaaaaaaaa", "small")]),
        "one_too_many" => Body([.. stored, ("crd_aaaaaaaaaaaa", "small")]),
        "unknown_size" => Body([.. stored.Take(8), (stored[8].Id, "huge")]),
        "empty" => """{"cards":[]}""",
        "absent" => "{}",
        _ => throw new ArgumentOutOfRangeException(nameof(refusal)),
    };

    private static async Task<JsonElement> ReadAsync(HttpClient client, string id) =>
        await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);

    private static List<(string, string)> Arrangement(JsonElement dashboard) =>
        [.. dashboard.GetProperty("cards").EnumerateArray().Select(card => (card.GetProperty("id").GetString()!, card.GetProperty("size").GetString()!))];

    private static async Task<List<(string, AuditAction, string, DateTimeOffset, int)>> LayoutEntriesAsync(ApiFactory factory)
    {
        await using var store = TestStore.Open(factory.Store);
        var entries = await store.AuditEntries.Where(entry => entry.Action != AuditAction.DashboardCreated).OrderBy(entry => entry.Id)
            .ToListAsync(TestContext.Current.CancellationToken);
        return [.. entries.Select(entry => (entry.SubjectId, entry.Action, entry.TargetId, entry.OccurredAt, entry.ChangedFields.Count))];
    }
}
