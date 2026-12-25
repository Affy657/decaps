using System.Diagnostics;

namespace Decaps.Api.IntegrationTests;

internal static class CommandLine
{
    private const string TestProject = "../../..";
    private const string Projects = "../../src";

    private static readonly TimeSpan LongestRun = TimeSpan.FromSeconds(30);

    public static async Task<(int ExitCode, string Output, string Error)> RunAsync(
        string project,
        string[] arguments,
        string connectionString,
        string? environment = null,
        string? errorTracking = null,
        string? photoBucket = null,
        string? emailHashKey = null)
    {
        var start = new ProcessStartInfo("dotnet", [AssemblyOf(project), .. arguments])
        {
            RedirectStandardError = true,
            RedirectStandardOutput = true,
        };
        start.Environment["ConnectionStrings__Decaps"] = connectionString;
        start.Environment["DOTNET_ENVIRONMENT"] = environment;
        start.Environment["Sentry__Dsn"] = errorTracking;
        start.Environment["Photos__Bucket"] = photoBucket;
        start.Environment["Auth__EmailHashKey"] = emailHashKey;

        using var process = Process.Start(start) ?? throw new InvalidOperationException("The command did not start.");
        using var deadline = CancellationTokenSource.CreateLinkedTokenSource(TestContext.Current.CancellationToken);
        deadline.CancelAfter(LongestRun);
        try
        {
            var output = process.StandardOutput.ReadToEndAsync(deadline.Token);
            var error = process.StandardError.ReadToEndAsync(deadline.Token);
            await process.WaitForExitAsync(deadline.Token);
            return (process.ExitCode, await output, await error);
        }
        finally
        {
            process.Kill(entireProcessTree: true);
        }
    }

    private static string AssemblyOf(string project)
    {
        var testProject = Path.GetFullPath(TestProject, AppContext.BaseDirectory);
        var buildOutput = Path.GetRelativePath(testProject, AppContext.BaseDirectory);
        return Path.GetFullPath(Path.Combine(Projects, project, buildOutput, $"{project}.dll"), testProject);
    }
}
