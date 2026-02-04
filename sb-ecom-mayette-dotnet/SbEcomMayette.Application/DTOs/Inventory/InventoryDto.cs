namespace SbEcomMayette.Application.DTOs.Inventory;

public class InventoryDto
{
    public long InventoryId { get; set; }
    public int QuantityOnHand { get; set; }
    public int QuantityReserved { get; set; }
    public int ReorderLevel { get; set; }
    public decimal UnitCost { get; set; }
    public int AvailableQuantity { get; set; }
    public bool IsLowStock { get; set; }
    public long ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public long? BatchId { get; set; }
    public string? BatchNumber { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateInventoryDto
{
    public int QuantityOnHand { get; set; }
    public int QuantityReserved { get; set; }
    public int ReorderLevel { get; set; } = 10;
    public decimal UnitCost { get; set; }
    public long ProductId { get; set; }
    public long? BatchId { get; set; }
}

public class InventoryBatchDto
{
    public long BatchId { get; set; }
    public string BatchNumber { get; set; } = string.Empty;
    public DateTime? ManufacturingDate { get; set; }
    public DateTime? ExpirationDate { get; set; }
    public long CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class InventoryTransactionDto
{
    public long TransactionId { get; set; }
    public string TransactionType { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public string? ReferenceType { get; set; }
    public long? ReferenceId { get; set; }
    public string? Reason { get; set; }
    public DateTime TransactionDate { get; set; }
    public long ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
}

public class LowStockAlertDto
{
    public long InventoryId { get; set; }
    public long ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public int QuantityOnHand { get; set; }
    public int ReorderLevel { get; set; }
    public int QuantityNeeded { get; set; }
}

public class InventoryReportDto
{
    public DateTime GeneratedAt { get; set; }
    public int TotalProducts { get; set; }
    public int TotalQuantity { get; set; }
    public decimal TotalValue { get; set; }
    public int LowStockCount { get; set; }
    public List<LowStockAlertDto> LowStockItems { get; set; } = new();
}
