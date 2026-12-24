using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Decaps.Api.Health;

public sealed record HealthResponse(HealthStatus Status, string Version);
