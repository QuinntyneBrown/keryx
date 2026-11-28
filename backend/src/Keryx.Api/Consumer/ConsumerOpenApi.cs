using System.Text.Json.Nodes;
using Keryx.Api.Errors;
using Keryx.Application.Consumer;
using Keryx.Application.Sources;
using Keryx.Domain.Catalogue;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace Keryx.Api.Consumer;

/// <summary>
/// The v1 OpenAPI document at <c>/openapi/v1.json</c> (L2-025): only <c>/v1</c> endpoints, the
/// bearer key they take, each query parameter's bounds and each error code. It is served without
/// a key, so a product can read the contract before it is given one.
/// </summary>
internal static class ConsumerOpenApi
{
    public const string Document = "v1";
    public const string Scheme = "ApiKey";

    // Every /v1 operation can refuse these, whatever its own errors are (L2-033, L2-038).
    private static readonly (int Status, string Code)[] Common =
    [
        (StatusCodes.Status401Unauthorized, "invalid_api_key"),
        (StatusCodes.Status403Forbidden, "insufficient_scope"),
        (StatusCodes.Status429TooManyRequests, "rate_limited"),
    ];

    public static IServiceCollection AddConsumerOpenApi(this IServiceCollection services) =>
        services.AddOpenApi(Document, options =>
        {
            options.ShouldInclude = description => description.RelativePath?.StartsWith("v1/", StringComparison.Ordinal) == true;
            options.AddDocumentTransformer((document, _, _) =>
            {
                document.Info.Title = "Keryx consumer API";
                document.Components ??= new OpenApiComponents();
                document.Components.SecuritySchemes = new Dictionary<string, IOpenApiSecurityScheme>(StringComparer.Ordinal)
                {
                    [Scheme] = new OpenApiSecurityScheme
                    {
                        Type = SecuritySchemeType.Http,
                        Scheme = "bearer",
                        Description = "An API key from the admin console, sent as Authorization: Bearer kx_live_…",
                    },
                };
                document.Security = [new OpenApiSecurityRequirement { [new OpenApiSecuritySchemeReference(Scheme, document)] = [] }];
                return Task.CompletedTask;
            });
            // A source's kind may gain values, as `ical` did; a product reads an unknown one as another kind (L2-099 AC9, ADR 0022).
            options.AddSchemaTransformer((schema, context, _) =>
            {
                if (context.JsonTypeInfo.Type == typeof(PublicSourceDto) && schema.Properties is { } properties)
                {
                    properties["kind"] = new OpenApiSchema
                    {
                        Type = JsonSchemaType.String,
                        Enum = [.. SourceWords.Kinds.Select(kind => (JsonNode)JsonValue.Create(kind))],
                        Description = "How Keryx reads the source. This list may grow: read a kind you do not know as another kind, never as an error.",
                    };
                }

                return Task.CompletedTask;
            });
            options.AddOperationTransformer((operation, context, _) =>
            {
                foreach (var parameter in operation.Parameters?.OfType<OpenApiParameter>() ?? [])
                {
                    parameter.Schema = ParameterSchema(parameter.Name) ?? parameter.Schema;
                }

                ErrorResponses.Write(operation, context, Common);
                return Task.CompletedTask;
            });
        });

    // The bounds the validators enforce, written once for every list that takes the parameter.
    private static OpenApiSchema? ParameterSchema(string? name) => name switch
    {
        "limit" => new OpenApiSchema
        {
            Type = JsonSchemaType.Integer,
            Minimum = "1",
            Maximum = PageLimit.Max.ToString(System.Globalization.CultureInfo.InvariantCulture),
            Default = JsonValue.Create(PageLimit.Default),
        },
        "cursor" => new OpenApiSchema { Type = JsonSchemaType.String, Description = "The next_cursor of the previous page, read with the same filters." },
        "category" => new OpenApiSchema { Type = JsonSchemaType.String, Enum = [.. ArticleCategory.Slugs.Select(slug => (JsonNode)JsonValue.Create(slug))] },
        "kind" => new OpenApiSchema { Type = JsonSchemaType.String, Enum = [.. ListOrganizations.Kinds.Select(kind => (JsonNode)JsonValue.Create(kind))] },
        "q" => new OpenApiSchema { Type = JsonSchemaType.String, MinLength = ListOrganizations.QMin, MaxLength = ListOrganizations.QMax, Description = "The start of a name; case and a leading \"The\" are ignored." },
        "region" => new OpenApiSchema { Type = JsonSchemaType.String, Description = "A region's slug, such as toronto." },
        "org" => new OpenApiSchema { Type = JsonSchemaType.String, Pattern = "^org_[a-z2-7]{12}$" },
        "since" or "from" or "to" => new OpenApiSchema { Type = JsonSchemaType.String, Format = "date-time", Description = "ISO 8601 with an offset, such as 2026-11-26T12:00:00Z." },
        _ => null,
    };
}
