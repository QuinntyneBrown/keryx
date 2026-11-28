using Keryx.Application.Dashboards.Cards;
using Keryx.Application.Errors;
using MediatR;

namespace Keryx.Application.Dashboards;

/// <summary>The card is not on the caller's dashboard.</summary>
public sealed class CardNotFoundException()
    : KeryxException(404, "card_not_found", "The card was not found.");

/// <summary>The card's type has no data yet: it arrives in a later update (ADR 0021).</summary>
public sealed class CardTypeUnavailableException()
    : KeryxException(501, "card_type_unavailable", "This card's data is not available yet.");

/// <summary>
/// One card's data, read from its saved settings (L2-106 AC1): the request carries none of its
/// own. Each list is bounded by the card's count, and a metric is one number and its previous.
/// </summary>
public sealed record GetCardData(string Id, string CardId) : IRequest<CardDataDto>;

internal sealed class GetCardDataHandler(DashboardAccess access, IEnumerable<ICardDataReader> readers, TimeProvider time)
    : IRequestHandler<GetCardData, CardDataDto>
{
    public async Task<CardDataDto> Handle(GetCardData request, CancellationToken cancellationToken)
    {
        var dashboard = await access.LoadOwnedAsync(request.Id, tracked: false, cancellationToken).ConfigureAwait(false);
        var card = dashboard.Cards.SingleOrDefault(card => card.PublicId == request.CardId) ?? throw new CardNotFoundException();
        var reader = readers.SingleOrDefault(reader => reader.Type == card.Type) ?? throw new CardTypeUnavailableException();
        return await reader.ReadAsync(card, time.GetUtcNow(), cancellationToken).ConfigureAwait(false);
    }
}
