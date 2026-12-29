using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public sealed record GivenTokens(AssistantTokens Tokens, TimeSpan Lifetime);

public sealed class GiveAssistantTokens(IAssistantAccesses accesses, TimeProvider time)
{
    public Task<GivenTokens?> ForCodeAsync(
        AssistantSecret code,
        string verifier,
        string client,
        CancellationToken cancellationToken) =>
        GiveAsync(
            code.Hash(),
            (access, tokens, now) => access.Exchange(code, verifier, client, tokens, now),
            cancellationToken);

    public Task<GivenTokens?> ForRefreshAsync(
        RefreshToken used,
        string client,
        CancellationToken cancellationToken) =>
        GiveAsync(used.Approval, (access, tokens, now) => access.Refresh(used, client, tokens, now), cancellationToken);

    private async Task<GivenTokens?> GiveAsync(
        string approval,
        Func<AssistantAccess, AssistantTokens, DateTimeOffset, TokenAnswer> give,
        CancellationToken cancellationToken)
    {
        var tokens = AssistantTokens.Generate(approval);
        var now = time.GetUtcNow();
        return await accesses.ChangeAsync(approval, access => give(access, tokens, now), cancellationToken) is { } given
            ? new GivenTokens(tokens, given.TokenExpiresAt - now)
            : null;
    }
}
