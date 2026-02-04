namespace SbEcomMayette.Application.DTOs.Cart;

public class CartDto
{
    public long CartId { get; set; }
    public double TotalPrice { get; set; }
    public List<CartItemDto> CartItems { get; set; } = new();
}

public class CartItemDto
{
    public long CartItemId { get; set; }
    public int Quantity { get; set; }
    public double Discount { get; set; }
    public double ProductPrice { get; set; }
    public long ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string? ProductImage { get; set; }
}
