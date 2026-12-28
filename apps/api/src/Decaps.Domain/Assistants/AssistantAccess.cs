using Decaps.Domain.Members;

namespace Decaps.Domain.Assistants;

public sealed class AssistantAccess
{
    public const int ClientLength = 200;

    private static readonly TimeSpan Lifetime = TimeSpan.FromDays(30);
    private static readonly TimeSpan CodeLifetime = TimeSpan.FromMinutes(1);
    private static readonly TimeSpan TokenLifetime = TimeSpan.FromHours(1);
    private static readonly TimeSpan TimeToAskAgain = TimeSpan.FromMinutes(1);

    private AssistantAccess()
    {
    }

    public MemberId MemberId { get; private init; }

    public string Client { get; private init; } = string.Empty;

    public CodeChallenge Challenge { get; private init; }

    public string CodeHash { get; private init; } = string.Empty;

    public DateTimeOffset ApprovedAt { get; private init; }

    public IReadOnlyList<string> AccessTokenHashes { get; private set; } = [];

    public IReadOnlyList<string> RefreshTokenHashes { get; private set; } = [];

    public string? UsedRefreshTokenHash { get; private set; }

    public DateTimeOffset? RefreshedAt { get; private set; }

    public DateTimeOffset? LastUsedAt { get; private set; }

    public DateTimeOffset ExpiresAt => ApprovedAt + Lifetime;

    public DateTimeOffset TokenExpiresAt =>
        LastUsedAt + TokenLifetime is { } end && end < ExpiresAt ? end : ExpiresAt;

    public bool IsConnected => LastUsedAt is not null;

    public static DateTimeOffset ApprovalOfExpired(DateTimeOffset now) => now - Lifetime;

    public static AssistantAccess Approve(
        MemberId member,
        string client,
        CodeChallenge challenge,
        AssistantSecret code,
        DateTimeOffset now) => new()
        {
            MemberId = member,
            Client = client,
            Challenge = challenge,
            CodeHash = code.Hash(),
            ApprovedAt = now,
        };

    public TokenAnswer Exchange(
        AssistantSecret code,
        string verifier,
        string client,
        AssistantTokens given,
        DateTimeOffset now)
    {
        if (code.Hash() != CodeHash || client != Client || !Challenge.Accepts(verifier))
        {
            return TokenAnswer.Refused;
        }

        if (IsConnected)
        {
            return TokenAnswer.Stolen;
        }

        return now < ApprovedAt + CodeLifetime ? Give(given, now) : TokenAnswer.Refused;
    }

    public TokenAnswer Refresh(RefreshToken used, string client, AssistantTokens given, DateTimeOffset now)
    {
        if (!IsConnected || client != Client || now >= ExpiresAt)
        {
            return TokenAnswer.Refused;
        }

        var hash = used.Hash();
        if (RefreshTokenHashes.Contains(hash))
        {
            (UsedRefreshTokenHash, RefreshedAt) = (hash, now);
            return Give(given, now);
        }

        return hash == UsedRefreshTokenHash && now < RefreshedAt + TimeToAskAgain
            ? GiveAgain(given, now)
            : TokenAnswer.Stolen;
    }

    public bool Accepts(AssistantSecret token, DateTimeOffset now) =>
        IsConnected && AccessTokenHashes.Contains(token.Hash()) && now < TokenExpiresAt;

    private TokenAnswer Give(AssistantTokens tokens, DateTimeOffset now)
    {
        (AccessTokenHashes, RefreshTokenHashes) = ([], []);
        return GiveAgain(tokens, now);
    }

    private TokenAnswer GiveAgain(AssistantTokens tokens, DateTimeOffset now)
    {
        AccessTokenHashes = [.. AccessTokenHashes, tokens.Access.Hash()];
        RefreshTokenHashes = [.. RefreshTokenHashes, tokens.Refresh.Hash()];
        LastUsedAt = now;
        return TokenAnswer.Given;
    }
}
