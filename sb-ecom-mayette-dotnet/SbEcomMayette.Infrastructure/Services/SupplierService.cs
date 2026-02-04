using Microsoft.EntityFrameworkCore;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.Common.Exceptions;
using SbEcomMayette.Application.DTOs.Supplier;
using SbEcomMayette.Application.Interfaces;
using SbEcomMayette.Application.Interfaces.Services;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Services;

public class SupplierService : ISupplierService
{
    private readonly IUnitOfWork _unitOfWork;

    public SupplierService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<SupplierDto> CreateSupplierAsync(SupplierDto supplierDto)
    {
        var supplier = new Supplier
        {
            Name = supplierDto.Name,
            ContactPerson = supplierDto.ContactPerson,
            Phone = supplierDto.Phone,
            Email = supplierDto.Email,
            Address = supplierDto.Address
        };

        await _unitOfWork.Suppliers.AddAsync(supplier);
        await _unitOfWork.SaveChangesAsync();

        return MapToDto(supplier);
    }

    public async Task<PagedResponse<SupplierDto>> GetAllSuppliersAsync(int pageNumber, int pageSize, string sortBy, string sortOrder)
    {
        var query = _unitOfWork.Suppliers.Query();

        query = sortOrder.ToLower() == "desc"
            ? query.OrderByDescending(s => EF.Property<object>(s, sortBy))
            : query.OrderBy(s => EF.Property<object>(s, sortBy));

        var totalElements = await query.CountAsync();
        var totalPages = (int)Math.Ceiling(totalElements / (double)pageSize);

        var suppliers = await query
            .Skip(pageNumber * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResponse<SupplierDto>
        {
            Content = suppliers.Select(MapToDto).ToList(),
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalElements = totalElements,
            TotalPages = totalPages,
            IsLastPage = pageNumber >= totalPages - 1
        };
    }

    public async Task<SupplierDto> GetSupplierByIdAsync(long supplierId)
    {
        var supplier = await _unitOfWork.Suppliers.GetByIdAsync(supplierId)
            ?? throw new ResourceNotFoundException("Supplier", "supplierId", supplierId);

        return MapToDto(supplier);
    }

    public async Task<SupplierDto> UpdateSupplierAsync(long supplierId, SupplierDto supplierDto)
    {
        var supplier = await _unitOfWork.Suppliers.GetByIdAsync(supplierId)
            ?? throw new ResourceNotFoundException("Supplier", "supplierId", supplierId);

        supplier.Name = supplierDto.Name;
        supplier.ContactPerson = supplierDto.ContactPerson;
        supplier.Phone = supplierDto.Phone;
        supplier.Email = supplierDto.Email;
        supplier.Address = supplierDto.Address;

        await _unitOfWork.Suppliers.UpdateAsync(supplier);
        await _unitOfWork.SaveChangesAsync();

        return MapToDto(supplier);
    }

    public async Task DeleteSupplierAsync(long supplierId)
    {
        var supplier = await _unitOfWork.Suppliers.GetByIdAsync(supplierId)
            ?? throw new ResourceNotFoundException("Supplier", "supplierId", supplierId);

        await _unitOfWork.Suppliers.DeleteAsync(supplier);
        await _unitOfWork.SaveChangesAsync();
    }

    private static SupplierDto MapToDto(Supplier supplier)
    {
        return new SupplierDto
        {
            SupplierId = supplier.SupplierId,
            Name = supplier.Name,
            ContactPerson = supplier.ContactPerson,
            Phone = supplier.Phone,
            Email = supplier.Email,
            Address = supplier.Address,
            CreatedAt = supplier.CreatedAt,
            UpdatedAt = supplier.UpdatedAt
        };
    }
}
