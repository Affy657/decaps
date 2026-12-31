using System.Net.Mime;
using System.Security.Claims;
using Decaps.Api.Collections;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Decaps.Api.Photos;
using Decaps.Application.Additions;
using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Photos;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace Decaps.Api.Additions;

public static class AdditionEndpoints
{
    public static IEndpointRouteBuilder MapAdditionEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapPost("/codes", AddAsync)
            .WithName("AddUnknownBeer")
            .Accepts<AdditionForm>(MediaTypeNames.Multipart.FormData)
            .WithMetadata(new RequestSizeLimitAttribute(SentPhotos.MaximumWeightOfBothSides))
            .ProducesApiProblem(StatusCodes.Status400BadRequest)
            .ProducesApiProblem(StatusCodes.Status401Unauthorized)
            .ProducesApiProblem(StatusCodes.Status403Forbidden)
            .ProducesApiProblem(StatusCodes.Status404NotFound)
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests);
        routes.MapGet("/me/collection/{beer}/formats/{format}/photo", ReadPhotoAsync)
            .WithName("ReadOwnPhoto")
            .ProducesPhoto().ProducesApiProblem(StatusCodes.Status401Unauthorized);
        routes.MapPut("/me/collection/{beer}/formats/{format}/photo", SendPhotoAsync)
            .WithName("SendBeerPhoto")
            .Accepts<PhotoForm>(MediaTypeNames.Multipart.FormData)
            .WithMetadata(new RequestSizeLimitAttribute(SentPhotos.MaximumWeight))
            .ProducesChangeProblems()
            .ProducesApiProblem(StatusCodes.Status403Forbidden)
            .ProducesApiProblem(StatusCodes.Status429TooManyRequests);
        return routes;
    }

    internal static string AddressOf(BeerId beer, BeerPhoto photo) =>
        $"{ApiAddress.Base}/me/collection/{beer.Value}/formats/{EnumNames.Of(photo.Format)}/photo?version={photo.Name.Value}";

    private static async Task<Results<Ok<ScanResponse>, ProblemHttpResult>> AddAsync(
        AdditionForm form,
        ClaimsPrincipal user,
        AddUnknownBeer addUnknownBeer,
        CancellationToken cancellationToken)
    {
        if (!Gtin.TryCreate(form.Gtin, out var code))
        {
            return Refuse(ErrorCode.InvalidGtin);
        }

        if (form.ScanId == Guid.Empty)
        {
            return Refuse(ErrorCode.Unexpected);
        }

        if (BeerLabel.TryCreate(form.Variant, form.AlcoholByVolume, form.Origin) is not { } label)
        {
            return Refuse(ErrorCode.Unexpected);
        }

        if (ChoiceOf(form, label) is not { } beer)
        {
            return Refuse(ErrorCode.InvalidBeerName);
        }

        if (await ReadPhotosAsync(form, cancellationToken) is not var (photo, backPhoto))
        {
            return Refuse(ErrorCode.InvalidPhoto);
        }

        var request = new AdditionRequest(user.GetMemberId(), new ScanId(form.ScanId), code, form.Format, beer, photo, backPhoto);
        return await addUnknownBeer.ExecuteAsync(request, cancellationToken) switch
        {
            AdditionResult.Scanned scanned => TypedResults.Ok(ScanResponse.From(scanned.Scan)),
            AdditionResult.Blocked => ApiProblems.Problem(StatusCodes.Status403Forbidden, ErrorCode.AdditionsBlocked),
            AdditionResult.UnknownBeer => ApiProblems.Problem(StatusCodes.Status404NotFound, ErrorCode.UnknownBeer),
            _ => ApiProblems.Problem(StatusCodes.Status429TooManyRequests, ErrorCode.TooManyAdditions),
        };
    }

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadPhotoAsync(
        Guid beer,
        string format,
        string? version,
        ClaimsPrincipal user,
        ReadOwnPhoto readOwnPhoto,
        HttpContext context,
        CancellationToken cancellationToken)
    {
        var own = EnumNames.TryRead<BeerFormat>(format, out var photographed)
            ? await readOwnPhoto.ExecuteAsync(user.GetMemberId(), new BeerId(beer), photographed, cancellationToken)
            : null;
        return context.ShowOwn(own, version);
    }

    private static async Task<Results<NoContent, ProblemHttpResult>> SendPhotoAsync(
        Guid beer,
        string format,
        PhotoForm form,
        ClaimsPrincipal user,
        SendBeerPhoto sendBeerPhoto,
        CancellationToken cancellationToken)
    {
        if (!EnumNames.TryRead<BeerFormat>(format, out var photographed))
        {
            return ApiAnswers.DoneOrNotFound(false);
        }

        if (await form.Photo.ReadPhotoAsync(cancellationToken) is not { } photo)
        {
            return Refuse(ErrorCode.InvalidPhoto);
        }

        return await sendBeerPhoto.ExecuteAsync(
            user.GetMemberId(),
            new BeerId(beer),
            photographed,
            photo,
            cancellationToken) switch
        {
            PhotoResult.Blocked => ApiProblems.Problem(StatusCodes.Status403Forbidden, ErrorCode.AdditionsBlocked),
            PhotoResult.TooMany => ApiProblems.Problem(StatusCodes.Status429TooManyRequests, ErrorCode.TooManyAdditions),
            var sent => ApiAnswers.DoneOrNotFound(sent == PhotoResult.Sent),
        };
    }

    private static async Task<(Photo Photo, Photo? BackPhoto)?> ReadPhotosAsync(
        AdditionForm form,
        CancellationToken cancellationToken)
    {
        var photo = await form.Photo.ReadPhotoAsync(cancellationToken);
        var backPhoto = form.BackPhoto is null ? null : await form.BackPhoto.ReadPhotoAsync(cancellationToken);
        return photo is null || (form.BackPhoto is not null && backPhoto is null) ? null : (photo, backPhoto);
    }

    private static ProblemHttpResult Refuse(ErrorCode code) => ApiProblems.Problem(StatusCodes.Status400BadRequest, code);

    private static BeerChoice? ChoiceOf(AdditionForm form, BeerLabel label)
    {
        if (form.BeerId is { } known)
        {
            return new BeerChoice.Known(new BeerId(known));
        }

        return BeerName.TryCreate(form.Name, out var name) ? new BeerChoice.Named(name, label) : null;
    }
}
