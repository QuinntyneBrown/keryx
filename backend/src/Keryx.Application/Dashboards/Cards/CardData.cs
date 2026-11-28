using System.Text.Json.Serialization;
using Keryx.Domain.Dashboards;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>
/// One card's data (L2-106): its card, type and state (<c>ready</c> or <c>empty</c>), when it was
/// read, and one field of its type's content. Each type's answer is its own record.
/// </summary>
[JsonDerivedType(typeof(MetricCardDataDto))]
[JsonDerivedType(typeof(LatestEventCardDataDto))]
public abstract record CardDataDto(string CardId, string Type, string State, DateTimeOffset ReadAt);

/// <summary>A metric's name and count, the count of the window before and the window, both null for a count now.</summary>
public sealed record MetricDto(string Name, int Value, int? Previous, string? Window);

/// <summary>A metric card's data: never empty, since zero is a number.</summary>
public sealed record MetricCardDataDto(string CardId, string State, DateTimeOffset ReadAt, MetricDto Metric)
    : CardDataDto(CardId, "metric", State, ReadAt);

/// <summary>A latest-event card's data: its event, or null with the state <c>empty</c> when none matches.</summary>
public sealed record LatestEventCardDataDto(string CardId, string State, DateTimeOffset ReadAt, CardEventDto? Event)
    : CardDataDto(CardId, "latest_event", State, ReadAt);

/// <summary>Reads the data of one card type. A type with no reader yet answers card_type_unavailable (ADR 0021).</summary>
internal interface ICardDataReader
{
    CardType Type { get; }

    Task<CardDataDto> ReadAsync(DashboardCard card, DateTimeOffset now, CancellationToken cancellationToken);
}
