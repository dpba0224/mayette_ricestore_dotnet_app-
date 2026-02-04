using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Application.DTOs.PurchaseOrder;

public class PurchaseOrderDto
{
    public long PoId { get; set; }
    public string PoNumber { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
    public DateTime? ExpectedDeliveryDate { get; set; }
    public DateTime? ReceivedDate { get; set; }
    public decimal TotalAmount { get; set; }
    public string? Notes { get; set; }
    public long SupplierId { get; set; }
    public string SupplierName { get; set; } = string.Empty;
    public string? CreatedByUserName { get; set; }
    public string? ApprovedByUserName { get; set; }
    public List<PurchaseOrderItemDto> Items { get; set; } = new();
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class PurchaseOrderItemDto
{
    public long PoItemId { get; set; }
    public int QuantityOrdered { get; set; }
    public int QuantityReceived { get; set; }
    public decimal UnitCost { get; set; }
    public decimal TotalCost { get; set; }
    public long ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
}

public class CreatePurchaseOrderDto
{
    [Required]
    public long SupplierId { get; set; }

    public DateTime? ExpectedDeliveryDate { get; set; }

    public string? Notes { get; set; }

    [Required]
    [MinLength(1)]
    public List<CreatePurchaseOrderItemDto> Items { get; set; } = new();
}

public class CreatePurchaseOrderItemDto
{
    [Required]
    public long ProductId { get; set; }

    [Required]
    [Range(1, int.MaxValue)]
    public int QuantityOrdered { get; set; }

    [Required]
    [Range(0.01, double.MaxValue)]
    public decimal UnitCost { get; set; }
}

public class UpdatePurchaseOrderStatusDto
{
    [Required]
    public string Status { get; set; } = string.Empty;
}

public class ReceivePurchaseOrderDto
{
    public List<ReceivePurchaseOrderItemDto> Items { get; set; } = new();
}

public class ReceivePurchaseOrderItemDto
{
    public long PoItemId { get; set; }
    public int QuantityReceived { get; set; }
}
