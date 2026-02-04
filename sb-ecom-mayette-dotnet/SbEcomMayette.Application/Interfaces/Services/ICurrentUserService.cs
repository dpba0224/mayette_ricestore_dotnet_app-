namespace SbEcomMayette.Application.Interfaces.Services;

public interface ICurrentUserService
{
    long? UserId { get; }
    string? UserName { get; }
    string? Email { get; }
    bool IsAuthenticated { get; }
    bool IsInRole(string role);
}
