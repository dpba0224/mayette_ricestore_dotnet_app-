using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Application.DTOs.Auth;

public class SignupRequest
{
    [Required]
    [MaxLength(20)]
    public string UserName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(50)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(6)]
    public string Password { get; set; } = string.Empty;

    public HashSet<string> Roles { get; set; } = new();
}
