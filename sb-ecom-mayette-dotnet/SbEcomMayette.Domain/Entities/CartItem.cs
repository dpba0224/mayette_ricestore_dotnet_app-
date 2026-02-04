namespace SbEcomMayette.Domain.Entities;

public class CartItem
{
    public long CartItemId { get; set; }

    public int Quantity { get; set; }

    public double Discount { get; set; }

    public double ProductPrice { get; set; }

    // Navigation properties
    public long CartId { get; set; }
    public virtual Cart Cart { get; set; } = null!;

    public long ProductId { get; set; }
    public virtual Product Product { get; set; } = null!;
}
