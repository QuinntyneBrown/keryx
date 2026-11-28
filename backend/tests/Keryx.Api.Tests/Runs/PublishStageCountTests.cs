using System.Text.Json;
using Keryx.Api.Tests.Session;
using Keryx.Domain.Sources;
using static Keryx.Api.Tests.Runs.CollectionRuns;

namespace Keryx.Api.Tests.Runs;

// Acceptance Test
// Traces to: L2-057 AC2; L2-007
// Description: The publish stage's `published` count is the articles the run made newly
// available at /v1/articles ("47 new articles available at /v1/articles"): an article added
// published, or one an update brought into the API. An article held or hidden, and one the API
// already served before the run, are not counted.
public sealed class PublishStageCountTests
{
    private const string Toronto = "https://redeemedrun.ca/feed";
    private const string Global = "https://worldfaithfit.org/feed";
    private static readonly TimeSpan Interval = TimeSpan.FromHours(6);

    // Default settings, T = 0.60. In Toronto (a focus area, geography 1.0): one topic scores
    // 0.6 × 1/3 + 0.4 = 0.60 (published), no topic 0.3 × 1.0 = 0.30 (hidden). In the global
    // region (0.2): two topics score 0.6 × 2/3 + 0.08 = 0.48 (held).
    private static readonly (string Title, string Link, string Summary) Served = ("Sunrise running group meets weekly", "https://redeemedrun.ca/n/1", "All welcome.");
    private static readonly (string Title, string Link, string Summary) Hidden = ("Community bake sale this Saturday", "https://redeemedrun.ca/n/2", "All welcome.");
    private static readonly (string Title, string Link, string Summary) Held = ("Running and faith retreat", "https://worldfaithfit.org/1", "All welcome.");

    [Fact]
    public async Task Given_published_held_and_hidden_items_When_the_run_publishes_Then_published_counts_only_the_article_served_at_v1_articles()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        await AddSourceAsync(factory, SourceKind.Rss, Toronto, "Redeemed Run Club", "toronto");
        await AddSourceAsync(factory, SourceKind.Rss, Global, "World Faith Fit", "global");
        factory.Sources.AnswerFeed(Toronto, Feed(Served, Hidden));
        factory.Sources.AnswerFeed(Global, Feed(Held));

        var runId = await RunAsync(factory);

        using var client = await StaffClient.OpenAsync(factory);
        var run = await ReadRunAsync(client, runId);
        Assert.Equal(3, run.GetProperty("added").GetInt32());
        Assert.Equal(1, Published(run));
    }

    [Fact]
    public async Task Given_a_served_article_and_a_hidden_one_both_change_When_the_next_run_publishes_Then_published_counts_only_the_one_the_update_brought_into_the_api()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        await AddSourceAsync(factory, SourceKind.Rss, Toronto, "Redeemed Run Club", "toronto");
        factory.Sources.AnswerFeed(Toronto, Feed(Served, Hidden));
        await RunAsync(factory);
        factory.Time.Advance(Interval);
        // Both titles change; the served one stays served, the hidden one gains a topic: 0.60, published.
        factory.Sources.AnswerFeed(Toronto, Feed(
            Served with { Title = "Sunrise running group meets twice weekly" },
            Hidden with { Title = "Community running bake sale this Saturday" }));

        var runId = await RunAsync(factory);

        using var client = await StaffClient.OpenAsync(factory);
        var run = await ReadRunAsync(client, runId);
        Assert.Equal((0, 2), (run.GetProperty("added").GetInt32(), run.GetProperty("updated").GetInt32()));
        Assert.Equal(1, Published(run));
    }

    [Fact]
    public async Task Given_nothing_changed_at_the_sources_When_the_next_run_publishes_Then_published_is_0()
    {
        using var factory = new ApiFactory();
        await StaffClient.SeedAsync(factory);
        await AddSourceAsync(factory, SourceKind.Rss, Toronto, "Redeemed Run Club", "toronto");
        factory.Sources.AnswerFeed(Toronto, Feed(Served, Hidden));
        await RunAsync(factory);
        factory.Time.Advance(Interval);

        var runId = await RunAsync(factory);

        using var client = await StaffClient.OpenAsync(factory);
        Assert.Equal(0, Published(await ReadRunAsync(client, runId)));
    }

    private static int Published(JsonElement run) =>
        run.GetProperty("stages").EnumerateArray().Single(stage => stage.GetProperty("stage").GetString() == "publish")
            .GetProperty("counts").GetProperty("published").GetInt32();
}
