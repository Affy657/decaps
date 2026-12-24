using Decaps.Application.Photos;
using Decaps.Domain.Photos;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Photos;

public static class PhotoEndpoints
{
    public static IEndpointRouteBuilder MapPhotoEndpoints(this IEndpointRouteBuilder routes)
    {
        routes.MapGet("/photos/{photo}/{size}", ReadAsync)
            .WithName("ReadCatalogPhoto")
            .AllowAnonymous()
            .ProducesPhoto();
        return routes;
    }

    private static async Task<Results<FileContentHttpResult, ProblemHttpResult>> ReadAsync(
        string photo,
        string size,
        ReadCatalogPhoto readCatalogPhoto,
        HttpContext context,
        CancellationToken cancellationToken) =>
        context.ShowToEveryone(EnumNames.TryRead<PhotoSize>(size, out var wanted)
            ? await readCatalogPhoto.ExecuteAsync(photo, wanted, cancellationToken)
            : null);
}
