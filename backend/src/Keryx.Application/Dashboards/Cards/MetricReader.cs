using Keryx.Application.Abstractions;
using Keryx.Domain.Dashboards;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>A metric card: one number and the number before it (L2-102 AC4, L2-106 AC5).</summary>
internal sealed class MetricReader(IAppDbContext db) : ICardDataReader
{
    public CardType Type => CardType.Metric;

    public async Task<CardDataDto> ReadAsync(DashboardCard card, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var metric = card.Settings["metric"] ?? "new_articles";
        var window = CardCatalogue.CountsNow.Contains(metric) ? null : card.Settings["window"] ?? "24h";
        var count = await CardMetrics.CountAsync(db, metric, window, now, cancellationToken).ConfigureAwait(false);
        return new MetricCardDataDto(card.PublicId, "ready", now, new MetricDto(metric, count.Value, count.Previous, window));
    }
}
