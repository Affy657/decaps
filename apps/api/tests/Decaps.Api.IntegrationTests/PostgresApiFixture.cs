using System.Net.Http.Json;
using Decaps.Api.Members;
using Decaps.Application.Assistants;
using Decaps.Application.Beers;
using Decaps.Application.CutOuts;
using Decaps.Application.Friends;
using Decaps.Application.Members;
using Decaps.Application.Notifications;
using Decaps.Application.Photos;
using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Collections;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Infrastructure.Members;
using Decaps.Infrastructure.Notifications;
using Decaps.Infrastructure.Persistence;
using Decaps.Tests;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace Decaps.Api.IntegrationTests;

public sealed class PostgresApiFixture(PostgresServer server) : IAsyncLifetime
{
    public const string KnownCode = "02000000000015";
    public const string CanCode = "02000000000022";
    public const string PackCode = "02000000000169";
    public const string LonePackCode = "02000000000176";
    public const string GullCode = "02000000000930";
    public const string KnownMember = "Zoé";
    public const string Invitation = "development-invitation";
    public const string AdminEmail = "admin@example.com";

    public static readonly AuthenticatorSecret AdminApp = AuthenticatorSecret.Generate();

    public static readonly BeerId Blonde = new(new Guid("019b4f00-0000-7000-8000-000000000001"));

    public static readonly ExtraId Gull = new(new Guid("019b4f00-0000-7000-8000-000000000002"));

    private WebApplicationFactory<Program>? _factory;
    private int _memberCount;

    private WebApplicationFactory<Program> Factory =>
        _factory ?? throw new InvalidOperationException("The fixture is not started.");

    public SentCodes Codes { get; } = new();

    public SentAlerts Alerts { get; } = new();

    public FakeGoogle Google { get; } = new();

    public FakePushService Push { get; } = new();

    public AheadTime ApprovalTime { get; } = new();

    public WrittenLogs Logs { get; } = new();

    internal InMemoryPhotoStore Photos { get; } = new();

    internal RecordedCutOuts CutOuts { get; } = new();

    public string ConnectionString
    {
        get => field ?? throw new InvalidOperationException("The fixture is not started.");
        private set;
    }

    public HttpClient CreateClient() =>
        Factory.CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

    public WebApplicationFactory<Program> StartOnTheNetwork()
    {
        var factory = Factory.WithWebHostBuilder(_ => { });
        factory.UseKestrel(0);
        factory.StartServer();
        return factory;
    }

    public HttpClient CreateClientWithSession(string token)
    {
        var client = CreateClient();
        client.DefaultRequestHeaders.Add("Cookie", $"{SessionCookie.Name}={token}");
        return client;
    }

    public async Task<HttpClient> CreateMemberClientAsync(
        TimeSpan? sessionLength = null,
        BeerId? collected = null,
        BeerId? photographed = null,
        ExtraId? extra = null,
        string? name = null,
        MemberLanguage language = MemberLanguage.French,
        StrikeId? struck = null,
        bool isSuspended = false)
    {
        var now = TimeProvider.System.GetUtcNow();
        var member = JoinMember(now, name, language);
        var token = SessionToken.Generate();

        using var scope = CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        context.Members.Add(member);
        context.Sessions.Add(OpenSession(member, token, now, sessionLength ?? TimeSpan.FromHours(1)));
        if (collected is { } beer)
        {
            Gtin.TryCreate(CanCode, out var code);
            var scan = new BeerScan(new ScanId(Guid.CreateVersion7()), code, BeerFormat.Can50, now);
            context.CollectedBeers.Add(CollectedBeer.Uncap(member.Id, beer, scan));
        }

        if (extra is { } kept)
        {
            context.CollectedExtras.Add(CollectedExtra.Add(member.Id, kept, default, now));
            context.ExtraAdditions.Add(SendExtra(member, kept, now));
        }

        if (photographed is { } subject)
        {
            Gtin.TryCreate(CanCode, out var code);
            var submission = new Submission(member.Id, code, BeerFormat.Can50, Photos.Add(SamplePhotos.Jpeg(1200, 1600)), now);
            context.Additions.Add(Addition.OfNewCode(submission, subject));
        }

        if (struck is { } strike)
        {
            var received = Strike.Give(strike, member.Id, new Offence(StrikeReason.FakeBeer, IsSerious: isSuspended), now);
            member.Answer(new Standing([received]));
            context.Strikes.Add(received);
        }

        await context.SaveChangesAsync(TestContext.Current.CancellationToken);
        return CreateClientWithSession(token.Value);
    }

    public static string AdminAppCode => AdminApp.CodeAt(TimeProvider.System.GetUtcNow()).Value;

    public async Task<HttpClient> CreateAdminClientAsync(TimeSpan? provenSince = null, bool isProven = true)
    {
        var now = TimeProvider.System.GetUtcNow();
        var token = SessionToken.Generate();
        Username.TryCreate("Admin", out var username);
        EmailAddress.TryCreate(AdminEmail, out var email);
        using var scope = CreateScope();
        var hash = scope.ServiceProvider.GetRequiredService<IIdentityHasher>().Hash(email);
        var admin = Member.Join(username, hash, BadgeColor.Amber, MemberLanguage.French, now);
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await context.Members
            .Where(member => member.EmailHash == hash)
            .ExecuteDeleteAsync(TestContext.Current.CancellationToken);
        await context.AdminKeys.ExecuteDeleteAsync(TestContext.Current.CancellationToken);
        var session = OpenSession(admin, token, now, TimeSpan.FromHours(1));
        if (isProven)
        {
            session.ProveAdmin(now - (provenSince ?? TimeSpan.Zero));
        }

        context.AddRange(admin, session, SetUpKey(hash, scope.ServiceProvider.GetRequiredService<IAdminKeySeal>()));
        await context.SaveChangesAsync(TestContext.Current.CancellationToken);
        return CreateClientWithSession(token.Value);
    }

    public async Task<string> OpenAssistantAsync()
    {
        using var admin = await CreateAdminClientAsync();
        var owner = await InDatabaseAsync(context => context.AdminKeys
            .Join(context.Members, key => key.EmailHash, member => member.EmailHash, (_, member) => member.Id)
            .SingleAsync(TestContext.Current.CancellationToken));
        CodeChallenge.TryCreate(SampleAssistant.Challenge, out var challenge);
        var (code, now) = (AssistantSecret.Generate(), TimeProvider.System.GetUtcNow());
        var tokens = AssistantTokens.Generate(code.Hash());
        var access = AssistantAccess.Approve(owner, SampleAssistant.Client, challenge, code, now);
        access.Exchange(code, SampleAssistant.Verifier, SampleAssistant.Client, tokens, now);
        await SaveAsync(access);
        return tokens.Access.Value;
    }

    public async Task<string> ApproveAssistantAsync()
    {
        CodeChallenge.TryCreate(SampleAssistant.Challenge, out var challenge);
        var code = AssistantSecret.Generate();
        await SaveAsync(AssistantAccess.Approve(
            await JoinAsync(),
            SampleAssistant.Client,
            challenge,
            code,
            TimeProvider.System.GetUtcNow()));
        return code.Value;
    }

    public async Task<FactId> FillAsync(BeerId beer)
    {
        using var scope = CreateScope();
        return await scope.ServiceProvider.GetRequiredService<IFilledEntries>().ChangeAsync(
            new EntryId.OfBeer(beer),
            entry =>
            {
                entry.Fill(
                    CatalogField.Style,
                    nameof(BeerStyle.Stout),
                    "https://brasserie.example/postiche",
                    TimeProvider.System.GetUtcNow());
                return entry.Facts[^1].Id;
            },
            TestContext.Current.CancellationToken);
    }

    public async Task ForgetAdminKeysAsync()
    {
        using var scope = CreateScope();
        await scope.ServiceProvider.GetRequiredService<IAdminKeyStore>().ForgetAllAsync(TestContext.Current.CancellationToken);
    }

    public Task CollectAsync(
        string member,
        IEnumerable<BeerId> beers,
        BeerFormat format = BeerFormat.Can50) => InDatabaseAsync(async context =>
    {
        Username.TryCreate(member, out var username);
        Gtin.TryCreate(CanCode, out var code);
        var now = TimeProvider.System.GetUtcNow();
        var owner = await context.Members.SingleAsync(
            candidate => candidate.Username == username,
            TestContext.Current.CancellationToken);
        context.AddRange(beers.Select(beer => CollectedBeer.Uncap(
            owner.Id,
            beer,
            new BeerScan(new ScanId(Guid.CreateVersion7()), code, format, now))));
        return await context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });

    public Task FollowAsync(string follower, string followed) => InDatabaseAsync(async context =>
    {
        Username.TryCreate(follower, out var follows);
        Username.TryCreate(followed, out var target);
        var members = await context.Members
            .Where(member => member.Username == follows || member.Username == target)
            .ToDictionaryAsync(member => member.Username, member => member.Id, TestContext.Current.CancellationToken);
        Follow.TryStart(members[follows], members[target], TimeProvider.System.GetUtcNow(), out var follow);
        context.Add(follow!);
        return await context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });

    public async Task<Guid> AddProfilePhotoAsync()
    {
        var photo = Photos.Add(SamplePhotos.Jpeg(480, 480));
        var member = JoinMember(TimeProvider.System.GetUtcNow());
        member.Show(ProfilePhoto.Announce(photo, TimeProvider.System.GetUtcNow()));
        await SaveAsync(member);
        return Guid.ParseExact(photo.Value, "N");
    }

    public async Task<BeerId> AddBeerAsync(string brand = "Postiche")
    {
        var beer = new Beer
        {
            Id = new BeerId(Guid.CreateVersion7()),
            Name = "Postiche Lune",
            Brand = brand,
            Variant = "Lune",
            Color = BeerColor.Brown,
        };
        await InDatabaseAsync(context =>
        {
            context.Beers.Add(beer);
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        return beer.Id;
    }

    public async Task<Addition> AddNewBeerToCheckAsync(BeerId beer, Gtin? code = null, byte[]? backPhoto = null)
    {
        BeerName.TryCreate("Postiche Lune", out var name);
        var submission = new Submission(
            await JoinAsync(),
            code ?? SampleCodes.Next(),
            BeerFormat.Can50,
            Photos.Add(SamplePhotos.Jpeg(1200, 1600)),
            TimeProvider.System.GetUtcNow(),
            backPhoto is null ? null : Photos.Add(backPhoto));
        var addition = Addition.OfNewBeer(submission, beer, name);
        await InDatabaseAsync(context =>
        {
            context.Add(addition);
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        return addition;
    }

    public Task<Beer?> FindBeerAsync(BeerId id) => InDatabaseAsync(context =>
        context.Beers.SingleOrDefaultAsync(beer => beer.Id == id, TestContext.Current.CancellationToken));

    public Task<BeerCode?> FindCodeAsync(Gtin gtin) => InDatabaseAsync(context =>
        context.BeerCodes.SingleOrDefaultAsync(code => code.Gtin == gtin, TestContext.Current.CancellationToken));

    public async Task<Gtin> AddCodeAsync(BeerId beer)
    {
        var code = BeerCode.Of(SampleCodes.Next(), beer, format: null, volumeCentiliters: null);
        await InDatabaseAsync(context =>
        {
            context.Add(code);
            return context.SaveChangesAsync(TestContext.Current.CancellationToken);
        });
        return code.Gtin;
    }

    public async Task<PhotoName> PhotographAsync(BeerId beer, BeerFormat format = BeerFormat.Can50)
    {
        Photo.TryCreate(SamplePhotos.ExtendedWebp(120, 320), out var small);
        Photo.TryCreate(SamplePhotos.ExtendedWebp(360, 960), out var large);
        CatalogPhoto.TryCreate(small!, large!, out var photo);
        var name = await Photos.PublishAsync(photo!, TestContext.Current.CancellationToken);
        using var scope = CreateScope();
        await scope.ServiceProvider.GetRequiredService<ICatalogEditor>()
            .PhotographAsync(beer, format, name, TestContext.Current.CancellationToken);
        return name;
    }

    public async Task<AdditionId> AddAdditionAsync(BeerId beer)
    {
        var now = TimeProvider.System.GetUtcNow();
        var member = JoinMember(now);
        var submission = new Submission(
            member.Id,
            SampleCodes.Next(),
            BeerFormat.Can50,
            Photos.Add(SamplePhotos.Jpeg(1200, 1600)),
            now,
            Photos.Add(SamplePhotos.Jpeg(900, 1600)));
        var addition = Addition.OfNewCode(submission, beer);
        await SaveAsync(member, addition);
        return addition.Id;
    }

    public async Task<ExtraAdditionId> AddExtraAsync()
    {
        var now = TimeProvider.System.GetUtcNow();
        var member = JoinMember(now);
        BeerName.TryCreate("Turbo Mouette Citron", out var name);
        var extra = Extra.Describe(new ExtraId(Guid.CreateVersion7()), name, BeerFormat.SlimCan25);
        var addition = SendExtra(member, extra.Id, now);
        await SaveAsync(member, extra, addition);
        return addition.Id;
    }

    public async Task<CodeClaimId> AddClaimAsync(BeerId right)
    {
        var now = TimeProvider.System.GetUtcNow();
        var member = JoinMember(now);
        var code = BeerCode.Of(SampleCodes.Next(), Blonde, BeerFormat.Can50, 50);
        var claim = CodeClaim.Open(member.Id, code.Gtin, new RightBeer.Known(right), now);
        await SaveAsync(member, code, claim);
        return claim.Id;
    }

    public async Task<ChangeRequestId> AddChangeRequestAsync(BeerId beer)
    {
        var now = TimeProvider.System.GetUtcNow();
        var member = JoinMember(now);
        var amber = BeerCorrections.TryCreate([BeerCorrection.TryCreate(BeerField.Color, "amber")])!;
        var request = ChangeRequest.Open(member.Id, beer, amber, now);
        await SaveAsync(member, request);
        return request.Id;
    }

    public async Task<ReportId> AddReportAsync()
    {
        var now = TimeProvider.System.GetUtcNow();
        var reporter = JoinMember(now);
        var reported = JoinMember(now);
        reported.Show(ProfilePhoto.Announce(Photos.Add(SamplePhotos.Jpeg(480, 480)), now));
        var report = Report.Open(reporter.Id, reported, ReportSubject.Photo, now)!;
        await SaveAsync(reporter, reported, report);
        return report.Id;
    }

    public async Task<FeedbackId> AddFeedbackAsync()
    {
        var now = TimeProvider.System.GetUtcNow();
        var member = JoinMember(now);
        FeedbackText.TryCreate("Sort by brand.", out var text);
        var feedback = Feedback.Send(member.Id, FeedbackKind.Idea, text, now);
        await SaveAsync(member, feedback);
        return feedback.Id;
    }

    public async Task SuspendAsync(string username)
    {
        using var admin = await CreateAdminClientAsync();
        using var suspended = await admin.PutAsJsonAsync(
            new Uri($"/admin/members/{username}/strikes/{Guid.CreateVersion7()}", UriKind.Relative),
            new { reason = "offensiveContent", isSerious = true },
            TestContext.Current.CancellationToken);
        suspended.EnsureSuccessStatusCode();
    }

    public async Task<BreweryId> AddBreweryAsync()
    {
        var id = new BreweryId(Guid.CreateVersion7());
        var brewery = Brewery.Describe(id, $"Brasserie {id.Value}", Country.Be, city: null, foundedIn: null, story: null)!;
        var logo = new PhotoName(id.Value.ToString("N"));
        Photo.TryCreate(SamplePhotos.LossyWebp(BreweryLogo.Side, BreweryLogo.Side), out var picture);
        await Photos.SaveAsync(logo.OfLogo(), picture!, CancellationToken.None);
        await SaveAsync(brewery with { Logo = logo });
        return id;
    }

    private ExtraAddition SendExtra(Member member, ExtraId extra, DateTimeOffset at)
    {
        BeerName.TryCreate("Turbo Mouette", out var name);
        var photo = Photos.Add(SamplePhotos.Jpeg(1200, 1600));
        return ExtraAddition.Of(
            new Submission(member.Id, SampleCodes.Next(), BeerFormat.SlimCan25, photo, at),
            extra,
            name);
    }

    private Task<int> SaveAsync(params object[] entities) => InDatabaseAsync(context =>
    {
        context.AddRange(entities);
        return context.SaveChangesAsync(TestContext.Current.CancellationToken);
    });

    public async Task<MemberId> JoinAsync()
    {
        var member = JoinMember(TimeProvider.System.GetUtcNow());
        await SaveAsync(member);
        return member.Id;
    }

    private static AdminKey SetUpKey(EmailHash admin, IAdminKeySeal seal)
    {
        var key = AdminKey.For(admin);
        var past = DateTimeOffset.UnixEpoch.AddDays(1);
        key.TryPropose(seal.Seal(AdminApp, admin), AdminProof.None);
        key.Confirm(AdminApp, AdminApp.CodeAt(past), [], AdminProof.None, past);
        key.TryPropose(seal.Seal(AdminApp, admin), AdminProof.Recent);
        return key;
    }

    private static Session OpenSession(Member member, SessionToken token, DateTimeOffset now, TimeSpan length)
    {
        var session = Session.Open(member.Id, token, now + length);
        session.TryUse(device: default, now);
        return session;
    }

    private Member JoinMember(
        DateTimeOffset now,
        string? name = null,
        MemberLanguage language = MemberLanguage.French)
    {
        Username.TryCreate(name ?? $"member{Interlocked.Increment(ref _memberCount)}", out var username);
        return Member.Join(username, new EmailHash(username.Value), BadgeColor.Amber, language, now);
    }

    public async Task<string> ReadEveryRowAsync()
    {
        using var scope = CreateScope();
        return await scope.ServiceProvider.GetRequiredService<DecapsDbContext>().Database
            .SqlQuery<string>(
                $"""
                SELECT string_agg(
                    table_name || query_to_xml(format('SELECT * FROM %I AS r ORDER BY r::text', table_name), true, false, '')::text,
                    '' ORDER BY table_name) AS "Value"
                FROM information_schema.tables
                WHERE table_schema = 'public'
                """)
            .SingleAsync(TestContext.Current.CancellationToken);
    }

    public async Task WaitForCalmAsync()
    {
        ApprovalTime.Pass(ApprovalsToTell.Calm);
        await WatchHealthAsync();
    }

    public async Task WatchHealthAsync()
    {
        using var client = CreateClient();
        using var watched = await client.GetAsync(new Uri("/health", UriKind.Relative), TestContext.Current.CancellationToken);
        watched.EnsureSuccessStatusCode();
    }

    public IServiceScope CreateScope() => Factory.Services.CreateScope();

    public async Task<TResult> InDatabaseAsync<TResult>(Func<DecapsDbContext, Task<TResult>> act)
    {
        using var scope = CreateScope();
        return await act(scope.ServiceProvider.GetRequiredService<DecapsDbContext>());
    }

    public async Task WaitForABlockedRequestAsync()
    {
        while (!await InDatabaseAsync(context => context.Database
            .SqlQuery<bool>($"""
                SELECT EXISTS (
                    SELECT FROM pg_locks
                    JOIN pg_stat_activity USING (pid)
                    WHERE NOT granted AND datname = current_database()) AS "Value"
                """)
            .SingleAsync(TestContext.Current.CancellationToken)))
        {
            await Task.Delay(10, TestContext.Current.CancellationToken);
        }
    }

    public Task CloseConnectionsAsync() => InDatabaseAsync(context => context.Database.ExecuteSqlAsync(
        $"""
        SELECT pg_terminate_backend(pid) FROM pg_stat_activity
        WHERE datname = current_database() AND pid <> pg_backend_pid()
        """,
        TestContext.Current.CancellationToken));

    public async Task MigrateAsync(string? target = null)
    {
        using var scope = CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        await context.Database.GetService<IMigrator>().MigrateAsync(target, TestContext.Current.CancellationToken);
    }

    public async Task<IEnumerable<string>> PendingMigrationsAsync()
    {
        using var scope = CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        return await context.Database.GetPendingMigrationsAsync(TestContext.Current.CancellationToken);
    }

    public async ValueTask InitializeAsync()
    {
        ConnectionString = await server.CreateDatabaseAsync();
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(host =>
            host
                .UseSetting("ConnectionStrings:Decaps", ConnectionString)
                .UseSetting("Auth:Google:ClientId", FakeGoogle.ClientId)
                .UseSetting("Auth:Google:ClientSecret", FakeGoogle.ClientSecret)
                .UseSetting("Photos:Bucket", "decaps-member-photos")
                .ConfigureTestServices(services =>
                {
                    services.AddSingleton<ILoggerProvider>(Logs);
                    services.AddSingleton<ILoginCodeSender>(Codes);
                    services.AddSingleton<ISignInAlertSender>(Alerts);
                    services.AddSingleton<IPhotoStore>(Photos);
                    services.AddSingleton<ICutOutLinks>(CutOuts);
                    services.AddSingleton<IWebPage, SampleWebPage>();
                    services.AddSingleton(new ApprovalsToTell(ApprovalTime));
                    services.AddHttpClient<IGoogleAccounts, GoogleAccounts>()
                        .ConfigurePrimaryHttpMessageHandler(() => Google);
                    services.AddHttpClient<IPushSender, WebPushSender>()
                        .ConfigurePrimaryHttpMessageHandler(() => Push);
                }));

        using var scope = _factory.Services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<DecapsDbContext>();
        Gtin.TryCreate(KnownCode, out var gtin);
        Gtin.TryCreate(CanCode, out var canGtin);
        Gtin.TryCreate(PackCode, out var packGtin);
        Gtin.TryCreate(LonePackCode, out var lonePackGtin);
        context.Beers.Add(new Beer
        {
            Id = Blonde,
            Name = "La Factice Blonde",
            Brand = "La Factice",
            Variant = "Blonde",
            Style = BeerStyle.Abbey,
            Color = BeerColor.Blonde,
            AlcoholByVolume = 6.6m,
        });
        context.BeerCodes.Add(BeerCode.Of(gtin, Blonde, format: null, volumeCentiliters: null));
        context.BeerCodes.Add(BeerCode.Of(canGtin, Blonde, BeerFormat.Can50, 50));
        context.BeerCodes.Add(BeerCode.OfPack(packGtin, Blonde));
        context.BeerCodes.Add(BeerCode.OfPack(lonePackGtin, beer: null));
        BeerText.TryCreate("Turbo Mouette Original", out var gull);
        context.Extras.Add(new Extra
        {
            Id = Gull,
            Name = gull,
            Family = ExtraFamily.EnergyDrink,
            Format = BeerFormat.SlimCan25,
        });
        context.ExtraCodes.Add(new ExtraCode(SampleCodes.Of(GullCode), Gull));
        Username.TryCreate(KnownMember, out var knownMember);
        context.Members.Add(Member.Join(
            knownMember,
            new EmailHash(KnownMember),
            BadgeColor.Green,
            MemberLanguage.French,
            TimeProvider.System.GetUtcNow()));
        var discoverer = JoinMember(TimeProvider.System.GetUtcNow());
        var scan = new BeerScan(new ScanId(Guid.CreateVersion7()), canGtin, BeerFormat.Can50, TimeProvider.System.GetUtcNow());
        context.AddRange(discoverer, CollectedBeer.Uncap(discoverer.Id, Blonde, scan));
        await context.SaveChangesAsync();
    }

    public async ValueTask DisposeAsync()
    {
        if (_factory is not null)
        {
            await _factory.DisposeAsync();
        }

        Google.Dispose();
        Push.Dispose();
    }
}
