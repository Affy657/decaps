using Decaps.Domain.Assistants;
using Decaps.Domain.Members;

namespace Decaps.Application.Assistants;

public sealed class ApproveAssistant(IAssistantAccesses accesses, AssistantAddresses addresses, TimeProvider time)
{
    public async Task<Uri?> ExecuteAsync(
        MemberId admin,
        AuthorizationRequest request,
        CancellationToken cancellationToken)
    {
        if (request.FindChallenge(addresses) is not { } challenge)
        {
            return null;
        }

        var code = AssistantSecret.Generate();
        await accesses.ReplaceAsync(
            AssistantAccess.Approve(admin, request.ClientId, challenge, code, time.GetUtcNow()),
            cancellationToken);
        var state = request.State is { } sent ? $"&state={Uri.EscapeDataString(sent)}" : string.Empty;
        return new Uri(
            $"{Claude.ReturnAddress}?code={code.Value}{state}&iss={Uri.EscapeDataString(addresses.Issuer)}");
    }
}
