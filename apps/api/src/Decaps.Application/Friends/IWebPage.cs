namespace Decaps.Application.Friends;

public interface IWebPage
{
    Task<WebPage> ReadAsync(CancellationToken cancellationToken);
}
