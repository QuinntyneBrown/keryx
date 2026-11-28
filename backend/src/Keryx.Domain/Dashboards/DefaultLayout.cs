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
        new(CardType.LatestEvent, Settings(CardType.LatestEvent), CardSize.Large),
        new(CardType.Metric, Settings(CardType.Metric, ("metric", "new_articles"), ("window", "24h")), CardSize.Small),
        new(CardType.Metric, Settings(CardType.Metric, ("metric", "needs_review")), CardSize.Small),
        new(CardType.RunStatus, Settings(CardType.RunStatus), CardSize.Wide),
        new(CardType.EventsList, Settings(CardType.EventsList, ("range", "7d"), ("count", "5")), CardSize.Tall),
        new(CardType.LiveFeed, Settings(CardType.LiveFeed), CardSize.Tall),
        new(CardType.SourceHealth, Settings(CardType.SourceHealth, ("count", "5")), CardSize.Wide),
        new(CardType.Metric, Settings(CardType.Metric, ("metric", "upcoming_events"), ("window", "30d")), CardSize.Small),
        new(CardType.Metric, Settings(CardType.Metric, ("metric", "api_requests"), ("window", "24h")), CardSize.Small),
    ];

    /// <summary>The card's settings as the catalogue validates them, every default filled.</summary>
    private static CardSettings Settings(CardType type, params (string Name, string Value)[] values) =>
        CardCatalogue.Validate(type, values.ToDictionary(value => value.Name, value => value.Value, StringComparer.Ordinal)).Settings
        ?? throw new InvalidOperationException("The default layout breaks the card catalogue.");

    /// <summary>One card of the default layout.</summary>
    public sealed record DefaultCard(CardType Type, CardSettings Settings, CardSize Size);
}
