namespace SbEcomMayette.Domain.Entities;

public class PurchaseOrderItem
{
    public long PoItemId { get; set; }

    public int QuantityOrdered { get; set; }

    public int QuantityReceived { get; set; } = 0;

    public decimal UnitCost { get; set; }

    public decimal TotalCost { get; set; }

    // Navigation properties
    public long PoId { get; set; }
    public virtual PurchaseOrder PurchaseOrder { get; set; } = null!;

    public long ProductId { get; set; }
    public virtual Product Product { get; set; } = null!;

    // Helper methods
    public bool IsFullyReceived() => QuantityReceived >= QuantityOrdered;

    public int GetRemainingQuantity() => QuantityOrdered - QuantityReceived;

    public void CalculateTotalCost()
    {
        TotalCost = UnitCost * QuantityOrdered;
    }
}
