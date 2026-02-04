using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Inventory;

namespace SbEcomMayette.Application.Interfaces.Services;

public interface IInventoryService
{
    Task<InventoryDto> CreateInventoryAsync(CreateInventoryDto createDto);
    Task<PagedResponse<InventoryDto>> GetAllInventoryAsync(int pageNumber, int pageSize, string sortBy, string sortOrder);
    Task<InventoryDto> GetInventoryByIdAsync(long inventoryId);
    Task<InventoryDto?> GetInventoryByProductIdAsync(long productId);
    Task<InventoryDto> UpdateInventoryAsync(long inventoryId, CreateInventoryDto updateDto);
    Task DeleteInventoryAsync(long inventoryId);
    Task<List<LowStockAlertDto>> GetLowStockAlertsAsync();
    Task<InventoryReportDto> GenerateInventoryReportAsync();
}
