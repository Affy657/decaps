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
    private const string GoogleClientId = "Auth:Google:ClientId";
    private const string GoogleClientSecret = "Auth:Google:ClientSecret";
    private const string GoogleReturnAddress = "Auth:Google:ReturnAddress";
    private const string InvitationCode = "Beta:InvitationCode";
    private const string ResendApiKey = "Email:ResendApiKey";
    private const string EmailSender = "Email:From";
    private const string AdminEmails = "Admin:Emails";
    private const int ShortestSecret = 16;

    private static readonly TimeSpan AnswerTimeout = TimeSpan.FromSeconds(10);

    public static IServiceCollection AddSignIn(this IServiceCollection services)
    {
        services.AddOptions<SignInOptions>().Configure<IConfiguration>((options, configuration) =>
        {
            options.EmailHashKey = configuration[EmailHashKey] ?? string.Empty;
            options.GoogleClientId = configuration[GoogleClientId] ?? string.Empty;
            options.GoogleClientSecret = configuration[GoogleClientSecret] ?? string.Empty;
            options.GoogleReturnAddress = configuration[GoogleReturnAddress] ?? string.Empty;
            options.InvitationCode = configuration[InvitationCode] ?? string.Empty;
            options.ResendApiKey = configuration[ResendApiKey] ?? string.Empty;
            options.EmailSender = configuration[EmailSender] ?? string.Empty;
        });
        services.AddOptions<AdminOptions>().Configure<IConfiguration>((options, configuration) =>
            options.Emails = configuration[AdminEmails]?.Split(',', StringSplitOptions.RemoveEmptyEntries) ?? []);
        services.AddHttpClient<ResendEmails>(http =>
        {
            http.BaseAddress = ResendEmails.Address;
            http.Timeout = AnswerTimeout;
        });
        services.AddHttpClient<IGoogleAccounts, GoogleAccounts>(http =>
        {
            http.BaseAddress = GoogleAccounts.Address;
            http.Timeout = AnswerTimeout;
        });

        return services
            .AddSingleton<KeyedHash>()
            .AddSingleton<IGoogleStateSeal, HmacGoogleStateSeal>()
            .AddSingleton<IIdentityHasher, HmacIdentityHasher>()
            .AddSingleton<IAdminList, ConfiguredAdminList>()
            .AddSingleton<IAdminKeySeal, AdminKeySeal>()
            .AddSingleton<IInvitation, SecretInvitation>()
            .AddSingleton<IPasskeySeal, HmacPasskeySeal>()
            .AddSingleton<IPasskeyVerifier, Fido2PasskeyVerifier>()
            .AddSingleton<IEmailSeal, ReturnCodeEmailSeal>()
            .AddTransient<ConsoleLoginCodeSender>()
            .AddTransient<ResendLoginCodeSender>()
            .AddTransient<ILoginCodeSender>(provider => WritesEmailsInTheLog(provider)
                ? provider.GetRequiredService<ConsoleLoginCodeSender>()
                : provider.GetRequiredService<ResendLoginCodeSender>())
            .AddTransient<ConsoleSignInAlertSender>()
            .AddTransient<ResendSignInAlertSender>()
            .AddTransient<ISignInAlertSender>(provider => WritesEmailsInTheLog(provider)
                ? provider.GetRequiredService<ConsoleSignInAlertSender>()
                : provider.GetRequiredService<ResendSignInAlertSender>())
            .AddScoped<IAdminKeyStore, EfAdminKeyStore>()
            .AddScoped<IGoogleReturnStore, EfGoogleReturnStore>()
            .AddScoped<ILoginCodeStore, EfLoginCodeStore>()
            .AddScoped<IMemberStore, EfMemberStore>()
            .AddScoped<IPasskeyStore, EfPasskeyStore>()
            .AddScoped<ISessionStore, EfSessionStore>()
            .AddScoped<ISignInAlerts, SignInAlerts>()
            .AddScoped<ISignInAlertStore, EfSignInAlertStore>()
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
            .Validate(options => options.InvitationCode.Length >= ShortestSecret, TooShort(InvitationCode))
            .Validate(options => options.EmailSender.Length > 0, $"{EmailSender} is missing.")
            .Validate(options => options.GoogleReturnAddress.Length > 0, $"{GoogleReturnAddress} is missing.")
            .RequireOnline(options => options.GoogleClientId, GoogleClientId)
            .RequireOnline(options => options.GoogleClientSecret, GoogleClientSecret)
            .RequireOnline(options => options.ResendApiKey, ResendApiKey)
            .ValidateOnStart();
        return services.RequireEmailHashKeyOnStart();
    }

    public static IServiceCollection RequireEmailHashKeyOnStart(this IServiceCollection services)
    {
        services.AddOptions<SignInOptions>()
            .Validate(options => options.EmailHashKey.Length >= ShortestSecret, TooShort(EmailHashKey))
            .ValidateOnStart();
        return services;
    }

    private static OptionsBuilder<SignInOptions> RequireOnline(
        this OptionsBuilder<SignInOptions> builder,
        Func<SignInOptions, string> read,
        string name) =>
        builder.Validate<IHostEnvironment>(
            (options, host) => read(options).Length > 0 || host.IsDevelopment(),
            $"{name} is missing.");

    private static string TooShort(string name) => $"{name} is missing or has fewer than {ShortestSecret} characters.";

    private static bool WritesEmailsInTheLog(IServiceProvider provider) =>
        provider.GetRequiredService<IHostEnvironment>().IsDevelopment()
        && provider.GetRequiredService<IOptions<SignInOptions>>().Value.ResendApiKey.Length == 0;
}
