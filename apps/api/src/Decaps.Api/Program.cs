using System.Reflection;
using Decaps.Api;
using Decaps.Api.Beers;
using Decaps.Api.Collections;
using Decaps.Api.Errors;
using Decaps.Api.Friends;
using Decaps.Api.Health;
using Decaps.Api.Members;
using Decaps.Application.Beers;
using Decaps.Application.Collections;
using Decaps.Application.Friends;
using Decaps.Application.Maintenance;
using Decaps.Application.Members;
using Decaps.Infrastructure;

const string ContractGenerator = "GetDocument.Insider";
const string MigrateCommand = "migrate";
const string EraseExpiredCommand = "erase-expired";

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.TrackErrors(builder.Configuration);
builder.Services.AddApiProblems();
builder.Services.AddOpenApi(options => options
    .AddSchemaTransformer<EnumSchemas>()
    .AddDocumentTransformer<RequiredDiscriminators>());
builder.Services.ConfigureHttpJsonOptions(json => ApiJson.Configure(json.SerializerOptions));
builder.Services.AddTelemetry(builder.Configuration);
builder.Services.AddInfrastructure();
builder.Services.AddSignIn();
builder.Services.RequireSessionByDefault();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddScoped<CloseSession>();
builder.Services.AddScoped<CreateProfile>();
builder.Services.AddScoped<EraseExpired>();
builder.Services.AddScoped<FindBeerByCode>();
builder.Services.AddScoped<FindSignedInMember>();
builder.Services.AddScoped<FollowMember>();
builder.Services.AddScoped<GiveOpinion>();
builder.Services.AddScoped<OpenGoogleSession>();
builder.Services.AddScoped<OpenSession>();
builder.Services.AddScoped<ReadLeaderboard>();
builder.Services.AddScoped<ReadOwnedBeers>();
builder.Services.AddScoped<RecordScan>();
builder.Services.AddScoped<RemoveCollected>();
builder.Services.AddScoped<ReceiveGoogleReturn>();
builder.Services.AddScoped<SendLoginCode>();
builder.Services.AddScoped<StartGoogleSignIn>();
builder.Services.AddScoped<WelcomePerson>();

if (Assembly.GetEntryAssembly()?.GetName().Name != ContractGenerator)
{
    builder.Services.RequireDatabaseOnStart();
    builder.Services.RequireSignInOnStart();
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

app.UsePathBase("/api");
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseAuthentication();
app.UseAuthorization();
app.MapOpenApi().AllowAnonymous();
app.MapHealthEndpoints();
app.MapBeerEndpoints();
app.MapCatalogAdminEndpoints();
app.MapCollectionEndpoints();
app.MapSignInEndpoints();
app.MapGoogleEndpoints();
app.MapProfileEndpoints();
app.MapOpinionEndpoints();
app.MapMemberEndpoints();
app.MapFriendEndpoints();
app.MapRemovalEndpoints();

await app.RunAsync();
