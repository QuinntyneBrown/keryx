using FluentValidation;
using Keryx.Application.Abstractions;
using Keryx.Application.Audit;
using Keryx.Domain.Audit;
using Keryx.Domain.Dashboards;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards;

/// <summary>
/// Renames one of the caller's dashboards, made from the version <paramref name="IfMatch"/> names
/// (L2-101 AC5, L2-105 AC2).
/// </summary>
public sealed record RenameDashboard(string Id, string? IfMatch, string? Name) : IRequest<DashboardDto>;

internal sealed class RenameDashboardValidator : AbstractValidator<RenameDashboard>
{
    public RenameDashboardValidator() =>
        RuleFor(request => request.Name).Must(DashboardName.IsValid).WithMessage(DashboardFields.NameMessage);
}

/// <summary>
/// Checks the version and that no other of the caller's dashboards has the name, ignoring case
/// and surrounding spaces (its own name in another case is a rename), and saves the name with its
/// audit entry, <c>dashboard_renamed</c> (L2-105 AC5).
/// </summary>
internal sealed class RenameDashboardHandler(IAppDbContext db, DashboardAccess access, IAuditTrail audit, TimeProvider time)
    : IRequestHandler<RenameDashboard, DashboardDto>
{
    public async Task<DashboardDto> Handle(RenameDashboard request, CancellationToken cancellationToken)
    {
        var dashboard = await access.LoadForChangeAsync(request.Id, request.IfMatch, cancellationToken).ConfigureAwait(false);
        var name = request.Name!.Trim();
        var normalized = DashboardName.Normalize(name);
        if (await db.Dashboards.AnyAsync(
                other => other.OwnerSubjectId == dashboard.OwnerSubjectId && other.Id != dashboard.Id && other.NormalizedName == normalized,
                cancellationToken).ConfigureAwait(false))
        {
            throw new DashboardNameTakenException();
        }

        dashboard.Rename(name, time.GetUtcNow());
        audit.Record(AuditAction.DashboardRenamed, dashboard.PublicId);
        await access.SaveAsync(cancellationToken).ConfigureAwait(false);
        return await access.ToDtoAsync(dashboard, cancellationToken).ConfigureAwait(false);
    }
}
