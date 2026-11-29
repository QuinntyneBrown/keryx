using System.Text.Json;
using System.Text.Json.Serialization;
using Keryx.Api.Errors;
using Keryx.Application.Dashboards;
using Keryx.Application.Dashboards.Cards;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Keryx.Api.Dashboards;

/// <summary>
/// The cards of a staff member's own dashboard (L2-103, L2-106, L2-108). Each action sends one
/// request and checks nothing; a change carries the version it was made from in <c>If-Match</c>
/// and is answered with the saved dashboard and its new version as the ETag.
/// </summary>
[ApiController]
[Route("admin/v1/dashboards/{id}/cards")]
[Authorize(Policy = "Staff")]
public sealed class AdminDashboardCardsController(ISender sender) : ControllerBase
{
    /// <summary>Adds a card of the catalogue, at the end unless a position is given (L2-103 AC2).</summary>
    [HttpPost]
    [DashboardBodyLimit]
    [ProducesResponseType<DashboardDto>(StatusCodes.Status201Created)]
    [ProducesErrorCode(StatusCodes.Status400BadRequest, "card_type_unknown")]
    [ProducesErrorCode(StatusCodes.Status400BadRequest, "card_config_invalid")]
    [ProducesErrorCode(StatusCodes.Status400BadRequest, "validation_failed")]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "dashboard_not_found")]
    [ProducesErrorCode(StatusCodes.Status409Conflict, "card_limit")]
    [ProducesErrorCode(StatusCodes.Status412PreconditionFailed, "dashboard_conflict")]
    [ProducesErrorCode(StatusCodes.Status413PayloadTooLarge, "request_too_large")]
    [ProducesErrorCode(StatusCodes.Status428PreconditionRequired, "if_match_required")]
    public async Task<IActionResult> Add(
        string id,
        AddCardBody body,
        [FromHeader(Name = "If-Match")] string? ifMatch,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(body);
        var dashboard = await sender.Send(
            new AddCard(id, ifMatch, body.Type, body.Settings, body.Title, body.Size, body.Position), cancellationToken).ConfigureAwait(false);
        Response.Headers.ETag = DashboardETag.Of(dashboard.Version);
        return Created($"/admin/v1/dashboards/{dashboard.Id}", dashboard);
    }

    /// <summary>One card's data, read from its saved settings; the request takes no query of its own.</summary>
    [HttpGet("{cardId}/data")]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "dashboard_not_found")]
    [ProducesErrorCode(StatusCodes.Status404NotFound, "card_not_found")]
    [ProducesErrorCode(StatusCodes.Status501NotImplemented, "card_type_unavailable")]
    public Task<CardDataDto> Data(string id, string cardId, CancellationToken cancellationToken) =>
        sender.Send(new GetCardData(id, cardId), cancellationToken);
}

/// <summary>
/// A card to add. Fields it does not define are refused, not ignored: a misspelt one would save a
/// card other than the one staff configured (Arrange cards design).
/// </summary>
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record AddCardBody(string? Type, Dictionary<string, JsonElement>? Settings, string? Title, string? Size, int? Position);
