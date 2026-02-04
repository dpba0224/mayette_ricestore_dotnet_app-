namespace SbEcomMayette.Domain.Entities;

public class Cart
{
    public long CartId { get; set; }

    public double TotalPrice { get; set; } = 0.0;

    // Navigation properties
    public long UserId { get; set; }
    public virtual User User { get; set; } = null!;

    public virtual ICollection<CartItem> CartItems { get; set; } = new List<CartItem>();
}
