using Decaps.Application.Members;

namespace Decaps.Api.Members;

public sealed record NewPasskeyResponse(
    string Challenge,
    string MemberHandle,
    string Username,
    IReadOnlyList<string> KnownCredentials)
{
    public static NewPasskeyResponse From(NewPasskey request) => new(
        request.Challenge,
        request.MemberHandle,
        request.Username.Value,
        [.. request.KnownCredentials.Select(credential => credential.Value)]);
}
