using Decaps.Application.Additions;
using Decaps.Application.Assistants;
using Decaps.Application.Beers;
using Decaps.Application.Breweries;
using Decaps.Application.CatalogGaps;
using Decaps.Application.Collections;
using Decaps.Application.CutOuts;
using Decaps.Application.Extras;
using Decaps.Application.Friends;
using Decaps.Application.Maintenance;
using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Application.Reviews;
using Decaps.Application.Series;
using Decaps.Application.Strikes;
using Decaps.Application.Usage;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Npgsql;

namespace Decaps.Infrastructure;

public static class ServiceCollectionExtensions
{
    private const string ConnectionName = "Decaps";
    private const int ConnectionRetries = 2;
    private const int MostConnections = 10;

    private static readonly TimeSpan LongestRetryDelay = TimeSpan.FromSeconds(1);

    public static IServiceCollection AddInfrastructure(this IServiceCollection services)
    {
        services.AddOptions<DatabaseOptions>()
            .Configure<IConfiguration>((database, configuration) =>
                database.ConnectionString = configuration.GetConnectionString(ConnectionName));

        services.AddHealthChecks().AddDbContextCheck<DecapsDbContext>();

        return services
            .AddDbContext<DecapsDbContext>((provider, options) => options
                .UseNpgsql(
                    WithFewConnections(provider.GetRequiredService<IOptions<DatabaseOptions>>().Value.ConnectionString),
                    postgres => postgres.EnableRetryOnFailure(ConnectionRetries, LongestRetryDelay, errorCodesToAdd: null))
                .UseSnakeCaseNamingConvention())
            .AddScoped<IBeerCatalog, EfBeerCatalog>()
            .AddScoped<IBreweries, EfBreweries>()
            .AddScoped<ICatalogEditor, EfCatalogEditor>()
            .AddScoped<ICodeEditor, EfCodeEditor>()
            .AddScoped<ICatalogGaps, EfCatalogGaps>()
            .AddScoped<ICollectionStore, EfCollectionStore>()
            .AddScoped<IExtraStore, EfExtraStore>()
            .AddScoped<IExtraAdditions, EfExtraAdditions>()
            .AddScoped<IExtraReview, EfExtraReview>()
            .AddScoped<IExtraEditor, EfExtraEditor>()
            .AddScoped<IPhotosToCutOut, EfPhotosToCutOut>()
            .AddScoped<IProfilePhotoStore, EfProfilePhotoStore>()
            .AddScoped<IFavoriteStore, EfFavoriteStore>()
            .AddScoped<IAdditionStore, EfAdditionStore>()
            .AddScoped<IFollowStore, EfFollowStore>()
            .AddScoped<IMemberPages, EfMemberPages>()
            .AddScoped<IFriendBeers, EfFriendBeers>()
            .AddScoped<IFriendLeaderboard, EfFriendLeaderboard>()
            .AddScoped<IWorldLeaderboard, EfWorldLeaderboard>()
            .AddScoped<IBlockStore, EfBlockStore>()
            .AddScoped<ICheerStore, EfCheerStore>()
            .AddScoped<IMutedNotificationStore, EfMutedNotificationStore>()
            .AddScoped<IReceivedNotificationStore, EfReceivedNotificationStore>()
            .AddScoped<ISentNotificationStore, EfSentNotificationStore>()
            .AddScoped<ISentBeerStore, EfSentBeerStore>()
            .AddScoped<IWishStore, EfWishStore>()
            .AddScoped<ISeriesStore, EfSeriesStore>()
            .AddScoped<IAdditionReview, EfAdditionReview>()
            .AddScoped<IContributors, EfContributors>()
            .AddScoped<ICorrections, EfCorrections>()
            .AddScoped<ICorrectionReview, EfCorrectionReview>()
            .AddScoped<IReports, EfReports>()
            .AddScoped<IReportReview, EfReports>()
            .AddScoped<IFeedbackStore, EfFeedback>()
            .AddScoped<IFeedbackReview, EfFeedback>()
            .AddScoped<IStrikeStore, EfStrikes>()
            .AddScoped<IAssistantAccesses, EfAssistantAccesses>()
            .AddScoped<IFilledEntries, EfFilledEntries>()
            .AddScoped<ICatalogRepairs, EfCatalogRepairs>()
            .AddScoped<IUsage, EfUsage>()
            .AddScoped<IExpiredData, EfExpiredData>();
    }

    public static IServiceCollection RequireDatabaseOnStart(this IServiceCollection services)
    {
        services.AddOptions<DatabaseOptions>()
            .Validate(
                database => !string.IsNullOrWhiteSpace(database.ConnectionString),
                $"ConnectionStrings:{ConnectionName} is missing.")
            .ValidateOnStart();

        return services;
    }

    public static async Task MigrateDatabaseAsync(this IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<DecapsDbContext>().Database.MigrateAsync();
    }

    private static string WithFewConnections(string? connection) =>
        new NpgsqlConnectionStringBuilder(connection) { MaxPoolSize = MostConnections }.ConnectionString;
}
