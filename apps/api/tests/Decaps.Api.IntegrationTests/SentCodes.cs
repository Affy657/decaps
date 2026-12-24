using System.Collections.Concurrent;
using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.Api.IntegrationTests;

public sealed class SentCodes : ILoginCodeSender
{
    public const string UnreachableEmail = "unreachable@example.com";

    private readonly ConcurrentQueue<(string Email, string Digits)> _codes = [];

    public string? For(string email) => _codes.LastOrDefault(code => code.Email == email).Digits;

    public int CountFor(string email) => _codes.Count(code => code.Email == email);

    public Task<bool> TrySendAsync(
        EmailAddress email,
        LoginDigits digits,
        MemberLanguage language,
        CancellationToken cancellationToken)
    {
        _codes.Enqueue((email.Value, digits.Value));
        return Task.FromResult(email.Value != UnreachableEmail);
    }
}
