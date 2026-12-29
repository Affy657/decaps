using System.Net.Mime;
using System.Security.Claims;
using Decaps.Api.Collections;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Api.Photos;
using Decaps.Application.Collections;
using Decaps.Application.Extras;
using Decaps.Domain.Beers;
using Decaps.Domain.Extras;
using Decaps.Domain.Photos;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace Decaps.Api.Extras;

public static class ExtraAdditionEndpoints
{
    public static IEndpointRouteBuilder MapExtraAdditionEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/me/extras", AddAsync)
            .WithName("AddUnknownExtra")
            .Accepts<ExtraForm>(MediaTypeNames.Multipart.FormData)
            .WithMetadata(new RequestSizeLimitAttribute(SentPhotos.MaximumWeight))
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status403Forbidden)
            .ProducesApiProblem(StatusCodes.Status409Conflict)
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests);
        routes.MapGet("/me/extras/{extra}/photo", ReadPhotoAsync)
            .WithName("ReadOwnExtraPhoto")
            .ProducesPhoto()
            .ProducesApiProblem(StatusCodes.Status401Unauthorized);
        return routes;
    }

    internal static string PhotoOf(ExtraId extra, PhotoName photo) =>
        $"{ApiAddress.Base}/me/extras/{extra.Value}/photo?version={photo.Value}";

    private static async Task<Results<Ok<ScanResponse>, ProblemHttpResult>> AddAsync(
        ExtraForm form,
        ClaimsPrincipal user,
        AddUnknownExtra addUnknownExtra,
        CancellationToken cancellationToken)
    {
        if (!Gtin.TryCreate(form.Gtin, out var code))
        {
            return Refuse(StatusCodes.Status400BadRequest, ErrorCode.InvalidGtin);
        }

        if (!BeerName.TryCreate(form.Name, out var name))
        {
            return Refuse(StatusCodes.Status400BadRequest, ErrorCode.InvalidBeerName);
        }

        if (await form.Photo.ReadPhotoAsync(cancellationToken) is not { } photo)
        {
            return Refuse(StatusCodes.Status400BadRequest, ErrorCode.InvalidPhoto);
        }

        var sent = new UnknownExtra(user.GetMemberId(), code, new ExtraLabel(name, form.Format), photo);
        return await addUnknownExtra.ExecuteAsync(sent, cancellationToken) switch
        {
            ExtraAdditionResult.Added added => TypedResults.Ok(ScanResponse.From(new ScanResult.NotABeer(added.Extra))),
            ExtraAdditionResult.Blocked => Refuse(StatusCodes.Status403Forbidden, ErrorCode.AdditionsBlocked),
            ExtraAdditionResult.CodeOfABeer => Refuse(StatusCodes.Status409Conflict, ErrorCode.CodeTaken),
            _ => Refuse(StatusCodes.Status429TooManyRequests, ErrorCode.TooManyAdditions),
        };
    }

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadPhotoAsync(
        Guid extra,
        string? version,
        ClaimsPrincipal user,
        ReadExtraPhoto readExtraPhoto,
        HttpContext context,
        CancellationToken cancellationToken) =>
        context.ShowOwn(
            await readExtraPhoto.OfMemberAsync(user.GetMemberId(), new ExtraId(extra), cancellationToken),
            version);

    private static ProblemHttpResult Refuse(int status, ErrorCode code) => ApiProblems.Problem(status, code);
}
