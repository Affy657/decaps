using System.Globalization;
using Decaps.Domain.Additions;
using Decaps.Domain.Assistants;
using Decaps.Domain.Beers;
using Decaps.Domain.Breweries;
using Decaps.Domain.Collections;
using Decaps.Domain.Extras;
using Decaps.Domain.Members;
using Decaps.Domain.Notifications;
using Decaps.Domain.Photos;
using Decaps.Domain.Reviews;
using Decaps.Domain.Series;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Decaps.Infrastructure.Persistence.Configurations;

internal static class DomainValues
{
    public const int HashLength = 64;

    private const int EnumLength = 120;
    public const int GtinLength = 14;
    private const int PhotoNameLength = 32;

    public static void StoreDomainValues(this ModelConfigurationBuilder model)
    {
        model.Properties<Enum>().HaveConversion<string>().HaveMaxLength(EnumLength);
        model.Properties<FactId>().HaveConversion<FactIdConverter>();
        model.Properties<RepairId>().HaveConversion<RepairIdConverter>();
        model.Properties<CodeChallenge>().HaveConversion<CodeChallengeConverter>().HaveMaxLength(CodeChallenge.Length);
        model.Properties<AdditionId>().HaveConversion<AdditionIdConverter>();
        model.Properties<ChangeRequestId>().HaveConversion<ChangeRequestIdConverter>();
        model.Properties<CodeClaimId>().HaveConversion<CodeClaimIdConverter>();
        model.Properties<ReportId>().HaveConversion<ReportIdConverter>();
        model.Properties<ReceivedNotificationId>().HaveConversion<ReceivedNotificationIdConverter>();
        model.Properties<StrikeId>().HaveConversion<StrikeIdConverter>();
        model.Properties<FeedbackId>().HaveConversion<FeedbackIdConverter>();
        model.Properties<FeedbackText>()
            .HaveConversion<FeedbackTextConverter>()
            .HaveMaxLength(FeedbackText.MaximumLength);
        model.Properties<BeerName>().HaveConversion<BeerNameConverter>().HaveMaxLength(BeerName.MaximumLength);
        model.Properties<BeerText>().HaveConversion<BeerTextConverter>().HaveMaxLength(BeerText.MaximumLength);
        model.Properties<PhotoName>().HaveConversion<PhotoNameConverter>().HaveMaxLength(PhotoNameLength);
        model.Properties<Gtin>().HaveConversion<GtinConverter>().HaveMaxLength(GtinLength);
        model.Properties<Username>().HaveConversion<UsernameConverter>().HaveMaxLength(Username.MaximumLength);
        model.Properties<ProfileDescription>()
            .HaveConversion<ProfileDescriptionConverter>()
            .HaveMaxLength(ProfileDescription.MaximumLength);
        model.Properties<EmailHash>().HaveConversion<EmailHashConverter>().HaveMaxLength(HashLength);
        model.Properties<VisitorHash>().HaveConversion<VisitorHashConverter>().HaveMaxLength(HashLength);
        model.Properties<ScreenHash>().HaveConversion<ScreenHashConverter>().HaveMaxLength(ScreenHash.Length);
        model.Properties<PushAddress>().HaveConversion<PushAddressConverter>().HaveMaxLength(PushAddress.MaximumLength);
        model.Properties<StoryText>().HaveConversion<StoryTextConverter>().HaveMaxLength(StoryText.MaximumLength);
        model.Properties<SeriesId>().HaveConversion<SeriesIdConverter>();
        model.Properties<SeriesName>().HaveConversion<SeriesNameConverter>().HaveMaxLength(SeriesName.MaximumLength);
        model.Properties<BreweryId>().HaveConversion<BreweryIdConverter>();
        model.Properties<BeerId>().HaveConversion<BeerIdConverter>();
        model.Properties<ExtraId>().HaveConversion<ExtraIdConverter>();
        model.Properties<ExtraAdditionId>().HaveConversion<ExtraAdditionIdConverter>();
        model.Properties<MemberId>().HaveConversion<MemberIdConverter>();
        model.Properties<LoginCodeId>().HaveConversion<LoginCodeIdConverter>();
        model.Properties<PasskeyId>().HaveConversion<PasskeyIdConverter>();
        model.Properties<CredentialId>()
            .HaveConversion<CredentialIdConverter>()
            .HaveMaxLength(CredentialId.MaximumLength);
        model.Properties<SignInAlertId>().HaveConversion<SignInAlertIdConverter>();
        model.Properties<ScanId>().HaveConversion<ScanIdConverter>();
        model.Properties<Rating>().HaveConversion<RatingConverter>().HavePrecision(2, 1);
        model.Properties<Intensity>().HaveConversion<IntensityConverter>();
    }

    private static InvalidOperationException Corrupted(string kind, string value) =>
        new($"Invalid {kind} in database: {value}");

    internal sealed class GtinConverter() : ValueConverter<Gtin, string>(gtin => gtin.Value, value => ToGtin(value))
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

    private sealed class ProfileDescriptionConverter()
        : ValueConverter<ProfileDescription, string>(description => description.Value, value => ToDescription(value))
    {
        private static ProfileDescription ToDescription(string value) =>
            ProfileDescription.TryCreate(value, out var description)
                ? description
                : throw Corrupted("profile description", value);
    }

    private sealed class FeedbackTextConverter()
        : ValueConverter<FeedbackText, string>(text => text.Value, value => ToFeedbackText(value))
    {
        private static FeedbackText ToFeedbackText(string value) =>
            FeedbackText.TryCreate(value, out var text) ? text : throw Corrupted("feedback", value);
    }

    private sealed class BeerNameConverter() : ValueConverter<BeerName, string>(name => name.Value, value => ToBeerName(value))
    {
        private static BeerName ToBeerName(string value) =>
            BeerName.TryCreate(value, out var name) ? name : throw Corrupted("beer name", value);
    }

    private sealed class BeerTextConverter() : ValueConverter<BeerText, string>(text => text.Value, value => ToBeerText(value))
    {
        private static BeerText ToBeerText(string value) =>
            BeerText.TryCreate(value, out var text) ? text : throw Corrupted("beer text", value);
    }

    private sealed class StoryTextConverter()
        : ValueConverter<StoryText, string>(text => text.Value, value => ToStoryText(value))
    {
        private static StoryText ToStoryText(string value) =>
            StoryText.TryCreate(value, out var text) ? text : throw Corrupted("story", value);
    }

    private sealed class SeriesNameConverter()
        : ValueConverter<SeriesName, string>(name => name.Value, value => ToSeriesName(value))
    {
        private static SeriesName ToSeriesName(string value) =>
            SeriesName.TryCreate(value, out var name) ? name : throw Corrupted("series", value);
    }

    private sealed class PhotoNameConverter()
        : ValueConverter<PhotoName, string>(name => name.Value, value => new PhotoName(value));

    private sealed class PushAddressConverter()
        : ValueConverter<PushAddress, string>(address => address.Value, value => ToPushAddress(value))
    {
        private static PushAddress ToPushAddress(string value) =>
            PushAddress.TryCreate(value, out var address) ? address : throw Corrupted("push address", value);
    }

    private sealed class CodeChallengeConverter()
        : ValueConverter<CodeChallenge, string>(challenge => challenge.Value, value => ToCodeChallenge(value))
    {
        private static CodeChallenge ToCodeChallenge(string value) =>
            CodeChallenge.TryCreate(value, out var challenge) ? challenge : throw Corrupted("code challenge", value);
    }

    private sealed class FactIdConverter() : ValueConverter<FactId, Guid>(id => id.Value, value => new FactId(value));

    private sealed class RepairIdConverter() : ValueConverter<RepairId, Guid>(id => id.Value, value => new RepairId(value));

    private sealed class AdditionIdConverter()
        : ValueConverter<AdditionId, Guid>(id => id.Value, value => new AdditionId(value));

    private sealed class ChangeRequestIdConverter()
        : ValueConverter<ChangeRequestId, Guid>(id => id.Value, value => new ChangeRequestId(value));

    private sealed class CodeClaimIdConverter()
        : ValueConverter<CodeClaimId, Guid>(id => id.Value, value => new CodeClaimId(value));

    private sealed class ReportIdConverter() : ValueConverter<ReportId, Guid>(id => id.Value, value => new ReportId(value));

    private sealed class ReceivedNotificationIdConverter()
        : ValueConverter<ReceivedNotificationId, Guid>(id => id.Value, value => new ReceivedNotificationId(value));

    private sealed class StrikeIdConverter() : ValueConverter<StrikeId, Guid>(id => id.Value, value => new StrikeId(value));

    private sealed class FeedbackIdConverter()
        : ValueConverter<FeedbackId, Guid>(id => id.Value, value => new FeedbackId(value));

    private sealed class BeerIdConverter() : ValueConverter<BeerId, Guid>(id => id.Value, value => new BeerId(value));

    private sealed class ExtraIdConverter() : ValueConverter<ExtraId, Guid>(id => id.Value, value => new ExtraId(value));

    private sealed class ExtraAdditionIdConverter()
        : ValueConverter<ExtraAdditionId, Guid>(id => id.Value, value => new ExtraAdditionId(value));

    private sealed class BreweryIdConverter()
        : ValueConverter<BreweryId, Guid>(id => id.Value, value => new BreweryId(value));

    private sealed class SeriesIdConverter() : ValueConverter<SeriesId, Guid>(id => id.Value, value => new SeriesId(value));

    private sealed class MemberIdConverter() : ValueConverter<MemberId, Guid>(id => id.Value, value => new MemberId(value));

    private sealed class LoginCodeIdConverter()
        : ValueConverter<LoginCodeId, Guid>(id => id.Value, value => new LoginCodeId(value));

    private sealed class PasskeyIdConverter()
        : ValueConverter<PasskeyId, Guid>(id => id.Value, value => new PasskeyId(value));

    private sealed class CredentialIdConverter()
        : ValueConverter<CredentialId, string>(credential => credential.Value, value => ToCredentialId(value))
    {
        private static CredentialId ToCredentialId(string value) =>
            CredentialId.TryCreate(value, out var credential) ? credential : throw Corrupted("credential", value);
    }

    private sealed class SignInAlertIdConverter()
        : ValueConverter<SignInAlertId, Guid>(id => id.Value, value => new SignInAlertId(value));

    private sealed class EmailHashConverter()
        : ValueConverter<EmailHash, string>(hash => hash.Value, value => new EmailHash(value));

    private sealed class VisitorHashConverter()
        : ValueConverter<VisitorHash, string>(hash => hash.Value, value => new VisitorHash(value));

    private sealed class ScreenHashConverter()
        : ValueConverter<ScreenHash, string>(hash => hash.Value, value => ScreenHash.Restore(value));

    private sealed class ScanIdConverter() : ValueConverter<ScanId, Guid>(id => id.Value, value => new ScanId(value));

    private sealed class IntensityConverter() : ValueConverter<Intensity, short>(intensity => (short)intensity.Level, value => ToIntensity(value))
    {
        private static Intensity ToIntensity(short value) =>
            Intensity.TryCreate(value, out var intensity)
                ? intensity
                : throw Corrupted("intensity", value.ToString(CultureInfo.InvariantCulture));
    }

    private sealed class RatingConverter() : ValueConverter<Rating, decimal>(rating => rating.Stars, value => ToRating(value))
    {
        private static Rating ToRating(decimal value) =>
            Rating.TryCreate(value, out var rating)
                ? rating
                : throw Corrupted("rating", value.ToString(CultureInfo.InvariantCulture));
    }
}
