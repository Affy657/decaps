using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed class StartGoogleSignIn(IGoogleAccounts google, IGoogleStateSeal seal, TimeProvider time)
{
    private static readonly TimeSpan TimeToChooseAnAccount = TimeSpan.FromMinutes(10);

    public Uri Execute(ScreenHash screen) =>
        google.SignInAddress(screen, seal.Seal(new GoogleState(screen, time.GetUtcNow() + TimeToChooseAnAccount)));
}
