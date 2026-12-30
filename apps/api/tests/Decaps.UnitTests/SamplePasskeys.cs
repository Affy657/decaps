using System.Text;
using Decaps.Domain.Members;

namespace Decaps.UnitTests;

internal static class SamplePasskeys
{
    private static readonly Guid ICloudKeychain = new("fbfc3007-154e-4ecc-8c0b-6e020557d7bd");

    public static CredentialId Id(string name) => CredentialId.Of(Encoding.UTF8.GetBytes(name));

    public static PasskeyCredential Credential(string name) => Credential(Id(name));

    public static PasskeyCredential Credential(CredentialId id) => new(id, "public key", SignCount: 0, ICloudKeychain);

    public static Passkey Of(MemberId member, string name, DateTimeOffset createdAt) =>
        Passkey.Create(member, Credential(name), device: default, createdAt);
}
