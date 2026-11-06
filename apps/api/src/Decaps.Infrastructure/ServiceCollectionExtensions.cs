using Decaps.Application.Beers;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure;

public static class ServiceCollectionExtensions
{
    private const string ConnectionName = "Decaps";

    public static IServiceCollection AddInfrastructure(this IServiceCollection services)
    {
        services.AddOptions<DatabaseOptions>()
            .Configure<IConfiguration>((database, configuration) =>
                database.ConnectionString = configuration.GetConnectionString(ConnectionName));

        return services
            .AddDbContext<DecapsDbContext>((provider, options) => options
                .UseNpgsql(provider.GetRequiredService<IOptions<DatabaseOptions>>().Value.ConnectionString)
                .UseSnakeCaseNamingConvention())
            .AddScoped<IBeerCatalog, EfBeerCatalog>();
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
}
