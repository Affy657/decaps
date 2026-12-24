using System.Security.Claims;
using Decaps.Domain.Members;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;

namespace Decaps.Api.Members;

public static class SessionAuthentication
{
    private const string AdminPolicy = "Admin";

    public static IServiceCollection RequireSessionByDefault(this IServiceCollection services)
    {
        services.AddAuthentication(SessionAuthenticationHandler.SchemeName)
            .AddScheme<AuthenticationSchemeOptions, SessionAuthenticationHandler>(
                SessionAuthenticationHandler.SchemeName,
                configureOptions: null);
        services.AddScoped<IAuthorizationHandler, AdminOnlyHandler>();
        services.AddAuthorizationBuilder()
            .AddPolicy(AdminPolicy, policy => policy.RequireAuthenticatedUser().AddRequirements(new AdminOnly()))
            .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());
        return services;
    }

    public static RouteGroupBuilder MapAdminGroup(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/admin");
        group.RequireAuthorization(AdminPolicy);
        return group;
    }

    public static MemberId GetMemberId(this ClaimsPrincipal user) =>
        new(Guid.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new InvalidOperationException("The route is open to visitors, so there is no member.")));
}
