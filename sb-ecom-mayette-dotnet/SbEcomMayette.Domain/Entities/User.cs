using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Domain.Entities;

public class User
{
    public long UserId { get; set; }

    [Required]
    [MaxLength(20)]
    public string UserName { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(120)]
    public string Password { get; set; } = string.Empty;

    // Navigation properties
    public virtual ICollection<Role> Roles { get; set; } = new HashSet<Role>();
    public virtual ICollection<Address> Addresses { get; set; } = new List<Address>();
    public virtual Cart? Cart { get; set; }

    public User() { }

    public User(string userName, string email, string password)
    {
        UserName = userName;
        Email = email;
        Password = password;
    }
}
