using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Domain.Entities;

public class InventoryBatch
{
    public long BatchId { get; set; }

    [Required]
    public string BatchNumber { get; set; } = string.Empty;

    public DateTime? ManufacturingDate { get; set; }

    public DateTime? ExpirationDate { get; set; }

    public DateTime CreatedAt { get; set; }

    // Navigation properties
    public long CategoryId { get; set; }
    public virtual Category Category { get; set; } = null!;

    public virtual ICollection<Inventory> InventoryRecords { get; set; } = new List<Inventory>();
}
