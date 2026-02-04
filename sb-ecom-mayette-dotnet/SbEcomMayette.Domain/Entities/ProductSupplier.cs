namespace SbEcomMayette.Domain.Entities;

public class ProductSupplier
{
    public long Id { get; set; }

    public decimal UnitCost { get; set; }

    public bool IsPreferred { get; set; } = false;

    // Navigation properties
    public long ProductId { get; set; }
    public virtual Product Product { get; set; } = null!;

    public long SupplierId { get; set; }
    public virtual Supplier Supplier { get; set; } = null!;
}
