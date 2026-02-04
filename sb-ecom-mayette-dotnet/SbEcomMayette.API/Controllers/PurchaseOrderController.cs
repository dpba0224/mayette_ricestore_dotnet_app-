using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.PurchaseOrder;
using SbEcomMayette.Application.Interfaces.Services;

namespace SbEcomMayette.API.Controllers;

[Route("api/admin/purchase-orders")]
[ApiController]
[Authorize(Roles = "RoleAdmin")]
public class PurchaseOrderController : ControllerBase
{
    private readonly IPurchaseOrderService _purchaseOrderService;

    public PurchaseOrderController(IPurchaseOrderService purchaseOrderService)
    {
        _purchaseOrderService = purchaseOrderService;
    }

    [HttpPost]
    public async Task<IActionResult> CreatePurchaseOrder([FromBody] CreatePurchaseOrderDto createDto)
    {
        var result = await _purchaseOrderService.CreatePurchaseOrderAsync(createDto);
        return Ok(ApiResponse<PurchaseOrderDto>.Ok(result, "Purchase order created successfully"));
    }

    [HttpGet]
    public async Task<IActionResult> GetAllPurchaseOrders(
        [FromQuery] int pageNumber = 0,
        [FromQuery] int pageSize = 20,
        [FromQuery] string sortBy = "PoId",
        [FromQuery] string sortOrder = "desc")
    {
        var result = await _purchaseOrderService.GetAllPurchaseOrdersAsync(pageNumber, pageSize, sortBy, sortOrder);
        return Ok(result);
    }

    [HttpGet("{poId}")]
    public async Task<IActionResult> GetPurchaseOrderById(long poId)
    {
        var result = await _purchaseOrderService.GetPurchaseOrderByIdAsync(poId);
        return Ok(ApiResponse<PurchaseOrderDto>.Ok(result));
    }

    [HttpPut("{poId}/status")]
    public async Task<IActionResult> UpdatePurchaseOrderStatus(long poId, [FromBody] UpdatePurchaseOrderStatusDto statusDto)
    {
        var result = await _purchaseOrderService.UpdatePurchaseOrderStatusAsync(poId, statusDto);
        return Ok(ApiResponse<PurchaseOrderDto>.Ok(result, "Purchase order status updated"));
    }

    [HttpPost("{poId}/receive")]
    public async Task<IActionResult> ReceivePurchaseOrder(long poId, [FromBody] ReceivePurchaseOrderDto receiveDto)
    {
        var result = await _purchaseOrderService.ReceivePurchaseOrderAsync(poId, receiveDto);
        return Ok(ApiResponse<PurchaseOrderDto>.Ok(result, "Purchase order items received"));
    }

    [HttpDelete("{poId}")]
    public async Task<IActionResult> DeletePurchaseOrder(long poId)
    {
        await _purchaseOrderService.DeletePurchaseOrderAsync(poId);
        return Ok(ApiResponse.Ok("Purchase order deleted successfully"));
    }
}
