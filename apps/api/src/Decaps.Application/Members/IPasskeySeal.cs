using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public interface IPasskeySeal
{
    string Seal(string? memberHandle, DateTimeOffset issuedAt);

    PasskeyChallenge? Open(string clientData);

    string HandleOf(MemberId member);
}
