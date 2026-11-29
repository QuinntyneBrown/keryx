using System.Text.Json;
using FluentValidation;
using Keryx.Application.Audit;
using Keryx.Domain.Audit;
using Keryx.Domain.Dashboards;
using MediatR;

namespace Keryx.Application.Dashboards;

/// <summary>
/// Configures one card of the caller's dashboard, made from the version <paramref name="IfMatch"/>
/// names (L2-103 AC4, L2-105 AC2). Only what is sent changes: <paramref name="Title"/> as a string
/// is a title of its own and as <c>null</c> its made title again (left out, an undefined
/// element, it is kept); <paramref name="Settings"/> replaces the card's settings, validated and
/// with every default filled; <paramref name="Size"/> resizes it.
/// </summary>
public sealed record UpdateCard(
    string Id,
    string CardId,
    string? IfMatch,
    JsonElement Title,
    IReadOnlyDictionary<string, JsonElement>? Settings,
    string? Size) : IRequest<DashboardDto>;

internal sealed class UpdateCardValidator : AbstractValidator<UpdateCard>
{
    public UpdateCardValidator()
    {
        RuleFor(request => request.Title)
            .Must(title => title.ValueKind is JsonValueKind.Undefined or JsonValueKind.Null
                || (title.ValueKind == JsonValueKind.String && CardFields.IsTitle(title.GetString()!)))
            .WithMessage(CardFields.TitleMessage);
        RuleFor(request => request.Size).Must(size => size is null || CardFields.SizeOf(size) is not null).WithMessage(CardFields.SizeMessage);
    }
}

/// <summary>
/// Checks the version and the catalogue's rules for the card's own type, changes the card, and saves
/// it with its audit entry, which holds the dashboard's id and none of the card's settings (L2-105 AC5).
/// </summary>
internal sealed class UpdateCardHandler(DashboardAccess access, CardSettingsRules rules, IAuditTrail audit, TimeProvider time)
    : IRequestHandler<UpdateCard, DashboardDto>
{
    public async Task<DashboardDto> Handle(UpdateCard request, CancellationToken cancellationToken)
    {
        var dashboard = await access.LoadForChangeAsync(request.Id, request.IfMatch, cancellationToken).ConfigureAwait(false);
        var card = dashboard.Cards.SingleOrDefault(card => card.PublicId == request.CardId) ?? throw new CardNotFoundException();
        if (request.Settings is not null)
        {
            card.Configure(await rules.ValidateAsync(card.Type, request.Settings, cancellationToken).ConfigureAwait(false));
        }

        if (request.Title.ValueKind != JsonValueKind.Undefined)
        {
            card.Rename(request.Title.ValueKind == JsonValueKind.String ? request.Title.GetString()!.Trim() : null);
        }

        if (CardFields.SizeOf(request.Size) is { } size)
        {
            card.Resize(size);
        }

        dashboard.Touch(time.GetUtcNow());
        audit.Record(AuditAction.CardConfigured, dashboard.PublicId);
        await access.SaveAsync(cancellationToken).ConfigureAwait(false);
        return await access.ToDtoAsync(dashboard, cancellationToken).ConfigureAwait(false);
    }
}
