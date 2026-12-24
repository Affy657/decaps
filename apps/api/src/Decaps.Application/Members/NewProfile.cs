using Decaps.Domain.Members;

namespace Decaps.Application.Members;

public sealed record NewProfile(Username Username, BadgeColor BadgeColor, MemberLanguage Language);
