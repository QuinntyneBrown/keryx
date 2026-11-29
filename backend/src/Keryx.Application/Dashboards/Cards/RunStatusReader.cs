using Keryx.Application.Runs;
using Keryx.Domain.Dashboards;
using MediatR;

namespace Keryx.Application.Dashboards.Cards;

/// <summary>
/// A collection card: the status Overview reads (<see cref="GetOverviewStatus"/>, L2-043), so the
/// two screens agree; empty before any run, with the next run still given (L2-106 AC4).
/// </summary>
internal sealed class RunStatusReader(ISender sender) : ICardDataReader
{
    public CardType Type => CardType.RunStatus;

    public async Task<CardDataDto> ReadAsync(DashboardCard card, DateTimeOffset now, CancellationToken cancellationToken)
    {
        var status = await sender.Send(new GetOverviewStatus(), cancellationToken).ConfigureAwait(false);
        return new RunStatusCardDataDto(card.PublicId, status.HasRuns ? "ready" : "empty", now, status);
    }
}
