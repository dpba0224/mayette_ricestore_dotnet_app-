using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Auth;
using SbEcomMayette.Application.Interfaces.Services;

namespace SbEcomMayette.API.Controllers;

[Route("api/auth")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("signin")]
    public async Task<IActionResult> SignIn([FromBody] LoginRequest request)
    {
        var result = await _authService.SignInAsync(request);
        return Ok(ApiResponse<UserInfoResponse>.Ok(result, "Login successful"));
    }

    [HttpPost("signup")]
    public async Task<IActionResult> SignUp([FromBody] SignupRequest request)
    {
        var result = await _authService.SignUpAsync(request);
        return Ok(ApiResponse<UserInfoResponse>.Ok(result, "User registered successfully"));
    }

    [Authorize]
    [HttpGet("user")]
    public async Task<IActionResult> GetCurrentUser()
    {
        var user = await _authService.GetCurrentUserAsync();
        if (user == null)
        {
            return Unauthorized(ApiResponse.Fail("User not found"));
        }
        return Ok(ApiResponse<UserInfoResponse>.Ok(user));
    }

    [Authorize]
    [HttpGet("username")]
    public async Task<IActionResult> GetUsername()
    {
        var user = await _authService.GetCurrentUserAsync();
        if (user == null)
        {
            return Unauthorized(ApiResponse.Fail("User not found"));
        }
        return Ok(ApiResponse<string>.Ok(user.UserName));
    }

    [Authorize]
    [HttpPost("signout")]
    public async Task<IActionResult> Logout()
    {
        await _authService.SignOutAsync();
        return Ok(ApiResponse.Ok("Logged out successfully"));
    }
}
