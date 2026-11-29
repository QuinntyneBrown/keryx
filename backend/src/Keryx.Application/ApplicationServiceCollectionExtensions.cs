using FluentValidation;
using Keryx.Application.Behaviors;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Keryx.Application;

public static class ApplicationServiceCollectionExtensions
{
    /// <summary>
    /// The MediatR handlers and FluentValidation validators of this assembly. Every request is
    /// validated before its handler runs (<see cref="ValidationBehavior{TRequest, TResponse}"/>).
    /// Time is read from <see cref="TimeProvider"/>, never from the system clock directly, so a
    /// test advances it.
    /// </summary>
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        var assembly = typeof(ApplicationServiceCollectionExtensions).Assembly;
        services.AddMediatR(configuration =>
        {
            configuration.RegisterServicesFromAssembly(assembly);
            configuration.AddOpenBehavior(typeof(ValidationBehavior<,>));
            configuration.AddOpenBehavior(typeof(RunRecordingBehavior<,>));
        });
        services.AddValidatorsFromAssembly(assembly, includeInternalTypes: true);
        services.TryAddSingleton(TimeProvider.System);
        services.AddScoped<Sources.SafeAddressCheck>();
        services.AddScoped<Sources.SourceTester>();
        services.AddScoped<Collection.CollectionPipeline>();
        services.AddSingleton<Telemetry.RunMetrics>();
        services.AddScoped<Collection.SourceIssueTracker>();
        services.AddSingleton<Alerts.AlertComposer>();
        services.AddScoped<Alerts.AlertNotSentTracker>();
        services.AddScoped<Catalogue.ArticleIngestion>();
        services.AddScoped<Catalogue.ArticlePublication>();
        services.AddSingleton<Scoring.IRelevanceScorer, Scoring.RelevanceScorer>();
        services.AddScoped<Audit.IAuditTrail, Audit.AuditTrail>();
        services.AddScoped<Dashboards.DefaultDashboard>();
        services.AddScoped<Dashboards.DashboardAccess>();
        services.AddScoped<Dashboards.CardSettingsRules>();
        services.AddScoped<Dashboards.Cards.ICardDataReader, Dashboards.Cards.MetricReader>();
        services.AddScoped<Dashboards.Cards.ICardDataReader, Dashboards.Cards.LatestEventReader>();
        services.AddScoped<Dashboards.Cards.ICardDataReader, Dashboards.Cards.EventsListReader>();
        services.AddScoped<Dashboards.Cards.ICardDataReader, Dashboards.Cards.LatestArticlesReader>();
        services.AddScoped<Dashboards.Cards.ICardDataReader, Dashboards.Cards.SourceHealthReader>();
        services.AddScoped<Dashboards.Cards.ICardDataReader, Dashboards.Cards.RunStatusReader>();
        services.AddScoped<Dashboards.Cards.ICardDataReader, Dashboards.Cards.SourceFeedReader>();
        services.AddScoped<Dashboards.Cards.ICardDataReader, Dashboards.Cards.LiveFeedReader>();
        return services;
    }
}
