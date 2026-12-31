using Decaps.Api.Additions;
using Decaps.Api.Assistants;
using Decaps.Api.Beers;
using Decaps.Api.Breweries;
using Decaps.Api.CatalogGaps;
using Decaps.Api.Collections;
using Decaps.Api.Extras;
using Decaps.Api.Friends;
using Decaps.Api.Health;
using Decaps.Api.Members;
using Decaps.Api.Notifications;
using Decaps.Api.Photos;
using Decaps.Api.Reviews;
using Decaps.Api.Series;
using Decaps.Api.Strikes;
using Decaps.Api.Usage;

namespace Decaps.Api;

internal static class ApiEndpoints
{
    public static void MapApiEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapHealthEndpoints();
        app.MapBeerEndpoints();
        app.MapCatalogAdminEndpoints();
        app.MapCodeAdminEndpoints();
        app.MapBreweryEndpoints();
        app.MapCatalogGapsEndpoints();
        app.MapCollectionEndpoints();
        app.MapExtraEndpoints();
        app.MapExtraAdditionEndpoints();
        app.MapExtraAdminEndpoints();
        app.MapSignInEndpoints();
        app.MapOwnSessionEndpoints();
        app.MapGoogleEndpoints();
        app.MapPasskeySignInEndpoints();
        app.MapPasskeyEndpoints();
        app.MapDeviceEndpoints();
        app.MapNotificationEndpoints();
        app.MapNotificationTrialEndpoints();
        app.MapPhotoEndpoints();
        app.MapProfileEndpoints();
        app.MapProfilePhotoEndpoints();
        app.MapPublicProfileEndpoints();
        app.MapPublicBeerEndpoints();
        app.MapOpinionEndpoints();
        app.MapFavoriteEndpoints();
        app.MapAdditionEndpoints();
        app.MapMemberEndpoints();
        app.MapFriendEndpoints();
        app.MapBlockEndpoints();
        app.MapCheerEndpoints();
        app.MapSentBeerEndpoints();
        app.MapWishEndpoints();
        app.MapSeriesEndpoints();
        app.MapContributorEndpoints();
        app.MapCorrectionEndpoints();
        app.MapRemovalEndpoints();
        app.MapReviewEndpoints();
        app.MapReportEndpoints();
        app.MapFeedbackEndpoints();
        app.MapStrikeEndpoints();
        app.MapUsageEndpoints();
        app.MapSecondCheckEndpoints();
        app.MapAssistantEndpoints();
        app.MapAssistantConnectionEndpoints();
    }
}
