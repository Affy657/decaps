using System.Security.Claims;
using Decaps.Api.Assistants;
using Decaps.Application.Members;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;

namespace Decaps.Api.Members;

public static class SessionAuthentication
{
    private const string AdminPolicy = "Admin";
    private const string SuspendedTooPolicy = "SuspendedToo";
    private const string AssistantPolicy = "Assistant";
    private const string SuspendedClaim = "suspended";
    private const string AdminProofClaim = "adminProof";

    public static IServiceCollection RequireSessionByDefault(this IServiceCollection services)
    {
        services.AddAuthentication(SessionAuthenticationHandler.SchemeName)
            .AddScheme<AuthenticationSchemeOptions, SessionAuthenticationHandler>(
                SessionAuthenticationHandler.SchemeName,
                configureOptions: null)
            .AddScheme<AuthenticationSchemeOptions, AssistantAuthenticationHandler>(
                AssistantAuthenticationHandler.SchemeName,
                configureOptions: null);
        services.AddScoped<IAuthorizationHandler, AdminOnlyHandler>();
        services.AddAuthorizationBuilder()
            .AddPolicy(AdminPolicy, policy => policy.RequireAuthenticatedUser().AddRequirements(new AdminOnly()))
            .AddPolicy(SuspendedTooPolicy, policy => policy.RequireAuthenticatedUser())
            .AddPolicy(AssistantPolicy, policy => policy
                .AddAuthenticationSchemes(AssistantAuthenticationHandler.SchemeName)
                .RequireAuthenticatedUser())
            .SetFallbackPolicy(new AuthorizationPolicyBuilder()
                .RequireAuthenticatedUser()
                .RequireAssertion(context => !context.User.IsSuspended())
                .Build());
        return services;
    }

    public static RouteGroupBuilder MapAdminGroup(this IEndpointRouteBuilder routes) =>
        routes.MapAdminGroupBeforeSecondCheck().RequireProof();

    public static RouteGroupBuilder MapAdminGroupBeforeSecondCheck(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/admin");
        group.RequireAuthorization(AdminPolicy);
        return group;
    }

    public static RouteHandlerBuilder OpenToSuspended(this RouteHandlerBuilder route) =>
        route.RequireAuthorization(SuspendedTooPolicy);

    public static void OpenToAssistantOnly(this IEndpointConventionBuilder route) =>
        route.RequireAuthorization(AssistantPolicy);

    public static ClaimsIdentity IdentityOf(SignedInMember member) => new(
        [
            new Claim(ClaimTypes.NameIdentifier, member.Id.Value.ToString()),
            new Claim(AdminProofClaim, member.AdminProof.ToString()),
            .. member.IsSuspended ? new[] { new Claim(SuspendedClaim, string.Empty) } : [],
        ],
        SessionAuthenticationHandler.SchemeName);

    public static bool IsSuspended(this ClaimsPrincipal user) => user.HasClaim(claim => claim.Type == SuspendedClaim);

    public static AdminProof GetAdminProof(this ClaimsPrincipal user) =>
        Enum.TryParse<AdminProof>(user.FindFirstValue(AdminProofClaim), out var proof) ? proof : AdminProof.None;

    public static MemberId GetMemberId(this ClaimsPrincipal user) =>
        new(Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new InvalidOperationException("The route is open to visitors, so there is no member.")));
}
