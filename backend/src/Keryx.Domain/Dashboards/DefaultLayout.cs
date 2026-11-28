namespace Keryx.Domain.Dashboards;

/// <summary>
/// The dashboard every staff member is given on their first visit: "My dashboard" and its nine
/// cards in this order and size (L2-100 AC2). No card holds a title of its own: each shows the
/// title made from its type and settings.
/// </summary>
public static class DefaultLayout
{
    public const string Name = "My dashboard";

    public static IReadOnlyList<DefaultCard> Cards { get; } =
    [
        new(CardType.LatestEvent, Settings(("category", "any"), ("order", "next_to_start"), ("region", "any"), ("status", "published")), CardSize.Large),
        new(CardType.Metric, Settings(("metric", "new_articles"), ("window", "24h")), CardSize.Small),
        new(CardType.Metric, Settings(("metric", "needs_review")), CardSize.Small),
        new(CardType.RunStatus, CardSettings.Empty, CardSize.Wide),
        new(CardType.EventsList, Settings(("category", "any"), ("count", "5"), ("range", "7d"), ("region", "any"), ("status", "published")), CardSize.Tall),
        new(CardType.LiveFeed, Settings(("show", "all")), CardSize.Tall),
        new(CardType.SourceHealth, Settings(("count", "5")), CardSize.Wide),
        new(CardType.Metric, Settings(("metric", "upcoming_events"), ("window", "30d")), CardSize.Small),
        new(CardType.Metric, Settings(("metric", "api_requests"), ("window", "24h")), CardSize.Small),
    ];

    private static CardSettings Settings(params (string Name, string Value)[] values) =>
        CardSettings.Of(values.Select(value => KeyValuePair.Create(value.Name, value.Value)));

    /// <summary>One card of the default layout.</summary>
    public sealed record DefaultCard(CardType Type, CardSettings Settings, CardSize Size);
}
