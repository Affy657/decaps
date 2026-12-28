using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class ReceiveGoogleReturn(
    IGoogleAccounts google,
    IGoogleStateSeal seal,
    IEmailSeal emailSeal,
    IGoogleReturnStore returns,
    IIdentityHasher hasher,
    TimeProvider time)
{
    public async Task<GoogleReturnResult> ExecuteAsync(
        string? code,
        string? sealedState,
        CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow();
        if (code is null || seal.Open(sealedState) is not { } state || state.ExpiresAt <= now)
        {
            return new GoogleReturnResult.Refused();
        }

        if (await google.ReadAddressAsync(code, state.Screen, cancellationToken) is not { } address)
        {
            return new GoogleReturnResult.Refused();
        }

        if (!address.IsManagedByGoogle)
        {
            return new GoogleReturnResult.UnmanagedAddress();
        }

        var email = hasher.Hash(address.Email);
        var returnCode = ReturnCode.Generate();
        var sealedEmail = emailSeal.Seal(address.Email, returnCode);
        await returns.AddAsync(
            GoogleReturn.ReceiveAt(now, email, state.Screen, returnCode, sealedEmail),
            cancellationToken);
        return new GoogleReturnResult.Accepted(returnCode);
    }
}
