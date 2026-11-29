using System.Text.Json.Serialization;
using Keryx.Domain.Dashboards;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>
/// One card's data (L2-106): its card, type and state (<c>ready</c> or <c>empty</c>), when it was
/// read, and one field of its type's content. Each type's answer is its own record.
/// </summary>
[JsonDerivedType(typeof(MetricCardDataDto))]
[JsonDerivedType(typeof(LatestEventCardDataDto))]
[JsonDerivedType(typeof(EventsListCardDataDto))]
[JsonDerivedType(typeof(LatestArticlesCardDataDto))]
[JsonDerivedType(typeof(SourceHealthCardDataDto))]
[JsonDerivedType(typeof(RunStatusCardDataDto))]
[JsonDerivedType(typeof(SourceFeedCardDataDto))]
[JsonDerivedType(typeof(LiveFeedCardDataDto))]
public abstract record CardDataDto(string CardId, string Type, string State, DateTimeOffset ReadAt);

/// <summary>A metric's name and count, the count of the window before and the window, both null for a count now.</summary>
public sealed record MetricDto(string Name, int Value, int? Previous, string? Window);

/// <summary>A metric card's data: never empty, since zero is a number.</summary>
public sealed record MetricCardDataDto(string CardId, string State, DateTimeOffset ReadAt, MetricDto Metric)
    : CardDataDto(CardId, "metric", State, ReadAt);

/// <summary>A latest-event card's data: its event, or null with the state <c>empty</c> when none matches.</summary>
public sealed record LatestEventCardDataDto(string CardId, string State, DateTimeOffset ReadAt, CardEventDto? Event)
    : CardDataDto(CardId, "latest_event", State, ReadAt);

/// <summary>An events-list card's data: its events soonest first, empty with the state <c>empty</c>, and its one region's name or null.</summary>
public sealed record EventsListCardDataDto(string CardId, string State, DateTimeOffset ReadAt, IReadOnlyList<CardListEventDto> Events, string? Region)
    : CardDataDto(CardId, "events_list", State, ReadAt);

/// <summary>A latest-articles card's data: its articles newest first, empty with the state <c>empty</c>.</summary>
public sealed record LatestArticlesCardDataDto(string CardId, string State, DateTimeOffset ReadAt, IReadOnlyList<CardArticleDto> Articles)
    : CardDataDto(CardId, "latest_articles", State, ReadAt);

/// <summary>A failing-sources card's data: its failing sources in Overview's order, empty with the state <c>empty</c>.</summary>
public sealed record SourceHealthCardDataDto(string CardId, string State, DateTimeOffset ReadAt, IReadOnlyList<CardFailingSourceDto> Sources)
    : CardDataDto(CardId, "source_health", State, ReadAt);

/// <summary>A collection card's data: Overview's status, with the state <c>empty</c> before any run.</summary>
public sealed record RunStatusCardDataDto(string CardId, string State, DateTimeOffset ReadAt, Runs.OverviewStatusDto Run)
    : CardDataDto(CardId, "run_status", State, ReadAt);

/// <summary>A source feed card's data: its source and its newest articles; <c>source_removed</c> once its source is removed or gone.</summary>
public sealed record SourceFeedCardDataDto(string CardId, string State, DateTimeOffset ReadAt, CardSourceDto Source, IReadOnlyList<CardFeedItemDto> Items)
    : CardDataDto(CardId, "source_feed", State, ReadAt);

/// <summary>A live collection card's data: the run it follows (null before any run) and its items newest first, at most 50 (ADR 0026).</summary>
public sealed record LiveFeedCardDataDto(string CardId, string State, DateTimeOffset ReadAt, LiveFeedRunDto? Run, IReadOnlyList<LiveFeedItemDto> Items)
    : CardDataDto(CardId, "live_feed", State, ReadAt);

/// <summary>Reads the data of one card type; every type has one (ADR 0021, Journey 31).</summary>
internal interface ICardDataReader
{
    CardType Type { get; }

    Task<CardDataDto> ReadAsync(DashboardCard card, DateTimeOffset now, CancellationToken cancellationToken);
}
