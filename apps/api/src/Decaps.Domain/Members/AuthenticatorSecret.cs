using System.Buffers.Binary;
using System.Security.Cryptography;

namespace Decaps.Domain.Members;

public sealed class AuthenticatorSecret
{
    private const int ByteCount = 20;
    private const int SecondsPerCode = 30;
    private const int BitsPerLetter = 5;
    private const int BitsPerByte = 8;
    private const string Issuer = "Decaps";
    private const string Letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

    private readonly byte[] _bytes;

    private AuthenticatorSecret(byte[] bytes) => _bytes = bytes;

    public ReadOnlyMemory<byte> Bytes => _bytes;

    public static AuthenticatorSecret Generate() => new(RandomNumberGenerator.GetBytes(ByteCount));

    public static AuthenticatorSecret Restore(byte[] bytes) => new(bytes);

    public LoginDigits CodeAt(DateTimeOffset moment) => CodeOf(StepAt(moment));

    public string ToBase32() =>
        string.Create(_bytes.Length * BitsPerByte / BitsPerLetter, _bytes, static (text, bytes) =>
        {
            for (var place = 0; place < text.Length; place++)
            {
                text[place] = Letters[ReadLetter(bytes, place * BitsPerLetter)];
            }
        });

    public Uri ToAddress(Username account) => new(
        $"otpauth://totp/{Issuer}:{Uri.EscapeDataString(account.Value)}?secret={ToBase32()}&issuer={Issuer}&algorithm=SHA256&digits=6&period={SecondsPerCode}");

    public override string ToString() => nameof(AuthenticatorSecret);

    internal long? FindStep(LoginDigits digits, DateTimeOffset now, long after)
    {
        var current = StepAt(now);
        for (var step = Math.Max(current - 1, after + 1); step <= current + 1; step++)
        {
            if (CodeOf(step) == digits)
            {
                return step;
            }
        }

        return null;
    }

    private static long StepAt(DateTimeOffset moment) => moment.ToUnixTimeSeconds() / SecondsPerCode;

    private static int ReadLetter(byte[] bytes, int firstBit)
    {
        var letter = 0;
        for (var bit = firstBit; bit < firstBit + BitsPerLetter; bit++)
        {
            letter = (letter << 1) | ((bytes[bit / BitsPerByte] >> (BitsPerByte - 1 - (bit % BitsPerByte))) & 1);
        }

        return letter;
    }

    private LoginDigits CodeOf(long step)
    {
        Span<byte> moment = stackalloc byte[sizeof(long)];
        BinaryPrimitives.WriteInt64BigEndian(moment, step);
        Span<byte> hash = stackalloc byte[HMACSHA256.HashSizeInBytes];
        HMACSHA256.HashData(_bytes, moment, hash);
        var start = hash[^1] & 0x0F;
        var number = BinaryPrimitives.ReadInt32BigEndian(hash[start..]) & int.MaxValue;
        return LoginDigits.EndOf(number);
    }
}
