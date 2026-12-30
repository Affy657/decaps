using Decaps.Application.Notifications;
using Decaps.Infrastructure;
using Decaps.Infrastructure.Persistence;
using Decaps.Seed;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

const string EnvironmentVariable = "DOTNET_ENVIRONMENT";
const string FetchCommand = "fetch";
const string PublishCommand = "publish";

var target = Environment.GetEnvironmentVariable(EnvironmentVariable) == nameof(CatalogTarget.Development)
    ? CatalogTarget.Development
    : CatalogTarget.Production;
var configuration = new ConfigurationBuilder()
    .SetBasePath(AppContext.BaseDirectory)
    .AddJsonFile("appsettings.json")
    .AddJsonFile($"appsettings.{target}.json", optional: true)
    .AddEnvironmentVariables()
    .Build();
var services = new ServiceCollection()
    .AddSingleton<IConfiguration>(configuration)
    .AddSingleton(TimeProvider.System)
    .AddLogging(logging => logging
        .SetMinimumLevel(LogLevel.Warning)
        .AddConsole(console => console.LogToStandardErrorThreshold = LogLevel.Trace))
    .AddInfrastructure()
    .AddPhotos()
    .AddPush()
    .AddSignIn()
    .AddWebPage()
    .RequireEmailHashKeyOnStart()
    .RequirePhotosOnStart()
    .RequireWebPageOnStart()
    .AddScoped<AnnounceApprovals>()
    .AddScoped<BatchPublication>()
    .AddScoped<DeliverNotification>()
    .AddScoped<NotifyMember>()
    .AddScoped<QueueDownload>();

await using var provider = services.BuildServiceProvider();
await using var scope = provider.CreateAsyncScope();

Console.WriteLine(args switch
{
    [FetchCommand, var folder] => await FetchAsync(folder),
    [PublishCommand, var folder] => await PublishAsync(folder),
    [var folder] => await LoadAsync(folder),
    [] => await LoadAsync("catalogue"),
    _ => throw new ArgumentException("Expected <folder>, fetch <folder> or publish <folder>.", nameof(args)),
});

Task<string> FetchAsync(string folder)
{
    provider.GetRequiredService<IStartupValidator>().Validate();
    return scope.ServiceProvider.GetRequiredService<QueueDownload>().ExecuteAsync(folder, CancellationToken.None);
}

Task<string> PublishAsync(string folder)
{
    provider.GetRequiredService<IStartupValidator>().Validate();
    return scope.ServiceProvider.GetRequiredService<BatchPublication>().ExecuteAsync(folder, CancellationToken.None);
}

async Task<string> LoadAsync(string folder)
{
    var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
    if (target == CatalogTarget.Development)
    {
        await context.Database.MigrateAsync();
    }

    var at = provider.GetRequiredService<TimeProvider>().GetUtcNow();
    var catalog = await CatalogSeeder.SyncAsync(context, folder, target, at, CancellationToken.None);
    return $"{catalog.Beers} beers, {catalog.Codes} codes";
}
