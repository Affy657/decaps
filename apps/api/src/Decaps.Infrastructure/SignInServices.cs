using Decaps.Application.Members;
using Decaps.Domain.Members;
using Decaps.Infrastructure.Members;
using Decaps.Infrastructure.Persistence;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;

namespace Decaps.Infrastructure;

public static class SignInServices
{
    private const string EmailHashKey = "Auth:EmailHashKey";
    private const string InvitationCode = "Beta:InvitationCode";
    private const string ResendApiKey = "Email:ResendApiKey";
    private const string EmailSender = "Email:From";
    private const string AdminEmails = "Admin:Emails";
    private const int ShortestSecret = 16;

    private static readonly TimeSpan SendingTimeout = TimeSpan.FromSeconds(10);

    public static IServiceCollection AddSignIn(this IServiceCollection services)
    {
        services.AddOptions<SignInOptions>().Configure<IConfiguration>((options, configuration) =>
        {
            options.EmailHashKey = configuration[EmailHashKey] ?? string.Empty;
            options.InvitationCode = configuration[InvitationCode] ?? string.Empty;
            options.ResendApiKey = configuration[ResendApiKey] ?? string.Empty;
            options.EmailSender = configuration[EmailSender] ?? string.Empty;
        });
        services.AddOptions<AdminOptions>().Configure<IConfiguration>((options, configuration) =>
            options.Emails = configuration[AdminEmails]?.Split(',', StringSplitOptions.RemoveEmptyEntries) ?? []);
        services.AddHttpClient<ResendLoginCodeSender>(http =>
        {
            http.BaseAddress = ResendLoginCodeSender.Address;
            http.Timeout = SendingTimeout;
        });

        return services
            .AddSingleton<IIdentityHasher, HmacIdentityHasher>()
            .AddSingleton<IAdminList, ConfiguredAdminList>()
            .AddSingleton<IInvitationCheck, SecretInvitationCheck>()
            .AddTransient<ConsoleLoginCodeSender>()
            .AddTransient<ILoginCodeSender>(provider => WritesCodesInTheLog(provider)
                ? provider.GetRequiredService<ConsoleLoginCodeSender>()
                : provider.GetRequiredService<ResendLoginCodeSender>())
            .AddScoped<ILoginCodeStore, EfLoginCodeStore>()
            .AddScoped<IMemberStore, EfMemberStore>()
            .AddScoped<ISessionStore, EfSessionStore>()
            .AddScoped<ISignUpStore, EfSignUpStore>();
    }

    public static IServiceCollection RequireSignInOnStart(this IServiceCollection services)
    {
        services.AddOptions<AdminOptions>()
            .Validate(
                options => options.Emails.All(email => EmailAddress.TryCreate(email, out _)),
                $"{AdminEmails} holds an address that is not valid.")
            .ValidateOnStart();
        services.AddOptions<SignInOptions>()
            .Validate(options => options.EmailHashKey.Length >= ShortestSecret, TooShort(EmailHashKey))
            .Validate(options => options.InvitationCode.Length >= ShortestSecret, TooShort(InvitationCode))
            .Validate(options => options.EmailSender.Length > 0, $"{EmailSender} is missing.")
            .Validate<IHostEnvironment>(
                (options, host) => options.ResendApiKey.Length > 0 || host.IsDevelopment(),
                $"{ResendApiKey} is missing.")
            .ValidateOnStart();
        return services;
    }

    private static string TooShort(string name) => $"{name} is missing or has fewer than {ShortestSecret} characters.";

    private static bool WritesCodesInTheLog(IServiceProvider provider) =>
        provider.GetRequiredService<IHostEnvironment>().IsDevelopment()
        && provider.GetRequiredService<IOptions<SignInOptions>>().Value.ResendApiKey.Length == 0;
}
