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
    private const string TastePath = "/me/collection/{beer}/taste";

    public static IEndpointRouteBuilder MapOpinionEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPut(RatingPath, RateAsync).WithName("RateBeer").ProducesChangeProblems();
        routes.MapDelete(RatingPath, RemoveRatingAsync).WithName("RemoveRating").ProducesChangeProblems();
        routes.MapPut(LikePath, LikeAsync).WithName("LikeBeer").ProducesChangeProblems();
        routes.MapDelete(LikePath, RemoveLikeAsync).WithName("RemoveLike").ProducesChangeProblems();
        routes.MapPut(TastePath, DescribeAsync).WithName("DescribeBeer").ProducesChangeProblems();
        return routes;
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> RateAsync(
        Guid beer,
        RatingBody body,
        ClaimsPrincipal user,
        GiveOpinion giveOpinion,
        CancellationToken cancellationToken) =>
        Rating.TryCreate(body.Rating, out var rating)
            ? ApiAnswers.DoneOrNotFound(await giveOpinion.RateAsync(user.GetMemberId(), new BeerId(beer), rating, cancellationToken))
            : ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);

    private static async Task<Results<NoContent, ProblemHttpResult>> RemoveRatingAsync(
        Guid beer,
        ClaimsPrincipal user,
        GiveOpinion giveOpinion,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(await giveOpinion.RateAsync(user.GetMemberId(), new BeerId(beer), rating: null, cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> DescribeAsync(
        Guid beer,
        TasteBody body,
        ClaimsPrincipal user,
        GiveOpinion giveOpinion,
        CancellationToken cancellationToken) =>
        body.TryRead(out var taste)
            ? ApiAnswers.DoneOrNotFound(await giveOpinion.DescribeAsync(user.GetMemberId(), new BeerId(beer), taste, cancellationToken))
            : ApiProblems.Problem(StatusCodes.Status400BadRequest, ErrorCode.Unexpected);

    private static async Task<Results<NoContent, ProblemHttpResult>> LikeAsync(
        Guid beer,
        ClaimsPrincipal user,
        GiveOpinion giveOpinion,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(await giveOpinion.LikeAsync(user.GetMemberId(), new BeerId(beer), isLiked: true, cancellationToken));

    private static async Task<Results<NoContent, ProblemHttpResult>> RemoveLikeAsync(
        Guid beer,
        ClaimsPrincipal user,
        GiveOpinion giveOpinion,
        CancellationToken cancellationToken) =>
        ApiAnswers.DoneOrNotFound(await giveOpinion.LikeAsync(user.GetMemberId(), new BeerId(beer), isLiked: false, cancellationToken));
}
