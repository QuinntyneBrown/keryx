using Keryx.Application.Audit;
using Keryx.Domain.Audit;
using MediatR;

namespace Keryx.Application.Dashboards;

/// <summary>Removes one card of the caller's dashboard, made from the version <paramref name="IfMatch"/> names (L2-103 AC5).</summary>
public sealed record RemoveCard(string Id, string CardId, string? IfMatch) : IRequest<DashboardDto>;

/// <summary>
/// Checks the version, takes the card off and closes the gap, and saves it with its audit entry,
/// which holds the dashboard's id and none of the card's settings (L2-105 AC5).
/// </summary>
internal sealed class RemoveCardHandler(DashboardAccess access, IAuditTrail audit, TimeProvider time)
    : IRequestHandler<RemoveCard, DashboardDto>
{
    public async Task<DashboardDto> Handle(RemoveCard request, CancellationToken cancellationToken)
    {
        var dashboard = await access.LoadForChangeAsync(request.Id, request.IfMatch, cancellationToken).ConfigureAwait(false);
        var card = dashboard.Cards.SingleOrDefault(card => card.PublicId == request.CardId) ?? throw new CardNotFoundException();
        dashboard.Remove(card);
        dashboard.Touch(time.GetUtcNow());
        audit.Record(AuditAction.CardRemoved, dashboard.PublicId);
        await access.SaveAsync(cancellationToken).ConfigureAwait(false);
        return await access.ToDtoAsync(dashboard, cancellationToken).ConfigureAwait(false);
    }
}
