using Microsoft.EntityFrameworkCore;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.Common.Exceptions;
using SbEcomMayette.Application.DTOs.PurchaseOrder;
using SbEcomMayette.Application.Interfaces;
using SbEcomMayette.Application.Interfaces.Services;
using SbEcomMayette.Domain.Entities;
using SbEcomMayette.Domain.Enums;

namespace SbEcomMayette.Infrastructure.Services;

public class PurchaseOrderService : IPurchaseOrderService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;

    public PurchaseOrderService(IUnitOfWork unitOfWork, ICurrentUserService currentUserService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
    }

    public async Task<PurchaseOrderDto> CreatePurchaseOrderAsync(CreatePurchaseOrderDto createDto)
    {
        var supplier = await _unitOfWork.Suppliers.GetByIdAsync(createDto.SupplierId)
            ?? throw new ResourceNotFoundException("Supplier", "supplierId", createDto.SupplierId);

        var poNumber = $"PO-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..8].ToUpper()}";

        var purchaseOrder = new PurchaseOrder
        {
            PoNumber = poNumber,
            Status = PurchaseOrderStatus.Draft,
            OrderDate = DateTime.UtcNow,
            ExpectedDeliveryDate = createDto.ExpectedDeliveryDate,
            Notes = createDto.Notes,
            SupplierId = createDto.SupplierId,
            CreatedById = _currentUserService.UserId
        };

        await _unitOfWork.PurchaseOrders.AddAsync(purchaseOrder);
        await _unitOfWork.SaveChangesAsync();

        foreach (var itemDto in createDto.Items)
        {
            var product = await _unitOfWork.Products.GetByIdAsync(itemDto.ProductId)
                ?? throw new ResourceNotFoundException("Product", "productId", itemDto.ProductId);

            var item = new PurchaseOrderItem
            {
                PoId = purchaseOrder.PoId,
                ProductId = itemDto.ProductId,
                QuantityOrdered = itemDto.QuantityOrdered,
                UnitCost = itemDto.UnitCost
            };
            item.CalculateTotalCost();

            await _unitOfWork.PurchaseOrderItems.AddAsync(item);
        }

        await _unitOfWork.SaveChangesAsync();

        // Reload and calculate total
        var reloadedPo = await _unitOfWork.PurchaseOrders.Query()
            .Include(po => po.Items)
            .FirstAsync(po => po.PoId == purchaseOrder.PoId);

        reloadedPo.CalculateTotalAmount();
        await _unitOfWork.PurchaseOrders.UpdateAsync(reloadedPo);
        await _unitOfWork.SaveChangesAsync();

        return await GetPurchaseOrderDtoAsync(purchaseOrder.PoId);
    }

    public async Task<PagedResponse<PurchaseOrderDto>> GetAllPurchaseOrdersAsync(int pageNumber, int pageSize, string sortBy, string sortOrder)
    {
        var query = _unitOfWork.PurchaseOrders.Query()
            .Include(po => po.Supplier)
            .Include(po => po.Items)
                .ThenInclude(i => i.Product);

        var orderedQuery = sortOrder.ToLower() == "desc"
            ? query.OrderByDescending(po => EF.Property<object>(po, sortBy))
            : query.OrderBy(po => EF.Property<object>(po, sortBy));

        var totalElements = await orderedQuery.CountAsync();
        var totalPages = (int)Math.Ceiling(totalElements / (double)pageSize);

        var purchaseOrders = await orderedQuery
            .Skip(pageNumber * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResponse<PurchaseOrderDto>
        {
            Content = purchaseOrders.Select(MapToDto).ToList(),
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalElements = totalElements,
            TotalPages = totalPages,
            IsLastPage = pageNumber >= totalPages - 1
        };
    }

    public async Task<PurchaseOrderDto> GetPurchaseOrderByIdAsync(long poId)
    {
        return await GetPurchaseOrderDtoAsync(poId);
    }

    public async Task<PurchaseOrderDto> UpdatePurchaseOrderStatusAsync(long poId, UpdatePurchaseOrderStatusDto statusDto)
    {
        var purchaseOrder = await _unitOfWork.PurchaseOrders.GetByIdAsync(poId)
            ?? throw new ResourceNotFoundException("PurchaseOrder", "poId", poId);

        if (!Enum.TryParse<PurchaseOrderStatus>(statusDto.Status, true, out var newStatus))
        {
            throw new ApiException($"Invalid status: {statusDto.Status}");
        }

        purchaseOrder.Status = newStatus;

        if (newStatus == PurchaseOrderStatus.Approved)
        {
            purchaseOrder.ApprovedById = _currentUserService.UserId;
        }

        await _unitOfWork.PurchaseOrders.UpdateAsync(purchaseOrder);
        await _unitOfWork.SaveChangesAsync();

        return await GetPurchaseOrderDtoAsync(poId);
    }

    public async Task<PurchaseOrderDto> ReceivePurchaseOrderAsync(long poId, ReceivePurchaseOrderDto receiveDto)
    {
        var purchaseOrder = await _unitOfWork.PurchaseOrders.Query()
            .Include(po => po.Items)
            .FirstOrDefaultAsync(po => po.PoId == poId)
            ?? throw new ResourceNotFoundException("PurchaseOrder", "poId", poId);

        if (purchaseOrder.Status != PurchaseOrderStatus.Approved)
        {
            throw new ApiException("Only approved purchase orders can be received");
        }

        foreach (var receiveItem in receiveDto.Items)
        {
            var poItem = purchaseOrder.Items.FirstOrDefault(i => i.PoItemId == receiveItem.PoItemId)
                ?? throw new ResourceNotFoundException("PurchaseOrderItem", "poItemId", receiveItem.PoItemId);

            poItem.QuantityReceived += receiveItem.QuantityReceived;

            // Update product inventory
            var product = await _unitOfWork.Products.GetByIdAsync(poItem.ProductId);
            if (product != null)
            {
                product.Quantity += receiveItem.QuantityReceived;
                await _unitOfWork.Products.UpdateAsync(product);
            }
        }

        // Check if all items are fully received
        var allReceived = purchaseOrder.Items.All(i => i.IsFullyReceived());
        if (allReceived)
        {
            purchaseOrder.Status = PurchaseOrderStatus.Received;
            purchaseOrder.ReceivedDate = DateTime.UtcNow;
        }

        await _unitOfWork.SaveChangesAsync();

        return await GetPurchaseOrderDtoAsync(poId);
    }

    public async Task DeletePurchaseOrderAsync(long poId)
    {
        var purchaseOrder = await _unitOfWork.PurchaseOrders.GetByIdAsync(poId)
            ?? throw new ResourceNotFoundException("PurchaseOrder", "poId", poId);

        if (purchaseOrder.Status != PurchaseOrderStatus.Draft && purchaseOrder.Status != PurchaseOrderStatus.Cancelled)
        {
            throw new ApiException("Only draft or cancelled purchase orders can be deleted");
        }

        await _unitOfWork.PurchaseOrders.DeleteAsync(purchaseOrder);
        await _unitOfWork.SaveChangesAsync();
    }

    private async Task<PurchaseOrderDto> GetPurchaseOrderDtoAsync(long poId)
    {
        var purchaseOrder = await _unitOfWork.PurchaseOrders.Query()
            .Include(po => po.Supplier)
            .Include(po => po.Items)
                .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(po => po.PoId == poId)
            ?? throw new ResourceNotFoundException("PurchaseOrder", "poId", poId);

        return MapToDto(purchaseOrder);
    }

    private static PurchaseOrderDto MapToDto(PurchaseOrder po)
    {
        return new PurchaseOrderDto
        {
            PoId = po.PoId,
            PoNumber = po.PoNumber,
            Status = po.Status.ToString(),
            OrderDate = po.OrderDate,
            ExpectedDeliveryDate = po.ExpectedDeliveryDate,
            ReceivedDate = po.ReceivedDate,
            TotalAmount = po.TotalAmount,
            Notes = po.Notes,
            SupplierId = po.SupplierId,
            SupplierName = po.Supplier.Name,
            CreatedAt = po.CreatedAt,
            UpdatedAt = po.UpdatedAt,
            Items = po.Items.Select(i => new PurchaseOrderItemDto
            {
                PoItemId = i.PoItemId,
                QuantityOrdered = i.QuantityOrdered,
                QuantityReceived = i.QuantityReceived,
                UnitCost = i.UnitCost,
                TotalCost = i.TotalCost,
                ProductId = i.ProductId,
                ProductName = i.Product.ProductName
            }).ToList()
        };
    }
}
