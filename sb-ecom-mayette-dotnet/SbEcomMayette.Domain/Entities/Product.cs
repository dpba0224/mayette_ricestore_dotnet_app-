using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Domain.Entities;

public class Product
{
    public long ProductId { get; set; }

    [Required]
    [MinLength(3)]
    public string ProductName { get; set; } = string.Empty;

    [Required]
    [MinLength(6)]
    public string Description { get; set; } = string.Empty;

    public string? Image { get; set; }

    public int Quantity { get; set; }

    public double Price { get; set; }

    public double Discount { get; set; }

    public double DiscountedPrice { get; set; }

    // Navigation properties
    public long CategoryId { get; set; }
    public virtual Category Category { get; set; } = null!;

    public long? SellerId { get; set; }

    public virtual ICollection<CartItem> CartItems { get; set; } = new List<CartItem>();
}
