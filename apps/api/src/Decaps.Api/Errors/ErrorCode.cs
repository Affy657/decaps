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
    UnknownMember,
    CannotFollowYourself,
}
