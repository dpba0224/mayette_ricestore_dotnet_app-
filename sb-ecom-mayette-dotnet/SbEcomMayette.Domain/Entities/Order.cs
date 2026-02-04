using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Domain.Entities;

public class Order
{
    public long OrderId { get; set; }

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    public DateTime OrderDate { get; set; }

    public double TotalAmount { get; set; }

    public string OrderStatus { get; set; } = string.Empty;

    // Navigation properties
    public long? PaymentId { get; set; }
    public virtual Payment? Payment { get; set; }

    public long AddressId { get; set; }
    public virtual Address Address { get; set; } = null!;

    public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
