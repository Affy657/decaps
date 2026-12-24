using Microsoft.AspNetCore.Mvc;

namespace Decaps.Api.Errors;

public sealed class ApiProblem : ProblemDetails
{
    public required ErrorCode Code { get; init; }
}
