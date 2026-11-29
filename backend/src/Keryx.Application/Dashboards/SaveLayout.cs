using Keryx.Application.Audit;
using Keryx.Application.Errors;
using Keryx.Domain.Audit;
using Keryx.Domain.Dashboards;
using MediatR;

namespace Keryx.Application.Dashboards;

/// <summary>A layout that does not name every card of the dashboard once, each with a known size (L2-108 AC4).</summary>
public sealed class LayoutInvalidException()
    : KeryxException(400, "layout_invalid", "List every card of the dashboard once, each with a size: small, wide, tall, large or full.");

/// <summary>One card's place in a layout, as sent: its id and its size's word.</summary>
public sealed record LayoutEntry(string? Id, string? Size);

/// <summary>
/// Saves the order and sizes of the caller's dashboard, every card's id and size in order, made
/// from the version <paramref name="IfMatch"/> names (L2-104 AC4, AC6; L2-105 AC2, AC4).
/// </summary>
public sealed record SaveLayout(string Id, string? IfMatch, IReadOnlyList<LayoutEntry>? Cards) : IRequest<DashboardDto>;

/// <summary>
/// Checks the version and the layout rule, arranges the cards and saves them with the audit entry
/// layout_saved, which holds the dashboard's id and no card's settings (L2-105 AC5). The layout
/// already stored saves nothing, records nothing and answers the dashboard as it is.
/// </summary>
internal sealed class SaveLayoutHandler(DashboardAccess access, IAuditTrail audit, TimeProvider time)
    : IRequestHandler<SaveLayout, DashboardDto>
{
    public async Task<DashboardDto> Handle(SaveLayout request, CancellationToken cancellationToken)
    {
        var dashboard = await access.LoadForChangeAsync(request.Id, request.IfMatch, cancellationToken).ConfigureAwait(false);
        var layout = request.Cards?
            .Select(entry => new CardPlacement(entry?.Id ?? string.Empty, CardFields.SizeOf(entry?.Size)))
            .ToList();
        if (!dashboard.IsLayout(layout))
        {
            throw new LayoutInvalidException();
        }

        if (dashboard.Arrange(layout!))
        {
            dashboard.Touch(time.GetUtcNow());
            audit.Record(AuditAction.LayoutSaved, dashboard.PublicId);
            await access.SaveAsync(cancellationToken).ConfigureAwait(false);
        }

        return await access.ToDtoAsync(dashboard, cancellationToken).ConfigureAwait(false);
    }
}
