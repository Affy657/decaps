using System.Net.Mime;
using System.Text.Json;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Decaps.Api.Errors;

public static class ApiProblems
{
    private static readonly string CodeField = JsonNamingPolicy.CamelCase.ConvertName(nameof(ApiProblem.Code));

    public static IServiceCollection AddApiProblems(this IServiceCollection services) =>
        services
            .Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = false)
            .AddProblemDetails(options => options.CustomizeProblemDetails = context =>
            {
                if (context.ProblemDetails is not ApiProblem)
                {
                    context.ProblemDetails.Extensions.TryAdd(CodeField, ErrorCode.Unexpected);
                }
            });

    public static RouteHandlerBuilder ProducesApiProblem(this RouteHandlerBuilder route, int status) =>
        route.Produces<ApiProblem>(status, MediaTypeNames.Application.ProblemJson);

    public static ProblemHttpResult Problem(int status, ErrorCode code) =>
        TypedResults.Problem(new ApiProblem { Status = status, Code = code });
}
