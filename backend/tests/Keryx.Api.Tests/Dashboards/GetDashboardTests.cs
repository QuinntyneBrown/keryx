using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Session;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-100 AC4, AC5; L2-101 AC9; L2-108 AC3
// Description: A staff member reads one of their dashboards by its id: its name, whether it is
// their default, its version (also its ETag) and its cards in their saved order. Another person's
// dashboard, an unknown id and a malformed one are all 404 dashboard_not_found, alike.
public sealed class GetDashboardTests
{
    private static readonly Uri List = new("/admin/v1/dashboards", UriKind.Relative);
    private static readonly string[] DashboardKeys = ["cards", "id", "is_default", "name", "version"];
    private static readonly string[] CardKeys = ["id", "settings", "size", "title", "type"];
    private static readonly string[] Types =
        ["latest_event", "metric", "metric", "run_status", "events_list", "live_feed", "source_health", "metric", "metric"];

    [Fact]
    public async Task Given_their_default_When_it_is_read_by_id_Then_it_has_its_nine_cards_in_order_and_its_version_as_ETag()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        var id = await DefaultIdAsync(client);

        using var response = await client.GetAsync(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("\"1\"", response.Headers.ETag?.ToString());
        Assert.Equal("no-store", response.Headers.CacheControl?.ToString());
        var dashboard = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(DashboardKeys, Keys(dashboard));
        Assert.Equal(id, dashboard.GetProperty("id").GetString());
        Assert.Equal("My dashboard", dashboard.GetProperty("name").GetString());
        Assert.True(dashboard.GetProperty("is_default").GetBoolean());
        Assert.Equal(1, dashboard.GetProperty("version").GetInt32());
        var cards = dashboard.GetProperty("cards").EnumerateArray().ToList();
        Assert.All(cards, card => Assert.Equal(CardKeys, Keys(card)));
        Assert.Equal(Types, cards.Select(card => card.GetProperty("type").GetString()));
        Assert.All(cards, card => Assert.Equal(JsonValueKind.Null, card.GetProperty("title").ValueKind));
        Assert.All(cards, card => Assert.Matches("^crd_[a-z2-7]{12}$", card.GetProperty("id").GetString()));
        Assert.Equal("large", cards[0].GetProperty("size").GetString());
        // Settings are their names and values; a count is a number.
        Assert.Equal(
            """{"category":"any","order":"next_to_start","region":"any","status":"published"}""",
            cards[0].GetProperty("settings").GetRawText());
        Assert.Equal(
            """{"category":"any","count":5,"range":"7d","region":"any","status":"published"}""",
            cards[4].GetProperty("settings").GetRawText());
        Assert.Equal("{}", cards[3].GetProperty("settings").GetRawText());
    }

    [Fact]
    public async Task Given_another_staff_members_dashboard_When_it_is_read_Then_it_is_404_dashboard_not_found()
    {
        using var factory = new ApiFactory();
        using var owner = await StaffClient.OpenAsync(factory, "staff-first");
        var theirs = await DefaultIdAsync(owner);
        using var client = await StaffClient.OpenAsync(factory, "staff-second");

        await AssertNotFoundAsync(client, theirs);
    }

    [Theory]
    [InlineData("dsh_aaaaaaaaaaaa")]
    [InlineData("not-a-dashboard")]
    [InlineData("src_aaaaaaaaaaaa")]
    public async Task Given_an_id_that_is_no_dashboard_of_theirs_When_it_is_read_Then_it_is_404_dashboard_not_found(string id)
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        await DefaultIdAsync(client);

        await AssertNotFoundAsync(client, id);
    }

    private static async Task AssertNotFoundAsync(HttpClient client, string id)
    {
        using var response = await client.GetAsync(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal("dashboard_not_found", problem.GetProperty("code").GetString());
        Assert.Equal(404, problem.GetProperty("status").GetInt32());
        Assert.DoesNotContain(id, problem.GetRawText(), StringComparison.Ordinal);
    }

    private static async Task<string> DefaultIdAsync(HttpClient client)
    {
        var page = await client.GetFromJsonAsync<JsonElement>(List, TestContext.Current.CancellationToken);
        return page.GetProperty("default_id").GetString()!;
    }

    private static IEnumerable<string> Keys(JsonElement element) =>
        element.EnumerateObject().Select(property => property.Name).Order(StringComparer.Ordinal);
}
