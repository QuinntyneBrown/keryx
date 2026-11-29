using System.Text.Json;
using FluentValidation;
using FluentValidation.Results;
using Keryx.Application.Audit;
using Keryx.Application.Errors;
using Keryx.Domain.Audit;
using Keryx.Domain.Dashboards;
using MediatR;

namespace Keryx.Application.Dashboards;

/// <summary>
/// Adds a card to one of the caller's dashboards, made from the version <paramref name="IfMatch"/>
/// names (L2-103 AC2, L2-105 AC2): a type of the catalogue, its settings by name (a count as a
/// number), a title of its own or none, a size (small when none) and a place (the end when none).
/// </summary>
public sealed record AddCard(
    string Id,
    string? IfMatch,
    string? Type,
    IReadOnlyDictionary<string, JsonElement>? Settings,
    string? Title,
    string? Size,
    int? Position) : IRequest<DashboardDto>;

/// <summary>The words a card's title and size are refused in: <c>400</c> <c>validation_failed</c>.</summary>
internal static class CardFields
{
    public const string TitleMessage = "Enter a title of 1 to 60 characters, or leave it out.";
    public const string SizeMessage = "Choose a size: small, wide, tall, large or full.";

    /// <summary>A title of 1 to 60 characters once trimmed (L2-102 AC5).</summary>
    public static bool IsTitle(string title) => title.Trim().Length is >= 1 and <= DashboardCard.MaxTitleLength;

    /// <summary>The size a word names, or null.</summary>
    public static CardSize? SizeOf(string? word) =>
        Enum.GetValues<CardSize>().Cast<CardSize?>().SingleOrDefault(size => DashboardWords.Size(size!.Value) == word);
}

internal sealed class AddCardValidator : AbstractValidator<AddCard>
{
    public AddCardValidator()
    {
        RuleFor(request => request.Title).Must(title => title is null || CardFields.IsTitle(title)).WithMessage(CardFields.TitleMessage);
        RuleFor(request => request.Size).Must(size => size is null || CardFields.SizeOf(size) is not null).WithMessage(CardFields.SizeMessage);
        RuleFor(request => request.Position).Must(position => position is null or >= 0).WithMessage(AddCardHandler.PositionMessage);
    }
}

/// <summary>
/// Checks the version, the catalogue's rules and the 24-card limit, places the card, and saves it
/// with its audit entry, which holds the dashboard's id and none of the card's settings (L2-105 AC5).
/// </summary>
internal sealed class AddCardHandler(DashboardAccess access, CardSettingsRules rules, IAuditTrail audit, TimeProvider time)
    : IRequestHandler<AddCard, DashboardDto>
{
    public const string PositionMessage = "Give a position from 0 to the number of cards.";

    public async Task<DashboardDto> Handle(AddCard request, CancellationToken cancellationToken)
    {
        var dashboard = await access.LoadForChangeAsync(request.Id, request.IfMatch, cancellationToken).ConfigureAwait(false);
        var type = CardSettingsRules.TypeOf(request.Type);
        var settings = await rules.ValidateAsync(type, request.Settings, cancellationToken).ConfigureAwait(false);
        if (dashboard.Cards.Count >= Dashboard.MaxCards)
        {
            throw new CardLimitException();
        }

        if (request.Position > dashboard.Cards.Count)
        {
            throw new RequestValidationException([new ValidationFailure(nameof(AddCard.Position), PositionMessage)]);
        }

        dashboard.Add(type, settings, CardFields.SizeOf(request.Size) ?? CardSize.Small, request.Title?.Trim(), request.Position);
        dashboard.Touch(time.GetUtcNow());
        audit.Record(AuditAction.CardAdded, dashboard.PublicId);
        await access.SaveAsync(cancellationToken).ConfigureAwait(false);
        return await access.ToDtoAsync(dashboard, cancellationToken).ConfigureAwait(false);
    }
}
