using System.Reflection;
using Decaps.Api;
using Decaps.Api.Additions;
using Decaps.Api.Assistants;
using Decaps.Api.Beers;
using Decaps.Api.Breweries;
using Decaps.Api.CatalogGaps;
using Decaps.Api.Collections;
using Decaps.Api.Errors;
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
using Decaps.Application.Additions;
using Decaps.Application.Assistants;
using Decaps.Application.Beers;
using Decaps.Application.Breweries;
using Decaps.Application.CatalogGaps;
using Decaps.Application.Collections;
using Decaps.Application.Extras;
using Decaps.Application.Friends;
using Decaps.Application.Maintenance;
using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Application.Photos;
using Decaps.Application.Reviews;
using Decaps.Application.Strikes;
using Decaps.Application.Usage;
using Decaps.Infrastructure;

const string ContractGenerator = "GetDocument.Insider";
const string MigrateCommand = "migrate";
const string EraseExpiredCommand = "erase-expired";
const string ForgetAdminKeysCommand = "forget-admin-keys";
const long HeaviestRequest = 1024 * 1024;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.TrackErrors(builder.Configuration);
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = HeaviestRequest);
builder.Services.AddApiProblems();
builder.Services.AddOpenApi(options => options
    .AddSchemaTransformer<EnumSchemas>()
    .AddDocumentTransformer<RequiredDiscriminators>());
builder.Services.Configure<RouteOptions>(options => options.SetParameterPolicy<OutsideTheApi>(OutsideTheApi.Name));
builder.Services.ConfigureHttpJsonOptions(json => ApiJson.Configure(json.SerializerOptions));
builder.Services.AddTelemetry(builder.Configuration);
builder.Services.AddInfrastructure();
builder.Services.AddSignIn();
builder.Services.AddPhotos();
builder.Services.AddPush();
builder.Services.AddWebPage();
builder.Services.RequireSessionByDefault();
builder.Services.AddAssistantTools();
builder.Services.LimitCalls();
builder.Services.AddResponseCompression(options => options.EnableForHttps = true);
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<AddBeer>();
builder.Services.AddScoped<AddBrewery>();
builder.Services.AddScoped<AddUnknownBeer>();
builder.Services.AddScoped<SendBeerPhoto>();
builder.Services.AddScoped<AnnounceApprovals>();
builder.Services.AddScoped<AnnounceTasting>();
builder.Services.AddScoped<ApproveAssistant>();
builder.Services.AddScoped<BreweryLogos>();
builder.Services.AddScoped<CloseOwnSession>();
builder.Services.AddScoped<CloseSession>();
builder.Services.AddScoped<CollectExtra>();
builder.Services.AddScoped<AddUnknownExtra>();
builder.Services.AddScoped<ReadExtraPhoto>();
builder.Services.AddScoped<RejectExtra>();
builder.Services.AddScoped<ReplaceExtraPhoto>();
builder.Services.AddScoped<CompleteEntry>();
builder.Services.AddScoped<CreatePasskey>();
builder.Services.AddScoped<CreateProfile>();
builder.Services.AddScoped<EditProfile>();
builder.Services.AddScoped<EraseExpired>();
builder.Services.AddScoped<FindAssistant>();
builder.Services.AddScoped<FindSignedInMember>();
builder.Services.AddScoped<FollowMember>();
builder.Services.AddScoped<GiveAssistantTokens>();
builder.Services.AddScoped<GiveOpinion>();
builder.Services.AddScoped<LookUpCode>();
builder.Services.AddScoped<NewBeerLimit>();
builder.Services.AddScoped<DeliverNotification>();
builder.Services.AddScoped<NotifyMember>();
builder.Services.AddScoped<NotifyOnceADay>();
builder.Services.AddScoped<OpenGoogleSession>();
builder.Services.AddScoped<OpenPasskeySession>();
builder.Services.AddScoped<OpenSession>();
builder.Services.AddScoped<PrivateBeta>();
builder.Services.AddScoped<RaiseCheer>();
builder.Services.AddScoped<ReadLeaderboard>();
builder.Services.AddScoped<ReadWorldLeaderboard>();
builder.Services.AddScoped<ReadMemberBeers>();
builder.Services.AddScoped<ExamineAdditions>();
builder.Services.AddScoped<ReadAdditionPhoto>();
builder.Services.AddScoped<ReadCatalogPhoto>();
builder.Services.AddScoped<ReadCode>();
builder.Services.AddScoped<ReadCatalogGaps>();
builder.Services.AddScoped<ReadOwnedBeers>();
builder.Services.AddScoped<ReadOwnPhoto>();
builder.Services.AddScoped<ReadSentBeers>();
builder.Services.AddScoped<ReadUsage>();
builder.Services.AddScoped<ReceiveGoogleReturn>();
builder.Services.AddScoped<RecordScan>();
builder.Services.AddScoped<ShowProfilePhoto>();
builder.Services.AddScoped<RemoveCollected>();
builder.Services.AddScoped<SearchBeers>();
builder.Services.AddScoped<SearchCatalogEntries>();
builder.Services.AddScoped<ReadAssistantWork>();
builder.Services.AddScoped<RepairCatalog>();
builder.Services.AddScoped<ReplaceCatalogPhoto>();
builder.Services.AddScoped<SecondCheck>();
builder.Services.AddScoped<SendBeer>();
builder.Services.AddScoped<SendFeedback>();
builder.Services.AddScoped<GiveStrike>();
builder.Services.AddScoped<RejectAddition>();
builder.Services.AddScoped<RejectChange>();
builder.Services.AddScoped<DecideReport>();
builder.Services.AddScoped<ReadReportedPhoto>();
builder.Services.AddScoped<SendLoginCode>();
builder.Services.AddScoped<StartGoogleSignIn>();
builder.Services.AddScoped<StartPasskeySignIn>();
builder.Services.AddScoped<AlertAboutNewDevice>();
builder.Services.AddScoped<TryNotification>();
builder.Services.AddScoped<UndoFact>();
builder.Services.AddScoped<WelcomeMember>();
builder.Services.AddScoped<WelcomePerson>();

if (Assembly.GetEntryAssembly()?.GetName().Name != ContractGenerator)
{
    builder.Services.RequireDatabaseOnStart();
    builder.Services.RequireSignInOnStart();
    builder.Services.RequirePhotosOnStart();
    builder.Services.RequireWebPageOnStart();
}

var app = builder.Build();

if (args is [MigrateCommand])
{
    await app.Services.MigrateDatabaseAsync();
    return;
}

if (args is [EraseExpiredCommand])
{
    await using var scope = app.Services.CreateAsyncScope();
    await scope.ServiceProvider.GetRequiredService<EraseExpired>().ExecuteAsync(CancellationToken.None);
    return;
}

if (args is [ForgetAdminKeysCommand])
{
    await using var scope = app.Services.CreateAsyncScope();
    await scope.ServiceProvider.GetRequiredService<IAdminKeyStore>().ForgetAllAsync(CancellationToken.None);
    return;
}

app.UsePathBase(ApiAddress.Base);
app.UseResponseCompression();
app.UseNoCacheByDefault();
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.UseAdminProofs();
app.MapOpenApi().AllowAnonymous();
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

await app.RunAsync();
