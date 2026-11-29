using FluentValidation;
using Keryx.Application.Abstractions;
using Keryx.Application.Audit;
using Keryx.Application.Errors;
using Keryx.Domain.Audit;
using Keryx.Domain.Dashboards;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards;

/// <summary>
/// A new dashboard of the caller's (L2-101 AC1): its name, and whether it starts
/// <c>empty</c> or from the <c>default_layout</c>.
/// </summary>
public sealed record CreateDashboard(string? Name, string? Start) : IRequest<DashboardDto>
{
    public const string Empty = "empty";
    public const string FromDefaultLayout = "default_layout";
}

/// <summary>The caller already has a dashboard of this name, ignoring case and surrounding spaces (L2-101 AC3).</summary>
public sealed class DashboardNameTakenException()
    : KeryxException(409, "dashboard_name_taken", "You already have a dashboard with this name.");

/// <summary>A 21st dashboard (L2-101 AC4).</summary>
public sealed class DashboardLimitException()
    : KeryxException(409, "dashboard_limit", "You can keep up to 20 dashboards.");

/// <summary>The words a dashboard's name and start are refused in: <c>400</c> <c>validation_failed</c>.</summary>
internal static class DashboardFields
{
    public const string NameMessage = "Enter a name of 1 to 60 characters.";
    public const string StartMessage = "Choose a start: empty or default_layout.";
}

internal sealed class CreateDashboardValidator : AbstractValidator<CreateDashboard>
{
    public CreateDashboardValidator()
    {
        RuleFor(request => request.Name).Must(DashboardName.IsValid).WithMessage(DashboardFields.NameMessage);
        RuleFor(request => request.Start)
            .Must(start => start is CreateDashboard.Empty or CreateDashboard.FromDefaultLayout)
            .WithMessage(DashboardFields.StartMessage);
    }
}

/// <summary>
/// Creates the dashboard (Keep named dashboards design): the caller is first given their default
/// when they have none, then the name and the 20-dashboard limit are checked, and the caller's
/// <see cref="StaffDashboards"/> version goes up with it, so two creates racing at 19 cannot both
/// pass; the one that loses reads the set again once. Audited as <c>dashboard_created</c>.
/// </summary>
internal sealed class CreateDashboardHandler(
    IAppDbContext db, ICurrentStaff staff, DefaultDashboard defaults, IAuditTrail audit, TimeProvider time)
    : IRequestHandler<CreateDashboard, DashboardDto>
{
    public async Task<DashboardDto> Handle(CreateDashboard request, CancellationToken cancellationToken)
    {
        await defaults.EnsureAsync(cancellationToken).ConfigureAwait(false);
        return await CreateAsync(request, retry: true, cancellationToken).ConfigureAwait(false);
    }

    private async Task<DashboardDto> CreateAsync(CreateDashboard request, bool retry, CancellationToken cancellationToken)
    {
        var owner = staff.SubjectId;
        var row = await db.StaffDashboards.SingleAsync(row => row.OwnerSubjectId == owner, cancellationToken).ConfigureAwait(false);
        await db.StaffDashboards.Entry(row).ReloadAsync(cancellationToken).ConfigureAwait(false);
        var name = request.Name!.Trim();
        var normalized = DashboardName.Normalize(name);
        var owned = db.Dashboards.Where(dashboard => dashboard.OwnerSubjectId == owner);
        if (await owned.AnyAsync(dashboard => dashboard.NormalizedName == normalized, cancellationToken).ConfigureAwait(false))
        {
            throw new DashboardNameTakenException();
        }

        if (await owned.CountAsync(cancellationToken).ConfigureAwait(false) >= StaffDashboards.MaxDashboards)
        {
            throw new DashboardLimitException();
        }

        var now = time.GetUtcNow();
        var dashboard = request.Start == CreateDashboard.FromDefaultLayout
            ? Dashboard.CreateDefault(owner, now, name)
            : Dashboard.Create(owner, name, now);
        db.Dashboards.Add(dashboard);
        row.Touch();
        audit.Record(AuditAction.DashboardCreated, dashboard.PublicId);
        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateConcurrencyException) when (retry)
        {
            // Another change to the set was saved first: this one's rows are dropped, and the name
            // and the limit are checked again against the set as it is now.
            Detach(dashboard);
            return await CreateAsync(request, retry: false, cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateException exception) when (exception is not DbUpdateConcurrencyException)
        {
            // The unique (owner, name) index: the same name was saved first by another request.
            throw new DashboardNameTakenException();
        }

        return DashboardDto.Of(dashboard, isDefault: false, new Dictionary<string, string>());
    }

    private void Detach(Dashboard dashboard)
    {
        foreach (var card in dashboard.Cards.ToList())
        {
            db.DashboardCards.Entry(card).State = EntityState.Detached;
        }

        db.Dashboards.Entry(dashboard).State = EntityState.Detached;
        foreach (var entry in db.AuditEntries.Local.Where(entry => entry.TargetId == dashboard.PublicId).ToList())
        {
            db.AuditEntries.Entry(entry).State = EntityState.Detached;
        }
    }
}
