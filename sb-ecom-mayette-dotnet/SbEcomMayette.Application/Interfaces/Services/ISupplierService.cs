using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Supplier;

namespace SbEcomMayette.Application.Interfaces.Services;

public interface ISupplierService
{
    Task<SupplierDto> CreateSupplierAsync(SupplierDto supplierDto);
    Task<PagedResponse<SupplierDto>> GetAllSuppliersAsync(int pageNumber, int pageSize, string sortBy, string sortOrder);
    Task<SupplierDto> GetSupplierByIdAsync(long supplierId);
    Task<SupplierDto> UpdateSupplierAsync(long supplierId, SupplierDto supplierDto);
    Task DeleteSupplierAsync(long supplierId);
}
