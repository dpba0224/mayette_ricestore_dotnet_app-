using System.ComponentModel.DataAnnotations;
using SbEcomMayette.Domain.Common;
using SbEcomMayette.Domain.Enums;

namespace SbEcomMayette.Domain.Entities;

public class PurchaseOrder : BaseAuditableEntity
{
    public long PoId { get; set; }

    [Required]
    public string PoNumber { get; set; } = string.Empty;

    public PurchaseOrderStatus Status { get; set; } = PurchaseOrderStatus.Draft;

    public DateTime OrderDate { get; set; }

    public DateTime? ExpectedDeliveryDate { get; set; }

    public DateTime? ReceivedDate { get; set; }

    public decimal TotalAmount { get; set; } = 0;

    public string? Notes { get; set; }

    // Navigation properties
    public long SupplierId { get; set; }
    public virtual Supplier Supplier { get; set; } = null!;

    public long? CreatedById { get; set; }
    public virtual User? CreatedBy { get; set; }

    public long? ApprovedById { get; set; }
    public virtual User? ApprovedBy { get; set; }

    public virtual ICollection<PurchaseOrderItem> Items { get; set; } = new List<PurchaseOrderItem>();

    // Helper method
    public void CalculateTotalAmount()
    {
        TotalAmount = Items.Sum(item => item.TotalCost);
    }
}
