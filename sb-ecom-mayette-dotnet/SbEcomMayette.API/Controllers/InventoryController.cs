using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Inventory;
using SbEcomMayette.Application.Interfaces.Services;

namespace SbEcomMayette.API.Controllers;

[Route("api/admin/inventory")]
[ApiController]
[Authorize(Roles = "RoleAdmin")]
public class InventoryController : ControllerBase
{
    private readonly IInventoryService _inventoryService;

    public InventoryController(IInventoryService inventoryService)
    {
        _inventoryService = inventoryService;
    }

    [HttpPost]
    public async Task<IActionResult> CreateInventory([FromBody] CreateInventoryDto createDto)
    {
        var result = await _inventoryService.CreateInventoryAsync(createDto);
        return Ok(ApiResponse<InventoryDto>.Ok(result, "Inventory created successfully"));
    }

    [HttpGet]
    public async Task<IActionResult> GetAllInventory(
        [FromQuery] int pageNumber = 0,
        [FromQuery] int pageSize = 20,
        [FromQuery] string sortBy = "InventoryId",
        [FromQuery] string sortOrder = "asc")
    {
        var result = await _inventoryService.GetAllInventoryAsync(pageNumber, pageSize, sortBy, sortOrder);
        return Ok(result);
    }

    [HttpGet("{inventoryId}")]
    public async Task<IActionResult> GetInventoryById(long inventoryId)
    {
        var result = await _inventoryService.GetInventoryByIdAsync(inventoryId);
        return Ok(ApiResponse<InventoryDto>.Ok(result));
    }

    [HttpGet("product/{productId}")]
    public async Task<IActionResult> GetInventoryByProductId(long productId)
    {
        var result = await _inventoryService.GetInventoryByProductIdAsync(productId);
        if (result == null)
        {
            return NotFound(ApiResponse.Fail("No inventory record found for this product"));
        }
        return Ok(ApiResponse<InventoryDto>.Ok(result));
    }

    [HttpPut("{inventoryId}")]
    public async Task<IActionResult> UpdateInventory(long inventoryId, [FromBody] CreateInventoryDto updateDto)
    {
        var result = await _inventoryService.UpdateInventoryAsync(inventoryId, updateDto);
        return Ok(ApiResponse<InventoryDto>.Ok(result, "Inventory updated successfully"));
    }

    [HttpDelete("{inventoryId}")]
    public async Task<IActionResult> DeleteInventory(long inventoryId)
    {
        await _inventoryService.DeleteInventoryAsync(inventoryId);
        return Ok(ApiResponse.Ok("Inventory deleted successfully"));
    }

    [HttpGet("low-stock")]
    public async Task<IActionResult> GetLowStockAlerts()
    {
        var result = await _inventoryService.GetLowStockAlertsAsync();
        return Ok(ApiResponse<List<LowStockAlertDto>>.Ok(result));
    }

    [HttpGet("report")]
    public async Task<IActionResult> GenerateInventoryReport()
    {
        var result = await _inventoryService.GenerateInventoryReportAsync();
        return Ok(ApiResponse<InventoryReportDto>.Ok(result));
    }
}
