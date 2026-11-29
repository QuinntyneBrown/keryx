using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Audit;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-101 AC1, AC2, AC3, AC4; L2-105 AC5; L2-108 AC1, AC4
// Description: Staff create a dashboard by name, empty or from the default layout: it is theirs,
// not their default, at version 1, its name trimmed, and audited as dashboard_created. A name out
// of bounds or with a control character, an unknown start or field, a name they already use
// (ignoring case and surrounding spaces) and a 21st dashboard are each refused with their code and
// create nothing; another person's dashboard of that name does not count.
public sealed class CreateDashboardTests
{
    private const string Subject = "staff-dashboard-maker";
    private static readonly Uri List = new("/admin/v1/dashboards", UriKind.Relative);

    [Fact]
    public async Task Given_My_dashboard_When_an_empty_dashboard_is_created_Then_it_is_theirs_at_version_1_and_not_the_default()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory, Subject);
        var (defaultId, _) = await DashboardCards.DefaultAsync(client);

        using var response = await CreateAsync(client, """{"name":"  Events desk  ","start":"empty"}""");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal("\"1\"", response.Headers.ETag?.ToString());
        var created = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        var id = created.GetProperty("id").GetString()!;
        Assert.Matches("^dsh_[a-z2-7]{12}$", id);
        Assert.Equal($"/admin/v1/dashboards/{id}", response.Headers.Location?.ToString());
        Assert.Equal("Events desk", created.GetProperty("name").GetString());
        Assert.False(created.GetProperty("is_default").GetBoolean());
        Assert.Equal(1, created.GetProperty("version").GetInt32());
        Assert.Empty(created.GetProperty("cards").EnumerateArray());

        var page = await client.GetFromJsonAsync<JsonElement>(List, TestContext.Current.CancellationToken);
        Assert.Equal(defaultId, page.GetProperty("default_id").GetString());
        Assert.Equal(["My dashboard", "Events desk"], page.GetProperty("items").EnumerateArray().Select(item => item.GetProperty("name").GetString()));
        Assert.Equal([(Subject, AuditAction.DashboardCreated, id)], await CreatedEntriesAsync(factory, defaultId));
    }

    [Fact]
    public async Task Given_from_the_default_layout_When_a_dashboard_is_created_Then_it_holds_the_nine_default_cards_in_order()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        var (defaultId, _) = await DashboardCards.DefaultAsync(client);
        var defaults = await TypesAndSizesAsync(client, defaultId);

        using var response = await CreateAsync(client, """{"name":"Events desk","start":"default_layout"}""");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var id = (await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken)).GetProperty("id").GetString()!;
        var cards = await TypesAndSizesAsync(client, id);
        Assert.Equal(9, cards.Count);
        Assert.Equal(defaults, cards);
        Assert.Empty((await DashboardCards.CardsAsync(client, id)).Intersect(await DashboardCards.CardsAsync(client, defaultId)));
    }

    [Theory]
    [InlineData("""{"name":"","start":"empty"}""")]
    [InlineData("""{"name":"   ","start":"empty"}""")]
    [InlineData("""{"start":"empty"}""")]
    [InlineData("""{"name":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","start":"empty"}""")]
    [InlineData("""{"name":"Events\tdesk","start":"empty"}""")]
    [InlineData("""{"name":"Events desk","start":"blank"}""")]
    [InlineData("""{"name":"Events desk"}""")]
    [InlineData("""{"name":"Events desk","start":"empty","shared":true}""")]
    public async Task Given_a_name_or_start_out_of_bounds_When_a_dashboard_is_created_Then_it_is_400_validation_failed_and_nothing_is_created(string body)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        _ = await DashboardCards.DefaultAsync(client);

        using var response = await CreateAsync(client, body);

        await DashboardCards.ProblemAsync(response, HttpStatusCode.BadRequest, "validation_failed");
        Assert.Equal(1, await CountAsync(client));
    }

    [Theory]
    [InlineData("My dashboard")]
    [InlineData("MY DASHBOARD")]
    [InlineData("  my dashboard ")]
    public async Task Given_a_name_they_already_use_When_a_dashboard_is_created_Then_it_is_409_dashboard_name_taken(string name)
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        _ = await DashboardCards.DefaultAsync(client);

        using var response = await CreateAsync(client, JsonSerializer.Serialize(new { name, start = "empty" }));

        await DashboardCards.ProblemAsync(response, HttpStatusCode.Conflict, "dashboard_name_taken");
        Assert.Equal(1, await CountAsync(client));
    }

    [Fact]
    public async Task Given_another_staff_member_uses_the_name_When_a_dashboard_is_created_Then_it_is_created()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var other = await StaffClient.OpenAsync(factory, "staff-other");
        using (var theirs = await CreateAsync(other, """{"name":"Events desk","start":"empty"}"""))
        {
            Assert.Equal(HttpStatusCode.Created, theirs.StatusCode);
        }

        using var client = await StaffClient.OpenAsync(factory, Subject);
        using var response = await CreateAsync(client, """{"name":"Events desk","start":"empty"}""");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal(2, await CountAsync(client));
        Assert.Equal(2, await CountAsync(other));
    }

    [Fact]
    public async Task Given_20_dashboards_When_another_is_created_Then_it_is_409_dashboard_limit()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);
        _ = await DashboardCards.DefaultAsync(client);
        for (var number = 2; number <= 20; number++)
        {
            using var made = await CreateAsync(client, JsonSerializer.Serialize(new { name = $"Dashboard {number}", start = "empty" }));
            Assert.Equal(HttpStatusCode.Created, made.StatusCode);
        }

        using var response = await CreateAsync(client, """{"name":"Dashboard 21","start":"empty"}""");

        await DashboardCards.ProblemAsync(response, HttpStatusCode.Conflict, "dashboard_limit");
        Assert.Equal(20, await CountAsync(client));
    }

    [Fact]
    public async Task Given_no_dashboard_yet_When_one_is_created_Then_My_dashboard_is_their_default_beside_it()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);

        using var response = await CreateAsync(client, """{"name":"Events desk","start":"empty"}""");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var page = await client.GetFromJsonAsync<JsonElement>(List, TestContext.Current.CancellationToken);
        Assert.Equal(["My dashboard", "Events desk"], page.GetProperty("items").EnumerateArray().Select(item => item.GetProperty("name").GetString()));
        Assert.True(page.GetProperty("items")[0].GetProperty("is_default").GetBoolean());
    }

    internal static Task<HttpResponseMessage> CreateAsync(HttpClient client, string body) =>
        DashboardCards.SendAsync(client, HttpMethod.Post, List, body, null);

    private static async Task<int> CountAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<JsonElement>(List, TestContext.Current.CancellationToken)).GetProperty("total").GetInt32();

    private static async Task<List<(string, string)>> TypesAndSizesAsync(HttpClient client, string id)
    {
        var dashboard = await client.GetFromJsonAsync<JsonElement>(new Uri($"/admin/v1/dashboards/{id}", UriKind.Relative), TestContext.Current.CancellationToken);
        return [.. dashboard.GetProperty("cards").EnumerateArray().Select(card => (card.GetProperty("type").GetString()!, card.GetProperty("size").GetString()!))];
    }

    private static async Task<List<(string, AuditAction, string)>> CreatedEntriesAsync(ApiFactory factory, string defaultId)
    {
        await using var store = TestStore.Open(factory.Store);
        var entries = await store.AuditEntries.Where(entry => entry.TargetId != defaultId).OrderBy(entry => entry.Id)
            .ToListAsync(TestContext.Current.CancellationToken);
        return [.. entries.Select(entry => (entry.SubjectId, entry.Action, entry.TargetId))];
    }
}
