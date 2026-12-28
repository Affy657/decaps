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
            code,
            (access, tokens, now) => access.Exchange(code, verifier, client, tokens, now),
            cancellationToken);

    public Task<GivenTokens?> ForRefreshAsync(
        AssistantSecret used,
        string client,
        CancellationToken cancellationToken) =>
        GiveAsync(used, (access, tokens, now) => access.Refresh(used, client, tokens, now), cancellationToken);

    private async Task<GivenTokens?> GiveAsync(
        AssistantSecret presented,
        Func<AssistantAccess, AssistantTokens, DateTimeOffset, TokenAnswer> give,
        CancellationToken cancellationToken)
    {
        var tokens = AssistantTokens.Generate();
        var now = time.GetUtcNow();
        return await accesses.ChangeAsync(presented, access => give(access, tokens, now), cancellationToken) is { } given
            ? new GivenTokens(tokens, given.TokenExpiresAt - now)
            : null;
    }
}
