using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Collections;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Decaps.Domain.Reviews;
using Decaps.Domain.Series;
using Decaps.Domain.Usage;
using Decaps.Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class DecapsDbContext(DbContextOptions<DecapsDbContext> options) : DbContext(options)
{
    public DbSet<Beer> Beers => Set<Beer>();

    public DbSet<BeerInfo> BeerInfos => Set<BeerInfo>();

    public DbSet<Brewery> Breweries => Set<Brewery>();

    public DbSet<ChangeRequest> ChangeRequests => Set<ChangeRequest>();

    public DbSet<CodeClaim> CodeClaims => Set<CodeClaim>();

    public DbSet<Report> Reports => Set<Report>();

    public DbSet<Feedback> Feedback => Set<Feedback>();

    public DbSet<BeerCode> BeerCodes => Set<BeerCode>();

    public DbSet<Addition> Additions => Set<Addition>();

    public DbSet<Member> Members => Set<Member>();

    public DbSet<GoogleReturn> GoogleReturns => Set<GoogleReturn>();

    public DbSet<LoginCode> LoginCodes => Set<LoginCode>();

    public DbSet<SignUp> SignUps => Set<SignUp>();

    public DbSet<Session> Sessions => Set<Session>();

    public DbSet<AdminKey> AdminKeys => Set<AdminKey>();

    public DbSet<AssistantAccess> AssistantAccesses => Set<AssistantAccess>();

    public DbSet<CatalogFact> CatalogFacts => Set<CatalogFact>();

    public DbSet<CatalogRepair> CatalogRepairs => Set<CatalogRepair>();

    public DbSet<Passkey> Passkeys => Set<Passkey>();

    public DbSet<SignInAlert> SignInAlerts => Set<SignInAlert>();

    public DbSet<Device> Devices => Set<Device>();

    public DbSet<SentNotification> SentNotifications => Set<SentNotification>();

    public DbSet<MutedNotifications> MutedNotifications => Set<MutedNotifications>();

    public DbSet<ReceivedNotification> ReceivedNotifications => Set<ReceivedNotification>();

    public DbSet<ProfilePhoto> ProfilePhotos => Set<ProfilePhoto>();

    public DbSet<Strike> Strikes => Set<Strike>();

    public DbSet<Exclusion> Exclusions => Set<Exclusion>();

    public DbSet<Follow> Follows => Set<Follow>();

    public DbSet<Block> Blocks => Set<Block>();

    public DbSet<Cheer> Cheers => Set<Cheer>();

    public DbSet<CollectedBeer> CollectedBeers => Set<CollectedBeer>();

    public DbSet<Extra> Extras => Set<Extra>();

    public DbSet<ExtraCode> ExtraCodes => Set<ExtraCode>();

    public DbSet<ExtraAddition> ExtraAdditions => Set<ExtraAddition>();

    public DbSet<CollectedExtra> CollectedExtras => Set<CollectedExtra>();

    public DbSet<SentBeer> SentBeers => Set<SentBeer>();

    public DbSet<Wish> Wishes => Set<Wish>();

    public DbSet<BeerSeries> Series => Set<BeerSeries>();

    public DbSet<WeekTotals> WeekTotals => Set<WeekTotals>();

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder) =>
        configurationBuilder.StoreDomainValues();

    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(DecapsDbContext).Assembly);
}
