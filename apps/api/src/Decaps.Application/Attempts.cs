namespace Decaps.Application;

public static class Attempts
{
    public const int Most = 20;

    public static async Task<TAnswer> UntilAnsweredAsync<TAnswer>(Func<Task<TAnswer?>> attempt)
        where TAnswer : class
    {
        for (var count = 0; count < Most; count++)
        {
            if (await attempt() is { } answer)
            {
                return answer;
            }
        }

        throw new InvalidOperationException($"No answer after {Most} attempts.");
    }

    public static async Task<TAnswer> UntilAnsweredAsync<TAnswer>(Func<Task<TAnswer?>> attempt)
        where TAnswer : struct =>
        (TAnswer)await UntilAnsweredAsync<object>(async () => await attempt());
}
