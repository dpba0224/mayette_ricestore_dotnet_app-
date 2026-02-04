using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Supplier;
using SbEcomMayette.Application.Interfaces.Services;

namespace SbEcomMayette.API.Controllers;

[Route("api/admin/suppliers")]
[ApiController]
[Authorize(Roles = "RoleAdmin")]
public class SupplierController : ControllerBase
{
    private readonly ISupplierService _supplierService;

    public SupplierController(ISupplierService supplierService)
    {
        _supplierService = supplierService;
    }

    [HttpPost]
    public async Task<IActionResult> CreateSupplier([FromBody] SupplierDto supplierDto)
    {
        var result = await _supplierService.CreateSupplierAsync(supplierDto);
        return Ok(ApiResponse<SupplierDto>.Ok(result, "Supplier created successfully"));
    }

    [HttpGet]
    public async Task<IActionResult> GetAllSuppliers(
        [FromQuery] int pageNumber = 0,
        [FromQuery] int pageSize = 20,
        [FromQuery] string sortBy = "SupplierId",
        [FromQuery] string sortOrder = "asc")
    {
        var result = await _supplierService.GetAllSuppliersAsync(pageNumber, pageSize, sortBy, sortOrder);
        return Ok(result);
    }

    [HttpGet("{supplierId}")]
    public async Task<IActionResult> GetSupplierById(long supplierId)
    {
        var result = await _supplierService.GetSupplierByIdAsync(supplierId);
        return Ok(ApiResponse<SupplierDto>.Ok(result));
    }

    [HttpPut("{supplierId}")]
    public async Task<IActionResult> UpdateSupplier(long supplierId, [FromBody] SupplierDto supplierDto)
    {
        var result = await _supplierService.UpdateSupplierAsync(supplierId, supplierDto);
        return Ok(ApiResponse<SupplierDto>.Ok(result, "Supplier updated successfully"));
    }

    [HttpDelete("{supplierId}")]
    public async Task<IActionResult> DeleteSupplier(long supplierId)
    {
        await _supplierService.DeleteSupplierAsync(supplierId);
        return Ok(ApiResponse.Ok("Supplier deleted successfully"));
    }
}
