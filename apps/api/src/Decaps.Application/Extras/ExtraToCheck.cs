using Decaps.Domain.Extras;
using Decaps.Domain.Members;

namespace Decaps.Application.Extras;

public sealed record ExtraToCheck(ExtraAddition Addition, Extra Extra, Member? Member);
