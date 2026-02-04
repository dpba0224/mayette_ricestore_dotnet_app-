using SbEcomMayette.Domain.Common;

namespace SbEcomMayette.Domain.Entities;

public class Inventory : BaseAuditableEntity
{
    public long InventoryId { get; set; }

    public int QuantityOnHand { get; set; } = 0;

    public int QuantityReserved { get; set; } = 0;

    public int ReorderLevel { get; set; } = 10;

    public decimal UnitCost { get; set; }

    // Navigation properties
    public long ProductId { get; set; }
    public virtual Product Product { get; set; } = null!;

    public long? BatchId { get; set; }
    public virtual InventoryBatch? Batch { get; set; }

    public virtual ICollection<InventoryTransaction> Transactions { get; set; } = new List<InventoryTransaction>();

    // Helper methods
    public int GetAvailableQuantity() => QuantityOnHand - QuantityReserved;

    public bool IsLowStock() => QuantityOnHand <= ReorderLevel;
}
