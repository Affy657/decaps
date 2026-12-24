using System.Globalization;
using Decaps.Domain.Beers;
using Decaps.Domain.Collections;
using Decaps.Domain.Members;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal static class DomainValues
{
    public const int HashLength = 64;

    private const int EnumLength = 120;
    private const int GtinLength = 14;

    public static void StoreDomainValues(this ModelConfigurationBuilder model)
    {
        model.Properties<Enum>().HaveConversion<string>().HaveMaxLength(EnumLength);
        model.Properties<Gtin>().HaveConversion<GtinConverter>().HaveMaxLength(GtinLength);
        model.Properties<Username>().HaveConversion<UsernameConverter>().HaveMaxLength(Username.MaximumLength);
        model.Properties<EmailHash>().HaveConversion<EmailHashConverter>().HaveMaxLength(HashLength);
        model.Properties<ScreenHash>().HaveConversion<ScreenHashConverter>().HaveMaxLength(ScreenHash.Length);
        model.Properties<BeerId>().HaveConversion<BeerIdConverter>();
        model.Properties<MemberId>().HaveConversion<MemberIdConverter>();
        model.Properties<LoginCodeId>().HaveConversion<LoginCodeIdConverter>();
        model.Properties<ScanId>().HaveConversion<ScanIdConverter>();
        model.Properties<Rating>().HaveConversion<RatingConverter>().HavePrecision(2, 1);
    }

    private static InvalidOperationException Corrupted(string kind, string value) =>
        new($"Invalid {kind} in database: {value}");

    private sealed class GtinConverter() : ValueConverter<Gtin, string>(gtin => gtin.Value, value => ToGtin(value))
    {
        private static Gtin ToGtin(string value) =>
            Gtin.TryCreate(value, out var gtin) ? gtin : throw Corrupted("GTIN", value);
    }

    private sealed class UsernameConverter()
        : ValueConverter<Username, string>(username => username.Value, value => ToUsername(value))
    {
        private static Username ToUsername(string value) =>
            Username.TryCreate(value, out var username) ? username : throw Corrupted("username", value);
    }

    private sealed class BeerIdConverter() : ValueConverter<BeerId, Guid>(id => id.Value, value => new BeerId(value));

    private sealed class MemberIdConverter() : ValueConverter<MemberId, Guid>(id => id.Value, value => new MemberId(value));

    private sealed class LoginCodeIdConverter()
        : ValueConverter<LoginCodeId, Guid>(id => id.Value, value => new LoginCodeId(value));

    private sealed class EmailHashConverter()
        : ValueConverter<EmailHash, string>(hash => hash.Value, value => new EmailHash(value));

    private sealed class ScreenHashConverter()
        : ValueConverter<ScreenHash, string>(hash => hash.Value, value => ScreenHash.Restore(value));

    private sealed class ScanIdConverter() : ValueConverter<ScanId, Guid>(id => id.Value, value => new ScanId(value));

    private sealed class RatingConverter() : ValueConverter<Rating, decimal>(rating => rating.Stars, value => ToRating(value))
    {
        private static Rating ToRating(decimal value) =>
            Rating.TryCreate(value, out var rating)
                ? rating
                : throw Corrupted("rating", value.ToString(CultureInfo.InvariantCulture));
    }
}
