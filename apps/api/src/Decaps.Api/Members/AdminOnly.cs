using Decaps.Application.Members;
using Microsoft.AspNetCore.Authorization;

namespace Decaps.Api.Members;

public sealed class AdminOnly : IAuthorizationRequirement;

public sealed class AdminOnlyHandler(IMemberStore members, IAdminList admins) : AuthorizationHandler<AdminOnly>
{
    protected override async Task HandleRequirementAsync(AuthorizationHandlerContext context, AdminOnly requirement)
    {
        if (context.User.Identity?.IsAuthenticated != true)
        {
            return;
        }

        var member = await members.ReadAsync(context.User.GetMemberId(), CancellationToken.None);
        if (admins.Contains(member.EmailHash))
        {
            context.Succeed(requirement);
        }
    }
}
