using Microsoft.EntityFrameworkCore;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.Common.Exceptions;
using SbEcomMayette.Application.DTOs.Inventory;
using SbEcomMayette.Application.Interfaces;
using SbEcomMayette.Application.Interfaces.Services;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Services;

public class InventoryService : IInventoryService
{
    private readonly IUnitOfWork _unitOfWork;

    public InventoryService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<InventoryDto> CreateInventoryAsync(CreateInventoryDto createDto)
    {
        var product = await _unitOfWork.Products.GetByIdAsync(createDto.ProductId)
            ?? throw new ResourceNotFoundException("Product", "productId", createDto.ProductId);

        var existingInventory = await _unitOfWork.Inventories
            .FirstOrDefaultAsync(i => i.ProductId == createDto.ProductId);

        if (existingInventory != null)
        {
            throw new ApiException($"Inventory record already exists for product: {product.ProductName}");
        }

        var inventory = new Inventory
        {
            QuantityOnHand = createDto.QuantityOnHand,
            QuantityReserved = createDto.QuantityReserved,
            ReorderLevel = createDto.ReorderLevel,
            UnitCost = createDto.UnitCost,
            ProductId = createDto.ProductId,
            BatchId = createDto.BatchId
        };

        await _unitOfWork.Inventories.AddAsync(inventory);
        await _unitOfWork.SaveChangesAsync();

        return await GetInventoryDtoAsync(inventory.InventoryId);
    }

    public async Task<PagedResponse<InventoryDto>> GetAllInventoryAsync(int pageNumber, int pageSize, string sortBy, string sortOrder)
    {
        var query = _unitOfWork.Inventories.Query()
            .Include(i => i.Product)
            .Include(i => i.Batch);

        var orderedQuery = sortOrder.ToLower() == "desc"
            ? query.OrderByDescending(i => EF.Property<object>(i, sortBy))
            : query.OrderBy(i => EF.Property<object>(i, sortBy));

        var totalElements = await orderedQuery.CountAsync();
        var totalPages = (int)Math.Ceiling(totalElements / (double)pageSize);

        var inventories = await orderedQuery
            .Skip(pageNumber * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResponse<InventoryDto>
        {
            Content = inventories.Select(MapToDto).ToList(),
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalElements = totalElements,
            TotalPages = totalPages,
            IsLastPage = pageNumber >= totalPages - 1
        };
    }

    public async Task<InventoryDto> GetInventoryByIdAsync(long inventoryId)
    {
        return await GetInventoryDtoAsync(inventoryId);
    }

    public async Task<InventoryDto?> GetInventoryByProductIdAsync(long productId)
    {
        var inventory = await _unitOfWork.Inventories.Query()
            .Include(i => i.Product)
            .Include(i => i.Batch)
            .FirstOrDefaultAsync(i => i.ProductId == productId);

        return inventory != null ? MapToDto(inventory) : null;
    }

    public async Task<InventoryDto> UpdateInventoryAsync(long inventoryId, CreateInventoryDto updateDto)
    {
        var inventory = await _unitOfWork.Inventories.GetByIdAsync(inventoryId)
            ?? throw new ResourceNotFoundException("Inventory", "inventoryId", inventoryId);

        inventory.QuantityOnHand = updateDto.QuantityOnHand;
        inventory.QuantityReserved = updateDto.QuantityReserved;
        inventory.ReorderLevel = updateDto.ReorderLevel;
        inventory.UnitCost = updateDto.UnitCost;
        inventory.BatchId = updateDto.BatchId;

        await _unitOfWork.Inventories.UpdateAsync(inventory);
        await _unitOfWork.SaveChangesAsync();

        return await GetInventoryDtoAsync(inventoryId);
    }

    public async Task DeleteInventoryAsync(long inventoryId)
    {
        var inventory = await _unitOfWork.Inventories.GetByIdAsync(inventoryId)
            ?? throw new ResourceNotFoundException("Inventory", "inventoryId", inventoryId);

        await _unitOfWork.Inventories.DeleteAsync(inventory);
        await _unitOfWork.SaveChangesAsync();
    }

    public async Task<List<LowStockAlertDto>> GetLowStockAlertsAsync()
    {
        var lowStockItems = await _unitOfWork.Inventories.Query()
            .Include(i => i.Product)
            .Where(i => i.QuantityOnHand <= i.ReorderLevel)
            .ToListAsync();

        return lowStockItems.Select(i => new LowStockAlertDto
        {
            InventoryId = i.InventoryId,
            ProductId = i.ProductId,
            ProductName = i.Product.ProductName,
            QuantityOnHand = i.QuantityOnHand,
            ReorderLevel = i.ReorderLevel,
            QuantityNeeded = i.ReorderLevel - i.QuantityOnHand + 10
        }).ToList();
    }

    public async Task<InventoryReportDto> GenerateInventoryReportAsync()
    {
        var inventories = await _unitOfWork.Inventories.Query()
            .Include(i => i.Product)
            .ToListAsync();

        var lowStockItems = inventories
            .Where(i => i.IsLowStock())
            .Select(i => new LowStockAlertDto
            {
                InventoryId = i.InventoryId,
                ProductId = i.ProductId,
                ProductName = i.Product.ProductName,
                QuantityOnHand = i.QuantityOnHand,
                ReorderLevel = i.ReorderLevel,
                QuantityNeeded = i.ReorderLevel - i.QuantityOnHand + 10
            }).ToList();

        return new InventoryReportDto
        {
            GeneratedAt = DateTime.UtcNow,
            TotalProducts = inventories.Count,
            TotalQuantity = inventories.Sum(i => i.QuantityOnHand),
            TotalValue = inventories.Sum(i => i.UnitCost * i.QuantityOnHand),
            LowStockCount = lowStockItems.Count,
            LowStockItems = lowStockItems
        };
    }

    private async Task<InventoryDto> GetInventoryDtoAsync(long inventoryId)
    {
        var inventory = await _unitOfWork.Inventories.Query()
            .Include(i => i.Product)
            .Include(i => i.Batch)
            .FirstOrDefaultAsync(i => i.InventoryId == inventoryId)
            ?? throw new ResourceNotFoundException("Inventory", "inventoryId", inventoryId);

        return MapToDto(inventory);
    }

    private static InventoryDto MapToDto(Inventory inventory)
    {
        return new InventoryDto
        {
            InventoryId = inventory.InventoryId,
            QuantityOnHand = inventory.QuantityOnHand,
            QuantityReserved = inventory.QuantityReserved,
            ReorderLevel = inventory.ReorderLevel,
            UnitCost = inventory.UnitCost,
            AvailableQuantity = inventory.GetAvailableQuantity(),
            IsLowStock = inventory.IsLowStock(),
            ProductId = inventory.ProductId,
            ProductName = inventory.Product.ProductName,
            BatchId = inventory.BatchId,
            BatchNumber = inventory.Batch?.BatchNumber,
            CreatedAt = inventory.CreatedAt,
            UpdatedAt = inventory.UpdatedAt
        };
    }
}
