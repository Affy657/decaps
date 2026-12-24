using Decaps.Domain.Additions;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class DecapsDbContext(DbContextOptions<DecapsDbContext> options) : DbContext(options)
{
    public DbSet<Beer> Beers => Set<Beer>();

    public DbSet<BeerCode> BeerCodes => Set<BeerCode>();

    public DbSet<Addition> Additions => Set<Addition>();

    public DbSet<Member> Members => Set<Member>();

    public DbSet<GoogleReturn> GoogleReturns => Set<GoogleReturn>();

    public DbSet<LoginCode> LoginCodes => Set<LoginCode>();

    public DbSet<SignUp> SignUps => Set<SignUp>();

    public DbSet<Session> Sessions => Set<Session>();

    public DbSet<Follow> Follows => Set<Follow>();

    public DbSet<CollectedBeer> CollectedBeers => Set<CollectedBeer>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder) =>
        configurationBuilder.StoreDomainValues();

    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(DecapsDbContext).Assembly);
}
