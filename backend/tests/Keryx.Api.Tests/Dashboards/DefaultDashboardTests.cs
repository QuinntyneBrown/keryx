using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Application.Abstractions;
using Keryx.Domain.Audit;
using Keryx.Domain.Dashboards;
using Keryx.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Keryx.Api.Tests.Dashboards;

// Acceptance Test
// Traces to: L2-100 AC2, AC3; L2-108 AC2, AC3; L2-105 AC5; ADR 0020
// Description: The first read of a staff member's dashboards gives them "My dashboard", their
// default, with the nine cards of the default layout in order and size. Reading again, or two
// first reads at once, still leaves exactly one; each person sees only their own.
public sealed class DefaultDashboardTests
{
    private static readonly Uri List = new("/admin/v1/dashboards", UriKind.Relative);
    private static readonly string[] PageKeys = ["default_id", "items", "page", "page_size", "total"];
    private static readonly string[] SummaryKeys = ["card_count", "created_at", "id", "is_default", "name", "sizes"];
    private static readonly string[] DefaultSizes = ["large", "small", "small", "wide", "tall", "tall", "wide", "small", "small"];

    /// <summary>The nine cards of L2-100 AC2: each type and its settings, in order.</summary>
    private static readonly (CardType Type, string Settings)[] DefaultCards =
    [
        (CardType.LatestEvent, "category=any,order=next_to_start,region=any,status=published"),
        (CardType.Metric, "metric=new_articles,window=24h"),
        (CardType.Metric, "metric=needs_review"),
        (CardType.RunStatus, string.Empty),
        (CardType.EventsList, "category=any,count=5,range=7d,region=any,status=published"),
        (CardType.LiveFeed, "show=all"),
        (CardType.SourceHealth, "count=5"),
        (CardType.Metric, "metric=upcoming_events,window=30d"),
        (CardType.Metric, "metric=api_requests,window=24h"),
    ];

    [Fact]
    public async Task Given_a_staff_member_with_no_dashboard_When_the_list_is_read_Then_My_dashboard_is_their_default_with_the_nine_cards()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);

        using var response = await client.GetAsync(List, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var page = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(PageKeys, Keys(page));
        var summary = Assert.Single(page.GetProperty("items").EnumerateArray());
        Assert.Equal(SummaryKeys, Keys(summary));
        Assert.Equal("My dashboard", summary.GetProperty("name").GetString());
        Assert.True(summary.GetProperty("is_default").GetBoolean());
        Assert.Equal(9, summary.GetProperty("card_count").GetInt32());
        Assert.Equal(DefaultSizes, summary.GetProperty("sizes").EnumerateArray().Select(size => size.GetString()));
        Assert.Equal(factory.Time.GetUtcNow(), summary.GetProperty("created_at").GetDateTimeOffset());
        var id = summary.GetProperty("id").GetString()!;
        Assert.Matches("^dsh_[a-z2-7]{12}$", id);
        Assert.Equal(id, page.GetProperty("default_id").GetString());
        Assert.Equal(1, page.GetProperty("total").GetInt32());
        Assert.Equal(1, page.GetProperty("page").GetInt32());
        Assert.Equal(20, page.GetProperty("page_size").GetInt32());

        await using var store = TestStore.Open(factory.Store);
        var saved = await store.Dashboards.Include(dashboard => dashboard.Cards).SingleAsync(TestContext.Current.CancellationToken);
        Assert.Equal("staff-example", saved.OwnerSubjectId);
        Assert.Equal(DefaultCards, saved.Cards.OrderBy(card => card.Position)
            .Select(card => (card.Type, string.Join(',', card.Settings.Values.Select(pair => pair.Key + "=" + pair.Value)))));
        Assert.All(saved.Cards, card => Assert.Null(card.Title));
        Assert.Equal(Enumerable.Range(0, 9), saved.Cards.Select(card => card.Position).Order());
        Assert.All(saved.Cards, card => Assert.Matches("^crd_[a-z2-7]{12}$", card.PublicId));
        var audit = Assert.Single(store.AuditEntries);
        Assert.Equal((AuditAction.DashboardCreated, id, "staff-example"), (audit.Action, audit.TargetId, audit.SubjectId));
    }

    [Fact]
    public async Task Given_a_staff_member_with_their_default_When_the_list_is_read_again_Then_they_still_have_one_and_nothing_is_recorded()
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);
        var first = await client.GetFromJsonAsync<JsonElement>(List, TestContext.Current.CancellationToken);

        var again = await client.GetFromJsonAsync<JsonElement>(List, TestContext.Current.CancellationToken);

        var summary = Assert.Single(again.GetProperty("items").EnumerateArray());
        Assert.Equal(first.GetProperty("default_id").GetString(), summary.GetProperty("id").GetString());
        await using var store = TestStore.Open(factory.Store);
        Assert.Equal(1, await store.Dashboards.CountAsync(TestContext.Current.CancellationToken));
        Assert.Equal(9, await store.DashboardCards.CountAsync(TestContext.Current.CancellationToken));
        Assert.Single(store.AuditEntries);
    }

    [Fact]
    public async Task Given_two_first_reads_at_once_When_the_second_saves_after_the_first_Then_both_answer_the_one_dashboard()
    {
        using var factory = new RaceFactory();
        using var client = await StaffClient.OpenAsync(factory);
        using var other = await StaffClient.OpenAsync(factory);
        JsonElement winner = default;
        factory.Fault.DefaultDashboardRace = async () =>
            winner = await other.GetFromJsonAsync<JsonElement>(List, TestContext.Current.CancellationToken);

        using var response = await client.GetAsync(List, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Null(factory.Fault.DefaultDashboardRace);
        var page = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        var summary = Assert.Single(page.GetProperty("items").EnumerateArray());
        Assert.Equal(winner.GetProperty("default_id").GetString(), summary.GetProperty("id").GetString());
        Assert.Equal(9, summary.GetProperty("card_count").GetInt32());
        await using var store = TestStore.Open(factory.Store);
        Assert.Equal(1, await store.Dashboards.CountAsync(TestContext.Current.CancellationToken));
        Assert.Equal(9, await store.DashboardCards.CountAsync(TestContext.Current.CancellationToken));
        Assert.Single(store.AuditEntries);
    }

    [Fact]
    public async Task Given_another_staff_member_with_a_dashboard_When_this_one_reads_the_list_Then_they_see_only_their_own()
    {
        using var factory = new ApiFactory();
        using var first = await StaffClient.OpenAsync(factory, "staff-first");
        var theirs = await first.GetFromJsonAsync<JsonElement>(List, TestContext.Current.CancellationToken);
        using var client = await StaffClient.OpenAsync(factory, "staff-second");

        var page = await client.GetFromJsonAsync<JsonElement>(List, TestContext.Current.CancellationToken);

        var summary = Assert.Single(page.GetProperty("items").EnumerateArray());
        Assert.NotEqual(theirs.GetProperty("default_id").GetString(), summary.GetProperty("id").GetString());
        Assert.Equal(1, page.GetProperty("total").GetInt32());
        await using var store = TestStore.Open(factory.Store);
        Assert.Equal(["staff-first", "staff-second"], store.Dashboards.Select(dashboard => dashboard.OwnerSubjectId).AsEnumerable().Order(StringComparer.Ordinal));
    }

    [Theory]
    [InlineData("page_size=21")]
    [InlineData("page_size=0")]
    [InlineData("page=0")]
    [InlineData("page=x")]
    public async Task Given_a_page_out_of_range_When_the_list_is_read_Then_it_is_400_invalid_page_and_nothing_is_created(string query)
    {
        using var factory = new ApiFactory();
        using var client = await StaffClient.OpenAsync(factory);

        using var response = await client.GetAsync(new Uri("/admin/v1/dashboards?" + query, UriKind.Relative), TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal("invalid_page", problem.GetProperty("code").GetString());
        await using var store = TestStore.Open(factory.Store);
        Assert.Empty(store.Dashboards);
    }

    [Fact]
    public async Task Given_a_signed_in_person_who_is_not_staff_When_the_list_is_read_Then_it_is_403_not_staff_and_nothing_is_created()
    {
        using var factory = new ApiFactory();
        using var client = await TestSession.OpenAsync(factory, "member-example");

        using var response = await client.GetAsync(List, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal("not_staff", problem.GetProperty("code").GetString());
        await using var store = TestStore.Open(factory.Store);
        Assert.Empty(store.Dashboards);
    }

    private static IEnumerable<string> Keys(JsonElement element) =>
        element.EnumerateObject().Select(property => property.Name).Order(StringComparer.Ordinal);

    private sealed class RaceFactory : ApiFactory
    {
        public SaveFault.Switch Fault { get; } = new();

        protected override void ConfigureServices(IServiceCollection services) =>
            services.AddScoped<IAppDbContext>(provider => new SaveFault(provider.GetRequiredService<KeryxDbContext>(), Fault));
    }
}
