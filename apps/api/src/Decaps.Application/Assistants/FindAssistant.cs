using Decaps.Application.Members;
using Decaps.Domain.Assistants;
using Decaps.Domain.Members;

namespace Decaps.Application.Assistants;

public sealed class FindAssistant(
    IAssistantAccesses accesses,
    IMemberStore members,
    IAdminList admins,
    TimeProvider time)
{
    public async Task<MemberId?> ExecuteAsync(AssistantSecret token, CancellationToken cancellationToken)
    {
        if (await accesses.FindByTokenAsync(token, cancellationToken) is not { } access
            || !access.Accepts(token, time.GetUtcNow()))
        {
            return null;
        }

        var member = await members.ReadAsync(access.MemberId, cancellationToken);
        return !member.IsSuspended && admins.Contains(member.EmailHash) ? member.Id : null;
    }
}
