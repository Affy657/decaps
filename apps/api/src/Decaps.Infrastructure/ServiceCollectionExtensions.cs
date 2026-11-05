using Decaps.Application.Beers;
using Decaps.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Decaps.Infrastructure;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services) =>
        services
            .AddDbContext<DecapsDbContext>((provider, options) => options
                .UseNpgsql(provider.GetRequiredService<IConfiguration>().GetConnectionString("Decaps"))
                .UseSnakeCaseNamingConvention())
            .AddScoped<IBeerCatalog, EfBeerCatalog>();
}
