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
builder.Services.AddUseCases();
builder.Services.AddSingleton<ApprovalTeller>();
builder.Services.AddHostedService(provider => provider.GetRequiredService<ApprovalTeller>());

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
app.MapApiEndpoints();

await app.RunAsync();
