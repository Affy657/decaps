using Decaps.Application.Members;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal sealed class InMemoryAdminKeys : IAdminKeyStore, IAdminKeySeal
{
    private readonly Dictionary<EmailHash, AdminKey> _keys = [];

    public Task<AdminKey?> FindAsync(EmailHash email, CancellationToken cancellationToken) =>
        Task.FromResult(_keys.GetValueOrDefault(email));

    public Task<TResult> ChangeAsync<TResult>(
        EmailHash email,
        Func<AdminKey, TResult> change,
        CancellationToken cancellationToken)
    {
        _keys.TryAdd(email, AdminKey.For(email));
        return Task.FromResult(change(_keys[email]));
    }

    public Task ForgetAllAsync(CancellationToken cancellationToken)
    {
        _keys.Clear();
        return Task.CompletedTask;
    }

    public string Seal(AuthenticatorSecret secret, EmailHash email) =>
        $"{email.Value} {Convert.ToHexString(secret.Bytes.Span)}";

    public AuthenticatorSecret Open(string sealedSecret, EmailHash email) =>
        AuthenticatorSecret.Restore(Convert.FromHexString(sealedSecret[(email.Value.Length + 1)..]));

    public string Hash(RecoveryCode code, EmailHash email) => $"{code.Value} for {email.Value}";
}
