namespace Decaps.Application.Reviews;

public static class CorrectionLimit
{
    public const int Daily = 50;

    public static readonly TimeSpan Period = TimeSpan.FromDays(1);
}
