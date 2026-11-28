using Keryx.Domain.Dashboards;

namespace Keryx.Application.Tests.Dashboards;

// Unit Test
// Traces to: L2-102 AC1; ADR 0017
// Description: The card catalogue fills each type's defaults and refuses, by the setting's name, a
// setting the type does not take, a value outside its list, a count outside 3 to 10 and a missing
// required source. One case per row of the catalogue (Card catalogue and data design).
public sealed class CardCatalogueTests
{
    /// <summary>Each type with nothing chosen: its settings with every default, sorted by name.</summary>
    public static TheoryData<CardType, string> Defaults { get; } = new()
    {
        { CardType.LatestEvent, "category=any,order=next_to_start,region=any,status=published" },
        { CardType.EventsList, "category=any,count=5,range=7d,region=any,status=published" },
        { CardType.Metric, "metric=new_articles,window=24h" },
        { CardType.LatestArticles, "category=any,count=5,region=any,status=any" },
        { CardType.RunStatus, string.Empty },
        { CardType.LiveFeed, "show=all" },
        { CardType.SourceHealth, "count=5" },
    };

    /// <summary>Each setting's every listed value is accepted, one case per value.</summary>
    public static TheoryData<CardType, string, string> Accepted { get; } = new()
    {
        { CardType.LatestEvent, "order", "next_to_start" },
        { CardType.LatestEvent, "order", "newest_collected" },
        { CardType.LatestEvent, "region", "toronto" },
        { CardType.LatestEvent, "category", "running-and-walking" },
        { CardType.LatestEvent, "status", "any" },
        { CardType.EventsList, "range", "30d" },
        { CardType.EventsList, "range", "90d" },
        { CardType.EventsList, "count", "3" },
        { CardType.EventsList, "count", "10" },
        { CardType.Metric, "metric", "articles_published" },
        { CardType.Metric, "metric", "upcoming_events" },
        { CardType.Metric, "metric", "api_requests" },
        { CardType.Metric, "metric", "failed_runs" },
        { CardType.Metric, "window", "7d" },
        { CardType.Metric, "window", "30d" },
        { CardType.LatestArticles, "status", "needs_review" },
        { CardType.LatestArticles, "status", "published" },
        { CardType.LatestArticles, "status", "hidden" },
        { CardType.LiveFeed, "show", "articles" },
        { CardType.LiveFeed, "show", "events" },
        { CardType.SourceHealth, "count", "7" },
    };

    /// <summary>A value each setting refuses, named by that setting.</summary>
    public static TheoryData<CardType, string, string> Refused { get; } = new()
    {
        { CardType.LatestEvent, "order", "oldest" },
        { CardType.LatestEvent, "region", "Toronto & GTA" },
        { CardType.LatestEvent, "status", "hidden" },
        { CardType.EventsList, "range", "1d" },
        { CardType.EventsList, "count", "2" },
        { CardType.EventsList, "count", "11" },
        { CardType.EventsList, "count", "five" },
        { CardType.Metric, "metric", "visitors" },
        { CardType.Metric, "window", "1h" },
        { CardType.LatestArticles, "status", "draft" },
        { CardType.LiveFeed, "show", "sources" },
        { CardType.SourceFeed, "source", "https://example.org/feed" },
        { CardType.SourceHealth, "count", "0" },
    };

    [Theory]
    [MemberData(nameof(Defaults))]
    public void Given_a_type_and_no_settings_When_validated_Then_every_default_is_filled(CardType type, string expected)
    {
        var validation = CardCatalogue.Validate(type, new Dictionary<string, string>());

        Assert.True(validation.IsValid);
        Assert.Equal(expected, Text(validation.Settings!));
    }

    [Theory]
    [MemberData(nameof(Accepted))]
    public void Given_a_listed_value_When_validated_Then_it_is_kept(CardType type, string setting, string value)
    {
        var validation = CardCatalogue.Validate(type, new Dictionary<string, string> { [setting] = value });

        Assert.Equal(value, validation.Settings?[setting]);
    }

    [Theory]
    [MemberData(nameof(Refused))]
    public void Given_a_value_outside_the_setting_When_validated_Then_that_setting_is_refused(CardType type, string setting, string value)
    {
        var validation = CardCatalogue.Validate(type, new Dictionary<string, string> { [setting] = value });

        Assert.False(validation.IsValid);
        Assert.Equal(setting, validation.Refused);
    }

    [Fact]
    public void Given_a_setting_the_type_does_not_take_When_validated_Then_settings_is_refused() =>
        Assert.Equal("settings", CardCatalogue.Validate(CardType.RunStatus, new Dictionary<string, string> { ["count"] = "5" }).Refused);

    [Fact]
    public void Given_a_source_feed_without_its_source_When_validated_Then_source_is_refused() =>
        Assert.Equal("source", CardCatalogue.Validate(CardType.SourceFeed, new Dictionary<string, string>()).Refused);

    [Fact]
    public void Given_a_source_feed_with_a_source_id_When_validated_Then_its_count_defaults_to_5() =>
        Assert.Equal("count=5,source=src_aaaaaaaaaaaa", Text(CardCatalogue.Validate(CardType.SourceFeed,
            new Dictionary<string, string> { ["source"] = "src_aaaaaaaaaaaa" }).Settings!));

    [Theory]
    [InlineData("needs_review")]
    [InlineData("failing_sources")]
    public void Given_a_metric_counted_now_When_validated_Then_it_takes_no_window(string metric)
    {
        Assert.Equal("metric=" + metric, Text(CardCatalogue.Validate(CardType.Metric, new Dictionary<string, string> { ["metric"] = metric }).Settings!));
        Assert.Equal("window", CardCatalogue.Validate(CardType.Metric,
            new Dictionary<string, string> { ["metric"] = metric, ["window"] = "24h" }).Refused);
    }

    private static string Text(CardSettings settings) =>
        string.Join(',', settings.Values.Select(pair => pair.Key + "=" + pair.Value));
}
