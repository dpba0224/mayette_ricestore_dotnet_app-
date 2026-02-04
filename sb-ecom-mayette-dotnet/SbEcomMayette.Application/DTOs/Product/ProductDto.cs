using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Application.DTOs.Product;

public class ProductDto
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

    public long CategoryId { get; set; }
}
