using System.Buffers.Text;
using System.Security.Cryptography;
using Decaps.Application.Notifications;
using Decaps.Infrastructure.Members;

namespace Decaps.Infrastructure.Notifications;

public sealed class DerivedPushKey : IPushKey
{
    private const int PointLength = 65;

    public DerivedPushKey(KeyedHash hash)
    {
        var secret = Convert.FromHexString(hash.Of("push-key"));
        using var pair = ECDsa.Create(new ECParameters { Curve = ECCurve.NamedCurves.nistP256, D = secret });
        PrivateKey = Base64Url.EncodeToString(secret);
        PublicKey = Base64Url.EncodeToString(pair.ExportSubjectPublicKeyInfo().AsSpan()[^PointLength..]);
    }

    public string PublicKey { get; }

    public string PrivateKey { get; }
}
