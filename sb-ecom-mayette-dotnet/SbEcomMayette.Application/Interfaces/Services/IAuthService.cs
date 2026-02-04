using SbEcomMayette.Application.DTOs.Auth;

namespace SbEcomMayette.Application.Interfaces.Services;

public interface IAuthService
{
    Task<UserInfoResponse> SignInAsync(LoginRequest request);
    Task<UserInfoResponse> SignUpAsync(SignupRequest request);
    Task<UserInfoResponse?> GetCurrentUserAsync();
    Task SignOutAsync();
}
