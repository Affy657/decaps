namespace Decaps.Application.CutOuts;

public sealed record OpenedCutOuts(IReadOnlyList<PhotoToCutOut> Photos, Uri? Link);
