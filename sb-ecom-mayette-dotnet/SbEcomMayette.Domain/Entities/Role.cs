using SbEcomMayette.Domain.Enums;

namespace SbEcomMayette.Domain.Entities;

public class Role
{
    public int RoleId { get; set; }
    public AppRole RoleName { get; set; }

    // Navigation properties
    public virtual ICollection<User> Users { get; set; } = new List<User>();

    public Role() { }

    public Role(AppRole roleName)
    {
        RoleName = roleName;
    }
}
