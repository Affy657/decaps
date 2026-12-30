namespace Decaps.Application.Members;

public sealed class StartPasskeySignIn(IPasskeySeal seal, TimeProvider time)
{
    public string Execute() => seal.Seal(memberHandle: null, time.GetUtcNow());
}
