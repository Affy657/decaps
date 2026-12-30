namespace Decaps.Domain.Members;

public readonly record struct LoginCodeOrigin(ScreenHash? Screen, VisitorHash? Visitor);
