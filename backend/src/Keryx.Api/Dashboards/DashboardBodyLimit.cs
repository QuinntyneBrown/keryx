using Keryx.Application.Errors;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Keryx.Api.Dashboards;

/// <summary>A Dashboards request body over 16 KB (L2-108 AC4): <c>413</c>, as any oversized admin body is (L2-083 AC2).</summary>
public sealed class RequestTooLargeException()
    : KeryxException(StatusCodes.Status413PayloadTooLarge, "request_too_large", "The request body is too large.");

/// <summary>
/// Holds a Dashboards request body to 16 KB, below the 64 KB of every admin body (L2-108 AC4). A
/// declared length over it is refused before the body is read or bound; for a body of unknown
/// length the server's own limit is lowered to the same size.
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
internal sealed class DashboardBodyLimitAttribute : Attribute, IResourceFilter
{
    public const long Bytes = 16 * 1024;

    public void OnResourceExecuting(ResourceExecutingContext context)
    {
        if (context.HttpContext.Request.ContentLength > Bytes)
        {
            throw new RequestTooLargeException();
        }

        if (context.HttpContext.Features.Get<IHttpMaxRequestBodySizeFeature>() is { IsReadOnly: false } limit)
        {
            limit.MaxRequestBodySize = Bytes;
        }
    }

    public void OnResourceExecuted(ResourceExecutedContext context)
    {
    }
}
