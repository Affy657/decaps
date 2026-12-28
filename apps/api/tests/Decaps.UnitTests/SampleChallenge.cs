using Decaps.Domain.Assistants;

namespace Decaps.UnitTests;

internal static class SampleChallenge
{
    public const string Verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
    public const string Value = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";

    public static CodeChallenge Challenge { get; } = CodeChallenge.TryCreate(Value, out var challenge)
        ? challenge
        : throw new InvalidOperationException("The sample challenge is wrong.");
}
