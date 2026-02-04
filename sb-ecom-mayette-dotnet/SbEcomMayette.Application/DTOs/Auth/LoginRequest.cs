using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Application.DTOs.Auth;

public class LoginRequest
{
    [Required]
    public string UserName { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;
}
