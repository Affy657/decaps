using System.Globalization;
using System.Threading.RateLimiting;
using Decaps.Api.Errors;
using Decaps.Api.Members;
using Microsoft.AspNetCore.RateLimiting;

namespace Decaps.Api;

public static class CallLimits
{
    private static readonly TimeSpan RefillPeriod = TimeSpan.FromSeconds(1);

    private static readonly TokenBucketRateLimiterOptions ForACaller = Allowing(burst: 1_000, perSecond: 5);
    private static readonly TokenBucketRateLimiterOptions ForAnAddress = Allowing(burst: 5_000, perSecond: 50);
    private static readonly TokenBucketRateLimiterOptions ForAServer = Allowing(burst: 20_000, perSecond: 200);

    public static IServiceCollection LimitCalls(this IServiceCollection services) =>
        services.AddRateLimiter(options =>
        {
            options.GlobalLimiter = CreateLimiter();
            options.OnRejected = AskToWaitAsync;
        });

    public static PartitionedRateLimiter<HttpContext> CreateLimiter() =>
        PartitionedRateLimiter.CreateChained(
            Limit(ForACaller, CallerOf),
            Limit(ForAnAddress, context => context.Request.ReadVisitorAddress()),
            Limit(ForAServer, context => context.Request.ReadLastAddress()));

    private static string? CallerOf(HttpContext context) =>
        context.Request.ReadSessionToken()?.Hash() ?? context.Request.ReadVisitorAddress();

    private static PartitionedRateLimiter<HttpContext> Limit(
        TokenBucketRateLimiterOptions limit,
        Func<HttpContext, string?> readKey) =>
        PartitionedRateLimiter.Create<HttpContext, string>(context => readKey(context) is { } key
            ? RateLimitPartition.GetTokenBucketLimiter(key, _ => limit)
            : RateLimitPartition.GetNoLimiter(string.Empty));

    private static TokenBucketRateLimiterOptions Allowing(int burst, int perSecond) => new()
    {
        TokenLimit = burst,
        TokensPerPeriod = perSecond,
        ReplenishmentPeriod = RefillPeriod,
    };

    private static ValueTask AskToWaitAsync(OnRejectedContext rejected, CancellationToken cancellationToken)
    {
        var context = rejected.HttpContext;
        context.Response.Headers.RetryAfter =
            RefillPeriod.TotalSeconds.ToString(CultureInfo.InvariantCulture);
        return new ValueTask(ApiProblems
            .Problem(StatusCodes.Status429TooManyRequests, ErrorCode.TooManyCalls)
            .ExecuteAsync(context));
    }
}
