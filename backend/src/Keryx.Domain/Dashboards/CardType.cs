namespace Keryx.Domain.Dashboards;

/// <summary>The eight kinds of card of the card catalogue (L2-102), written in snake_case on the wire.</summary>
public enum CardType
{
    LatestEvent,
    EventsList,
    Metric,
    LatestArticles,
    RunStatus,
    LiveFeed,
    SourceFeed,
    SourceHealth,
}

/// <summary>A card's place in the bento: its span at 4, 2 and 1 columns (L2-104).</summary>
public enum CardSize
{
    Small,
    Wide,
    Tall,
    Large,
    Full,
}
