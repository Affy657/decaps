using System.Net.Mime;
using Decaps.Api.Errors;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Members;

public static class AdminProofs
{
    public static IApplicationBuilder UseAdminProofs(this IApplicationBuilder app) =>
        app.Use((context, next) => context.GetEndpoint()?.Metadata.GetMetadata<NeededProof>() is { } needed
            && context.User.GetAdminProof() < needed.Proof
                ? Needed().ExecuteAsync(context)
                : next(context));

    public static RouteGroupBuilder RequireProof(this RouteGroupBuilder group) =>
        group
            .WithMetadata(new NeededProof(AdminProof.Open))
            .WithMetadata(new ProducesResponseTypeMetadata(
                StatusCodes.Status403Forbidden,
                typeof(ApiProblem),
                [MediaTypeNames.Application.ProblemJson]));

    public static RouteHandlerBuilder RequireRecentProof(this RouteHandlerBuilder route) =>
        route.WithMetadata(new NeededProof(AdminProof.Recent));

    public static RouteHandlerBuilder RequireRecentProofWhen<TBody>(
        this RouteHandlerBuilder route,
        Func<TBody, bool> isSensitive) =>
        route.AddEndpointFilter(async (call, next) =>
            call.Arguments.OfType<TBody>().Any(isSensitive)
            && call.HttpContext.User.GetAdminProof() < AdminProof.Recent
                ? Needed()
                : await next(call));

    public static ProblemHttpResult Needed() =>
        ApiProblems.Problem(StatusCodes.Status403Forbidden, ErrorCode.SecondCheckNeeded);

    private sealed record NeededProof(AdminProof Proof);
}
