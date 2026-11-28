using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Keryx.Api.Tests.Fakes;
using Keryx.Api.Tests.Session;
using Keryx.Application.Collection;
using Keryx.Domain.Collection;
using Keryx.Domain.Sources;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using static Keryx.Api.Tests.Consumer.ConsumerApi;
using static Keryx.Api.Tests.Runs.CollectionRuns;

namespace Keryx.Api.Tests.Runs;

// Acceptance Test
// Traces to: L2-018 AC3; L2-005; L2-006 AC1
// Description: Every stored time is UTC, whatever offset it arrived with. PostgreSQL refuses a
// time with any other offset, so a schedule slot in Toronto time or a feed's local publication
// time would fail the write there. The tests' store keeps whatever it is given, so each test
// reads back what was stored, or what the API serves of it, and checks its offset.
public sealed class StoredTimesTests
{
    /// <summary>28 November 2026, 06:14 in Toronto (EST, UTC−5): the latest slot of the seed's 6 hours is 06:00 there.</summary>
    private static readonly DateTimeOffset AfterSix = new(2026, 11, 28, 11, 14, 0, TimeSpan.Zero);

    [Fact]
    public async Task Given_slots_in_Toronto_time_When_the_schedule_is_read_Then_the_lease_stores_each_handled_slot_in_UTC()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        factory.Time.SetUtcNow(AfterSix);

        // The worker's first look: 06:00 in Toronto counts as handled.
        await TickAsync(factory);

        var first = await LeaseAsync(factory);
        Assert.Equal(new DateTimeOffset(2026, 11, 28, 11, 0, 0, TimeSpan.Zero), first.LastScheduledSlotAt);
        Assert.Equal(TimeSpan.Zero, first.LastScheduledSlotAt.Offset);

        // Noon in Toronto arrives, and its run starts.
        factory.Time.Advance(TimeSpan.FromHours(6));
        await TickAsync(factory);

        var second = await LeaseAsync(factory);
        Assert.Equal(new DateTimeOffset(2026, 11, 28, 17, 0, 0, TimeSpan.Zero), second.LastScheduledSlotAt);
        Assert.Equal(TimeSpan.Zero, second.LastScheduledSlotAt.Offset);
        Assert.NotNull(second.ActiveRunId);
    }

    [Fact]
    public async Task Given_the_schedule_was_never_read_When_staff_start_a_run_Then_the_lease_stores_the_handled_slot_in_UTC()
    {
        // The fixture's clock is 27 November 2026, 10:00 in Toronto: the latest slot is 06:00 there.
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        using var client = await StaffClient.OpenAsync(factory);

        using var response = await client.PostAsync(new Uri("/admin/v1/runs", UriKind.Relative), content: null, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        var lease = await LeaseAsync(factory);
        Assert.Equal(new DateTimeOffset(2026, 11, 27, 11, 0, 0, TimeSpan.Zero), lease.LastScheduledSlotAt);
        Assert.Equal(TimeSpan.Zero, lease.LastScheduledSlotAt.Offset);
    }

    [Fact]
    public async Task Given_a_feed_item_dated_in_its_own_offset_When_it_is_collected_Then_its_published_at_is_served_in_UTC()
    {
        const string Address = "https://redeemedrun.ca/feed";
        const string Link = "https://redeemedrun.ca/n/1";
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        await AddSourceAsync(factory, SourceKind.Rss, Address, "Redeemed Run Club", "toronto");
        // An offset that is neither UTC nor the zone of the machine that runs the tests.
        factory.Sources.AnswerFeed(Address,
            "<rss version=\"2.0\"><channel><title>Feed</title><item><title>Sunrise running group meets weekly</title>" +
            $"<link>{Link}</link><description>All welcome.</description><pubDate>Thu, 26 Nov 2026 13:00:00 +0100</pubDate></item></channel></rss>");
        await RunAsync(factory);
        using var client = Client(factory, await KeyAsync(factory, "articles:read"));
        var id = await ArticleIdAsync(factory, Link);

        var article = await client.GetFromJsonAsync<JsonElement>(new Uri($"/v1/articles/{id}", UriKind.Relative), TestContext.Current.CancellationToken);

        Assert.Equal("2026-11-26T12:00:00+00:00", article.GetProperty("published_at").GetString());
    }

    private static async Task TickAsync(ApiFactory factory)
    {
        await using var scope = factory.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<ISender>().Send(new TickCollectionSchedule(), TestContext.Current.CancellationToken);
    }

    /// <summary>The collection lease as the store holds it, read by a context that never saw it written.</summary>
    private static async Task<RunLease> LeaseAsync(ApiFactory factory)
    {
        await using var db = TestStore.Open(factory.Store);
        return await db.RunLeases.AsNoTracking().SingleAsync(TestContext.Current.CancellationToken);
    }
}
