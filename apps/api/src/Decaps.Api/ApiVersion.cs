using System.Reflection;

namespace Decaps.Api;

public static class ApiVersion
{
    public static readonly string Current = typeof(ApiVersion).Assembly
        .GetCustomAttributes<AssemblyInformationalVersionAttribute>().Single().InformationalVersion;
}
