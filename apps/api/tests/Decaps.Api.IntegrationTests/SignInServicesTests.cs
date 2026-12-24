using AwesomeAssertions;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Infrastructure;
using Decaps.Infrastructure.Members;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;

namespace Decaps.Api.IntegrationTests;

public sealed class SignInServicesTests
{
    private static readonly Dictionary<string, string?> Complete = new(StringComparer.Ordinal)
    {
        ["Auth:EmailHashKey"] = "a key of sixteen",
        ["Auth:Google:ClientId"] = "client",
        ["Auth:Google:ClientSecret"] = "secret",
        ["Auth:Google:ReturnAddress"] = "https://example.com/return",
        ["Beta:InvitationCode"] = "a code of sixteen",
        ["Email:ResendApiKey"] = "key",
        ["Email:From"] = "codes@example.com",
    };

    [Theory]
    [InlineData("Auth:EmailHashKey", "")]
    [InlineData("Auth:EmailHashKey", "too short")]
    [InlineData("Auth:Google:ClientId", null)]
    [InlineData("Auth:Google:ClientSecret", null)]
    [InlineData("Auth:Google:ReturnAddress", null)]
    [InlineData("Beta:InvitationCode", null)]
    [InlineData("Email:ResendApiKey", null)]
    [InlineData("Email:From", null)]
    [InlineData("Admin:Emails", "admin@example.com,adrien")]
    public async Task Refuses_to_start_without_a_complete_configuration(string name, string? value)
    {
        using var host = BuildHost(Environments.Production, new(Complete) { [name] = value });

        var start = () => host.StartAsync(TestContext.Current.CancellationToken);

        (await start.Should().ThrowAsync<OptionsValidationException>()).WithMessage($"*{name}*");
    }

    [Theory]
    [InlineData(null, false)]
    [InlineData("adrien@example.com", false)]
    [InlineData("adrien@example.com, Admin@Example.com", true)]
    public void Knows_the_admins_by_their_email(string? emails, bool isAdmin)
    {
        using var host = BuildHost(Environments.Production, new(Complete) { ["Admin:Emails"] = emails });
        EmailAddress.TryCreate("admin@example.com", out var email);
        var hash = host.Services.GetRequiredService<IIdentityHasher>().Hash(email);

        host.Services.GetRequiredService<IAdminList>().Contains(hash).Should().Be(isAdmin);
    }

    [Fact]
    public async Task Writes_the_code_in_the_log_on_a_workstation_without_any_key()
    {
        using var host = BuildHost(
            Environments.Development,
            new(Complete)
            {
                ["Auth:Google:ClientId"] = null,
                ["Auth:Google:ClientSecret"] = null,
                ["Email:ResendApiKey"] = null,
            });
        await host.StartAsync(TestContext.Current.CancellationToken);
        LoginDigits.TryCreate("012345", out var digits);

        var sender = host.Services.GetRequiredService<ILoginCodeSender>();

        sender.Should().BeOfType<ConsoleLoginCodeSender>();
        (await sender.TrySendAsync(default, digits, MemberLanguage.French, TestContext.Current.CancellationToken))
            .Should().BeTrue();
    }

    [Fact]
    public void Never_writes_a_code_in_the_log_of_production()
    {
        using var host = BuildHost(Environments.Production, new(Complete) { ["Email:ResendApiKey"] = null });

        host.Services.GetRequiredService<ILoginCodeSender>().Should().BeOfType<ResendLoginCodeSender>();
    }

    [Fact]
    public async Task Sends_real_emails_with_a_key()
    {
        using var host = BuildHost(Environments.Production, new(Complete));
        await host.StartAsync(TestContext.Current.CancellationToken);

        host.Services.GetRequiredService<ILoginCodeSender>().Should().BeOfType<ResendLoginCodeSender>();
    }

    [Fact]
    public void Hashes_an_address_with_the_secret_key()
    {
        using var host = BuildHost(Environments.Production, new(Complete));
        using var other = BuildHost(Environments.Production, new(Complete) { ["Auth:EmailHashKey"] = "another secret key" });
        EmailAddress.TryCreate("prenom@exemple.fr", out var email);
        var hash = host.Services.GetRequiredService<IIdentityHasher>().Hash(email);

        host.Services.GetRequiredService<IIdentityHasher>().Hash(email).Should().Be(hash);
        other.Services.GetRequiredService<IIdentityHasher>().Hash(email).Should().NotBe(hash);
        hash.Value.Should().HaveLength(64).And.NotContain("prenom");
    }

    private static IHost BuildHost(string environment, Dictionary<string, string?> configuration)
    {
        var builder = Host.CreateEmptyApplicationBuilder(new HostApplicationBuilderSettings { EnvironmentName = environment });
        builder.Configuration.AddInMemoryCollection(configuration);
        builder.Services.AddLogging().AddSingleton(TimeProvider.System);
        builder.Services.AddSignIn().RequireSignInOnStart();
        return builder.Build();
    }
}
