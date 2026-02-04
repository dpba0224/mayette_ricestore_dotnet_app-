using SbEcomMayette.Domain.Enums;

namespace SbEcomMayette.Domain.Entities;

public class InventoryTransaction
{
    public long TransactionId { get; set; }

    public TransactionType TransactionType { get; set; }

    public int Quantity { get; set; }

    public string? ReferenceType { get; set; }

    public long? ReferenceId { get; set; }

    public string? Reason { get; set; }

    public DateTime TransactionDate { get; set; }

    // Navigation properties
    public long? InventoryId { get; set; }
    public virtual Inventory? Inventory { get; set; }

    public long ProductId { get; set; }
    public virtual Product Product { get; set; } = null!;

    public long? PerformedById { get; set; }
    public virtual User? PerformedBy { get; set; }
}
