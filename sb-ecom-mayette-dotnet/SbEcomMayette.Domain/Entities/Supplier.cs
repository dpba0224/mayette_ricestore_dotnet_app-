using System.ComponentModel.DataAnnotations;
using SbEcomMayette.Domain.Common;

namespace SbEcomMayette.Domain.Entities;

public class Supplier : BaseAuditableEntity
{
    public long SupplierId { get; set; }

    [Required]
    [MinLength(2)]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? ContactPerson { get; set; }

    [MaxLength(20)]
    public string? Phone { get; set; }

    [MaxLength(100)]
    [EmailAddress]
    public string? Email { get; set; }

    public string? Address { get; set; }

    // Navigation properties
    public virtual ICollection<ProductSupplier> ProductSuppliers { get; set; } = new List<ProductSupplier>();
    public virtual ICollection<PurchaseOrder> PurchaseOrders { get; set; } = new List<PurchaseOrder>();
}
