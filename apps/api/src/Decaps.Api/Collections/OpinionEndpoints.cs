using System.Security.Claims;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Application.Collections;
using Decaps.Domain.Beers;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Collections;

public static class OpinionEndpoints
{
    private const string RatingPath = "/me/collection/{beer}/rating";
    private const string LikePath = "/me/collection/{beer}/like";

    public static IEndpointRouteBuilder MapOpinionEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPut(RatingPath, RateAsync).WithName("RateBeer").ProducesChangeProblems();
        routes.MapDelete(RatingPath, RemoveRatingAsync).WithName("RemoveRating").ProducesChangeProblems();
        routes.MapPut(LikePath, LikeAsync).WithName("LikeBeer").ProducesChangeProblems();
        routes.MapDelete(LikePath, RemoveLikeAsync).WithName("RemoveLike").ProducesChangeProblems();
        return routes;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> RateAsync(
        Guid beer,
        RatingBody body,
        ClaimsPrincipal user,
        GiveOpinion giveOpinion,
        CancellationToken cancellationToken) =>
        Rating.TryCreate(body.Rating, out var rating)
            ? CollectionAnswers.DoneOrNotFound(await giveOpinion.RateAsync(user.GetMemberId(), new BeerId(beer), rating, cancellationToken))
            : ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);

    private static async Task<Results<NoContent, ProblemHttpResult>> RemoveRatingAsync(
        Guid beer,
        ClaimsPrincipal user,
        GiveOpinion giveOpinion,
        CancellationToken cancellationToken) =>
        CollectionAnswers.DoneOrNotFound(await giveOpinion.RateAsync(user.GetMemberId(), new BeerId(beer), rating: null, cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> LikeAsync(
        Guid beer,
        ClaimsPrincipal user,
        GiveOpinion giveOpinion,
        CancellationToken cancellationToken) =>
        CollectionAnswers.DoneOrNotFound(await giveOpinion.LikeAsync(user.GetMemberId(), new BeerId(beer), isLiked: true, cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> RemoveLikeAsync(
        Guid beer,
        ClaimsPrincipal user,
        GiveOpinion giveOpinion,
        CancellationToken cancellationToken) =>
        CollectionAnswers.DoneOrNotFound(await giveOpinion.LikeAsync(user.GetMemberId(), new BeerId(beer), isLiked: false, cancellationToken));
}
