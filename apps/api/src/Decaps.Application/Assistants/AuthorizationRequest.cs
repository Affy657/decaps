using Decaps.Domain.Assistants;

namespace Decaps.Application.Assistants;

public sealed record AuthorizationRequest(
    string ResponseType,
    string ClientId,
    string RedirectUri,
    string CodeChallenge,
    string CodeChallengeMethod,
    string? Resource,
    string? State)
{
    public const string CodeResponse = "code";

    private const int StateLength = 2_000;

    internal CodeChallenge? FindChallenge(AssistantAddresses addresses) =>
        ResponseType == CodeResponse
        && CodeChallengeMethod == Domain.Assistants.CodeChallenge.Method
        && Claude.IsKnownAs(ClientId)
        && RedirectUri == Claude.ReturnAddress
        && addresses.NameThisResource(Resource)
        && State is null or { Length: <= StateLength }
        && Domain.Assistants.CodeChallenge.TryCreate(CodeChallenge, out var challenge)
            ? challenge
            : null;
}
