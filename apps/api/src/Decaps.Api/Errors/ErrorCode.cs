namespace Decaps.Api.Errors;

public enum ErrorCode
{
    Unexpected,
    InvalidGtin,
    InvalidEmail,
    TooManyCodes,
    NoMoreCodesForNow,
    EmailNotSent,
    WrongCode,
    ExpiredCode,
    AdultsOnly,
    InvalidUsername,
    UsernameTaken,
    SignUpExpired,
    NotInvited,
    InvalidPhoto,
    InvalidBeerName,
    UnknownBeer,
    TooManyAdditions,
    UnknownMember,
    CannotFollowYourself,
    CannotReportYourself,
    AdditionsBlocked,
    BeerToCheck,
    InvalidDescription,
    InvalidFavorites,
}
