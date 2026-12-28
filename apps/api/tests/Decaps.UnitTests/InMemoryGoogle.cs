using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryGoogle(EmailAddress account)
    : IGoogleAccounts, IGoogleStateSeal, IGoogleReturnStore, IEmailSeal
{
    private readonly Dictionary<string, GoogleState> _states = new(StringComparer.Ordinal);
    private readonly Dictionary<string, GoogleReturn> _returns = new(StringComparer.Ordinal);

    public Uri SignInAddress(ScreenHash screen, string state) => new($"https://google.example/{state}");

    public Task<GoogleAddress?> ReadAddressAsync(string code, ScreenHash screen, CancellationToken cancellationToken) =>
        Task.FromResult<GoogleAddress?>(new GoogleAddress(account, IsManagedByGoogle: true));

    public string Seal(GoogleState state)
    {
        var sealedState = $"state{_states.Count}";
        _states.Add(sealedState, state);
        return sealedState;
    }

    public GoogleState? Open(string? sealedState) => _states.GetValueOrDefault(sealedState ?? string.Empty);

    public string Seal(EmailAddress email, ReturnCode code) => $"{code.Value} {email.Value}";

    public EmailAddress? Open(string? sealedEmail, ReturnCode code) =>
        EmailAddress.TryCreate(sealedEmail?.Replace($"{code.Value} ", string.Empty, StringComparison.Ordinal), out var email)
            ? email
            : null;

    public Task AddAsync(GoogleReturn googleReturn, CancellationToken cancellationToken)
    {
        _returns.Add(googleReturn.CodeHash, googleReturn);
        return Task.CompletedTask;
    }

    public Task<GoogleReturn?> TakeAsync(ReturnCode code, CancellationToken cancellationToken)
    {
        _returns.Remove(code.Hash(), out var googleReturn);
        return Task.FromResult(googleReturn);
    }
}
