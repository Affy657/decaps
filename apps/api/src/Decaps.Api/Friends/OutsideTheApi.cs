namespace Decaps.Api.Friends;

public sealed class OutsideTheApi : IRouteConstraint
{
    public const string Name = "outsideTheApi";

    public bool Match(
        HttpContext? httpContext,
        IRouter? route,
        string routeKey,
        RouteValueDictionary values,
        RouteDirection routeDirection) =>
        httpContext is { Request.PathBase.HasValue: false };
}
