using System.Globalization;
using FluentValidation;
using Keryx.Application.Abstractions;
using Keryx.Application.Audit;
using Keryx.Application.Catalogue;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Keryx.Application.Dashboards;

/// <summary>
/// A page of the caller's dashboards, oldest first (L2-108 AC3). Reading it first gives a staff
/// member with none their default (L2-100 AC2, ADR 0020). Values are as the query string gave them.
/// </summary>
public sealed record ListDashboards(string? Page, string? PageSize) : IRequest<DashboardPageDto>
{
    /// <summary>A person keeps at most 20 dashboards, so the default page holds them all.</summary>
    public const int MaxPageSize = 20;
}

internal sealed class ListDashboardsValidator : AbstractValidator<ListDashboards>
{
    public ListDashboardsValidator()
    {
        RuleFor(request => request.PageSize)
            .Must(size => size is null || ListAdminArticles.TryParseNumber(size, 1, ListDashboards.MaxPageSize, out _))
            .WithErrorCode("invalid_page")
            .WithMessage("Give page_size as a whole number from 1 to 20.");
        RuleFor(request => request.Page)
            .Must(page => page is null || ListAdminArticles.TryParseNumber(page, 1, int.MaxValue, out _))
            .WithErrorCode("invalid_page")
            .WithMessage("Give page as a whole number from 1.");
    }
}

internal sealed class ListDashboardsHandler(IAppDbContext db, ICurrentStaff staff, DefaultDashboard defaults)
    : IRequestHandler<ListDashboards, DashboardPageDto>
{
    public async Task<DashboardPageDto> Handle(ListDashboards request, CancellationToken cancellationToken)
    {
        await defaults.EnsureAsync(cancellationToken).ConfigureAwait(false);
        var owner = staff.SubjectId;
        var page = request.Page is null ? 1 : int.Parse(request.Page, CultureInfo.InvariantCulture);
        var size = request.PageSize is null ? ListDashboards.MaxPageSize : int.Parse(request.PageSize, CultureInfo.InvariantCulture);
        var defaultId = await db.StaffDashboards.AsNoTracking().Where(row => row.OwnerSubjectId == owner)
            .Select(row => row.DefaultDashboard!.PublicId).SingleAsync(cancellationToken).ConfigureAwait(false);
        var dashboards = db.Dashboards.AsNoTracking().Where(dashboard => dashboard.OwnerSubjectId == owner);
        var total = await dashboards.CountAsync(cancellationToken).ConfigureAwait(false);
        var items = await dashboards.OrderBy(dashboard => dashboard.CreatedAt).ThenBy(dashboard => dashboard.Id)
            .Skip((int)Math.Min((long)(page - 1) * size, int.MaxValue)).Take(size)
            .Include(dashboard => dashboard.Cards)
            .ToListAsync(cancellationToken).ConfigureAwait(false);
        return new DashboardPageDto(
            [.. items.Select(dashboard => new DashboardSummaryDto(dashboard.PublicId, dashboard.Name, dashboard.PublicId == defaultId,
                dashboard.Cards.Count, [.. dashboard.Cards.OrderBy(card => card.Position).Select(card => DashboardWords.Size(card.Size))],
                dashboard.CreatedAt))],
            total, page, size, defaultId);
    }
}
