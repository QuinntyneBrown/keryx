using System.Text.Json.Serialization;
using Keryx.Api.Errors;
using Keryx.Application.Dashboards;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Keryx.Api.Dashboards;

/// <summary>A staff member's own dashboards (L2-100, L2-108). Each action sends one request and checks nothing.</summary>
[ApiController]
[Route("admin/v1/dashboards")]
[Authorize(Policy = "Staff")]
public sealed class AdminDashboardsController(ISender sender) : ControllerBase
{
    /// <summary>The caller's dashboards, oldest first; on a first visit this creates their default (ADR 0020).</summary>
    [HttpGet]
    [ProducesErrorCode(StatusCodes.Status400BadRequest, "invalid_page")]
    public Task<DashboardPageDto> List(
        [FromQuery(Name = "page")] string? page,
        [FromQuery(Name = "page_size")] string? pageSize,
        CancellationToken cancellationToken) =>
        sender.Send(new ListDashboards(page, pageSize), cancellationToken);

    /// <summary>
    /// Creates a dashboard of the caller's, empty or from the default layout (L2-101 AC1); it is
    /// not their default.
    /// </summary>
    [HttpPost]
    [DashboardBodyLimit]
    [ProducesResponseType<DashboardDto>(StatusCodes.Status201Created)]
    [ProducesErrorCode(StatusCodes.Status400BadRequest, "validation_failed")]
    [ProducesErrorCode(StatusCodes.Status409Conflict, "dashboard_name_taken")]
    [ProducesErrorCode(StatusCodes.Status409Conflict, "dashboard_limit")]
    [ProducesErrorCode(StatusCodes.Status413PayloadTooLarge, "request_too_large")]
    public async Task<IActionResult> Create(CreateDashboardBody body, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(body);
        var dashboard = await sender.Send(new CreateDashboard(body.Name, body.Start), cancellationToken);
        Response.Headers.ETag = DashboardETag.Of(dashboard.Version);
        return Created($"/admin/v1/dashboards/{dashboard.Id}", dashboard);
    }

    /// <summary>One of the caller's dashboards with its cards; its version is the ETag.</summary>
    [HttpGet("{id}")]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "dashboard_not_found")]
    public async Task<DashboardDto> Get(string id, CancellationToken cancellationToken)
    {
        var dashboard = await sender.Send(new GetDashboard(id), cancellationToken);
        Response.Headers.ETag = DashboardETag.Of(dashboard.Version);
        return dashboard;
    }

    /// <summary>Renames the dashboard, made from the version in <c>If-Match</c> (L2-101 AC5).</summary>
    [HttpPatch("{id}")]
    [DashboardBodyLimit]
    [ProducesResponseType<DashboardDto>(StatusCodes.Status200OK)]
    [ProducesErrorCode(StatusCodes.Status400BadRequest, "validation_failed")]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "dashboard_not_found")]
    [ProducesErrorCode(StatusCodes.Status409Conflict, "dashboard_name_taken")]
    [ProducesErrorCode(StatusCodes.Status412PreconditionFailed, "dashboard_conflict")]
    [ProducesErrorCode(StatusCodes.Status413PayloadTooLarge, "request_too_large")]
    [ProducesErrorCode(StatusCodes.Status428PreconditionRequired, "if_match_required")]
    public async Task<DashboardDto> Rename(
        string id,
        RenameDashboardBody body,
        [FromHeader(Name = "If-Match")] string? ifMatch,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(body);
        var dashboard = await sender.Send(new RenameDashboard(id, ifMatch, body.Name), cancellationToken);
        Response.Headers.ETag = DashboardETag.Of(dashboard.Version);
        return dashboard;
    }

    /// <summary>
    /// Makes the dashboard the caller's default, so the bare address opens it from then on
    /// (L2-101 AC6); the default itself is answered unchanged.
    /// </summary>
    [HttpPost("{id}/default")]
    [ProducesResponseType<DashboardDto>(StatusCodes.Status200OK)]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "dashboard_not_found")]
    public Task<DashboardDto> SetDefault(string id, CancellationToken cancellationToken) =>
        sender.Send(new SetDefaultDashboard(id), cancellationToken);

    /// <summary>
    /// Deletes the dashboard with its cards and answers the caller's default, to open in its place
    /// (L2-101 AC7, AC8).
    /// </summary>
    [HttpDelete("{id}")]
    [ProducesResponseType<DeletedDashboardDto>(StatusCodes.Status200OK)]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "dashboard_not_found")]
    [ProducesErrorCode(StatusCodes.Status409Conflict, "last_dashboard")]
    public Task<DeletedDashboardDto> Delete(string id, CancellationToken cancellationToken) =>
        sender.Send(new DeleteDashboard(id), cancellationToken);

    /// <summary>
    /// Saves the order and sizes of the dashboard's cards: every card's id and size, in order, made
    /// from the version in <c>If-Match</c> (L2-104 AC4, L2-105 AC4).
    /// </summary>
    [HttpPut("{id}/layout")]
    [DashboardBodyLimit]
    [ProducesResponseType<DashboardDto>(StatusCodes.Status200OK)]
    [ProducesErrorCode(StatusCodes.Status400BadRequest, "layout_invalid")]
    [ProducesErrorCode(StatusCodes.Status400BadRequest, "validation_failed")]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "dashboard_not_found")]
    [ProducesErrorCode(StatusCodes.Status412PreconditionFailed, "dashboard_conflict")]
    [ProducesErrorCode(StatusCodes.Status413PayloadTooLarge, "request_too_large")]
    [ProducesErrorCode(StatusCodes.Status428PreconditionRequired, "if_match_required")]
    public async Task<DashboardDto> SaveLayout(
        string id,
        SaveLayoutBody body,
        [FromHeader(Name = "If-Match")] string? ifMatch,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(body);
        var dashboard = await sender.Send(new SaveLayout(id, ifMatch, body.Cards?.Select(card => new LayoutEntry(card?.Id, card?.Size)).ToList()), cancellationToken);
        Response.Headers.ETag = DashboardETag.Of(dashboard.Version);
        return dashboard;
    }
}

/// <summary>A new dashboard: its name, and <c>empty</c> or <c>default_layout</c>. Other fields are refused.</summary>
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record CreateDashboardBody(string? Name, string? Start);

/// <summary>A dashboard's new name. Other fields are refused.</summary>
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record RenameDashboardBody(string? Name);

/// <summary>
/// A dashboard's layout: every card's id and size, in order. Fields it does not define are refused,
/// as a card's are (Arrange cards design).
/// </summary>
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record SaveLayoutBody(IReadOnlyList<LayoutEntryBody>? Cards);

/// <summary>One card's place in a layout: its id and its size (small, wide, tall, large or full).</summary>
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record LayoutEntryBody(string? Id, string? Size);

/// <summary>A dashboard's version as its entity tag: <c>"7"</c>.</summary>
internal static class DashboardETag
{
    public static string Of(int version) => "\"" + version.ToString(System.Globalization.CultureInfo.InvariantCulture) + "\"";
}
