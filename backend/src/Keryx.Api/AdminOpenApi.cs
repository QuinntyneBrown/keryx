using Keryx.Api.Errors;
using Microsoft.AspNetCore.OpenApi;

namespace Keryx.Api;

/// <summary>
/// The admin OpenAPI document at <c>/openapi/admin-v1.json</c> (L2-108 AC1, ADR 0019): only
/// <c>/admin/v1</c> operations, each with its error codes. Only staff read it; it describes Keryx's
/// own admin app and is no product contract.
/// </summary>
internal static class AdminOpenApi
{
    public const string Document = "admin-v1";

    // Every admin operation can refuse these, whatever its own errors are (L2-040). A request with
    // no session is a 401 with no code; one whose session has ended is session_expired.
    private static readonly (int Status, string Code)[] Common =
    [
        (StatusCodes.Status401Unauthorized, "session_expired"),
        (StatusCodes.Status403Forbidden, "not_staff"),
    ];

    public static IServiceCollection AddAdminOpenApi(this IServiceCollection services) =>
        services.AddOpenApi(Document, options =>
        {
            options.ShouldInclude = description => description.RelativePath?.StartsWith("admin/v1/", StringComparison.Ordinal) == true;
            options.AddDocumentTransformer((document, _, _) =>
            {
                document.Info.Title = "Keryx admin API";
                return Task.CompletedTask;
            });
            options.AddOperationTransformer((operation, context, _) =>
            {
                ErrorResponses.Write(operation, context, Common);
                return Task.CompletedTask;
            });
        });
}
