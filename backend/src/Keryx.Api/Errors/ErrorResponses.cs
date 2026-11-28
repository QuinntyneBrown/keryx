using System.Text.Json.Nodes;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace Keryx.Api.Errors;

/// <summary>
/// An error an action refuses with: its status and the <c>code</c> a client branches on (L2-025,
/// L2-031, L2-108). Both OpenAPI documents read it (ADR 0019).
/// </summary>
[AttributeUsage(AttributeTargets.Method, AllowMultiple = true)]
internal sealed class ProducesErrorCodeAttribute(int status, string code) : Attribute
{
    public int Status { get; } = status;

    public string Code { get; } = code;
}

/// <summary>Writes an operation's error responses into an OpenAPI document, one problem per status with its codes.</summary>
internal static class ErrorResponses
{
    /// <summary>The action's own <see cref="ProducesErrorCodeAttribute"/> errors and the document's common ones, grouped by status.</summary>
    public static void Write(OpenApiOperation operation, OpenApiOperationTransformerContext context, IEnumerable<(int Status, string Code)> common)
    {
        var own = context.Description.ActionDescriptor.EndpointMetadata.OfType<ProducesErrorCodeAttribute>().Select(error => (error.Status, error.Code));
        operation.Responses ??= [];
        foreach (var status in own.Concat(common).GroupBy(error => error.Status, error => error.Code))
        {
            operation.Responses[status.Key.ToString(System.Globalization.CultureInfo.InvariantCulture)] = Problem(status.Key, [.. status.Distinct(StringComparer.Ordinal)]);
        }
    }

    private static OpenApiResponse Problem(int status, string[] codes) => new()
    {
        Description = $"A problem whose code is one of: {string.Join(", ", codes)}.",
        Content = new Dictionary<string, OpenApiMediaType>(StringComparer.Ordinal)
        {
            ["application/problem+json"] = new()
            {
                Schema = new OpenApiSchema
                {
                    Type = JsonSchemaType.Object,
                    Required = new HashSet<string>(StringComparer.Ordinal) { "status", "code" },
                    Properties = new Dictionary<string, IOpenApiSchema>(StringComparer.Ordinal)
                    {
                        ["type"] = new OpenApiSchema { Type = JsonSchemaType.String },
                        ["title"] = new OpenApiSchema { Type = JsonSchemaType.String },
                        ["status"] = new OpenApiSchema { Type = JsonSchemaType.Integer, Enum = [JsonValue.Create(status)] },
                        ["code"] = new OpenApiSchema { Type = JsonSchemaType.String, Enum = [.. codes.Select(code => (JsonNode)JsonValue.Create(code))] },
                        ["trace_id"] = new OpenApiSchema { Type = JsonSchemaType.String },
                    },
                },
            },
        },
    };
}
