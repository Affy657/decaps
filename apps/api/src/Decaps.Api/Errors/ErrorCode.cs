namespace Decaps.Api.Errors;

public enum ErrorCode
{
    Unexpected,
    InvalidGtin,
    UnknownGtin,
    InvalidEmail,
    TooManyCodes,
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
    AdditionsBlocked,
    BeerToCheck,
    InvalidDescription,
    InvalidFavorites,
}
