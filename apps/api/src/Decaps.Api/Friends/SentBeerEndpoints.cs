using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Friends;
using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Friends;

public static class SentBeerEndpoints
{
    private const string RecipientsPath = "/me/collection/{beer}/recipients";

    public static IEndpointRouteBuilder MapSentBeerEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet(RecipientsPath, ReadRecipientsAsync)
            .WithName("ReadRecipients")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status404NotFound);
        routes.MapPost(RecipientsPath, SendAsync)
            .WithName("SendBeer")
            .ProducesChangeProblems()
            .ProducesApiProblem(StatusCodes.Status409Conflict)
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests);
        routes.MapGet("/me/sent-beers", ReadSentBeersAsync)
            .WithName("ReadSentBeers")
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    private static async Task<Results<Ok<RecipientResponse[]>, ProblemHttpResult>> ReadRecipientsAsync(
        Guid beer,
        ClaimsPrincipal user,
        ISentBeerStore sentBeers,
        CancellationToken cancellationToken) =>
        await sentBeers.ReadBeerToSendAsync(user.GetMemberId(), new BeerId(beer), cancellationToken) is { } toSend
            ? TypedResults.Ok(toSend.Recipients.Select(RecipientResponse.From).ToArray())
            : ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected);

    private static async Task<Results<NoContent, ProblemHttpResult>> SendAsync(
        Guid beer,
        SendingBody body,
        ClaimsPrincipal user,
        SendBeer sendBeer,
        CancellationToken cancellationToken)
    {
        if (body.Recipients.Count == 0)
        {
            return ApiAnswers.BadRequest();
        }

        return await sendBeer.ExecuteAsync(
            user.GetMemberId(),
            new BeerId(beer),
            body.Recipients,
            body.Word,
            cancellationToken) switch
        {
            SendResult.Sent => TypedResults.NoContent(),
            SendResult.RecipientUnavailable =>
                ApiProblems.Problem(StatusCodes.Status409Conflict, ErrorCode.RecipientUnavailable),
            SendResult.TooMany =>
                ApiProblems.Problem(StatusCodes.Status429TooManyRequests, ErrorCode.TooManySentBeers),
            _ => ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.Unexpected),
        };
    }

    private static async Task<Ok<SentBeersResponse>> ReadSentBeersAsync(
        ClaimsPrincipal user,
        ReadSentBeers readSentBeers,
        CancellationToken cancellationToken) =>
        TypedResults.Ok(SentBeersResponse.From(await readSentBeers.ExecuteAsync(user.GetMemberId(), cancellationToken)));
}
