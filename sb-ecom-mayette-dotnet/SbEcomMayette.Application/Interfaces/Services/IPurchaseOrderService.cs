using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.PurchaseOrder;

namespace SbEcomMayette.Application.Interfaces.Services;

public interface IPurchaseOrderService
{
    Task<PurchaseOrderDto> CreatePurchaseOrderAsync(CreatePurchaseOrderDto createDto);
    Task<PagedResponse<PurchaseOrderDto>> GetAllPurchaseOrdersAsync(int pageNumber, int pageSize, string sortBy, string sortOrder);
    Task<PurchaseOrderDto> GetPurchaseOrderByIdAsync(long poId);
    Task<PurchaseOrderDto> UpdatePurchaseOrderStatusAsync(long poId, UpdatePurchaseOrderStatusDto statusDto);
    Task<PurchaseOrderDto> ReceivePurchaseOrderAsync(long poId, ReceivePurchaseOrderDto receiveDto);
    Task DeletePurchaseOrderAsync(long poId);
}
