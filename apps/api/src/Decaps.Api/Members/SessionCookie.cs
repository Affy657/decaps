using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Api.Members;

public static class SessionCookie
{
    public const string Name = "__session";

    public static SessionToken? ReadSessionToken(this HttpRequest request) =>
        request.Cookies.TryGetValue(Name, out var token) ? new SessionToken(token) : null;

    public static SessionToken GetSessionToken(this HttpRequest request) =>
        request.ReadSessionToken()
        ?? throw new InvalidOperationException("The route is open to visitors, so there is no session.");

    public static SignInDevice ReadDevice(this HttpRequest request) =>
        SignInDevice.ReadFrom(request.Headers.UserAgent);

    public static ArrivingBrowser ReadBrowser(this HttpRequest request) =>
        new(request.ReadDevice(), request.ReadSessionToken());

    public static void KeepSessionToken(this HttpContext context, SessionToken token, DateTimeOffset expiresAt)
    {
        var options = BuildOptions(context);
        options.Expires = expiresAt;
        context.Response.Cookies.Append(Name, token.Value, options);
    }

    public static void ForgetSessionToken(this HttpContext context) =>
        context.Response.Cookies.Delete(Name, BuildOptions(context));

    private static CookieOptions BuildOptions(HttpContext context) => new CookieBuilder
    {
        HttpOnly = true,
        IsEssential = true,
        Path = "/",
        SameSite = SameSiteMode.Lax,
        SecurePolicy = context.RequestServices.GetRequiredService<IHostEnvironment>().IsDevelopment()
            ? CookieSecurePolicy.SameAsRequest
            : CookieSecurePolicy.Always,
    }.Build(context);
}
