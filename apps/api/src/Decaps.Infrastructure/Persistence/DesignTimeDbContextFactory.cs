using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Decaps.Infrastructure.Persistence;

public sealed class DesignTimeDbContextFactory : IDesignTimeDbContextFactory<DecapsDbContext>
{
    private const string LocalConnection = "Host=localhost;Port=5433;Database=decaps;Username=decaps;Password=decaps";

    public DecapsDbContext CreateDbContext(string[] args) =>
        new(new DbContextOptionsBuilder<DecapsDbContext>()
            .UseNpgsql(LocalConnection)
            .UseSnakeCaseNamingConvention()
            .Options);
}
