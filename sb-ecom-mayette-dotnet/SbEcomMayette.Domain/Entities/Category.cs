using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Domain.Entities;

public class Category
{
    public long CategoryId { get; set; }

    [Required]
    [MinLength(2)]
    public string CategoryName { get; set; } = string.Empty;

    // Navigation properties
    public virtual ICollection<Product> Products { get; set; } = new List<Product>();
}
