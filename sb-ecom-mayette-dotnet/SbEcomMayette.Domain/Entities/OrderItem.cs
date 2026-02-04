namespace SbEcomMayette.Domain.Entities;

public class OrderItem
{
    public long OrderItemId { get; set; }

    public int Quantity { get; set; }

    public double Discount { get; set; }

    public double OrderedProductPrice { get; set; }

    // Navigation properties
    public long ProductId { get; set; }
    public virtual Product Product { get; set; } = null!;

    public long OrderId { get; set; }
    public virtual Order Order { get; set; } = null!;
}
