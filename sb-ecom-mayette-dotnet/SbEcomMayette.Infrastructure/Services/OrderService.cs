using Microsoft.EntityFrameworkCore;
using SbEcomMayette.Application.Common.Exceptions;
using SbEcomMayette.Application.DTOs.Address;
using SbEcomMayette.Application.DTOs.Order;
using SbEcomMayette.Application.Interfaces;
using SbEcomMayette.Application.Interfaces.Services;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Services;

public class OrderService : IOrderService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;

    public OrderService(IUnitOfWork unitOfWork, ICurrentUserService currentUserService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
    }

    public async Task<OrderDto> PlaceOrderAsync(OrderRequestDto orderRequest)
    {
        var userId = _currentUserService.UserId
            ?? throw new ApiException("User not authenticated");

        var email = _currentUserService.Email
            ?? throw new ApiException("User email not found");

        // Get user's cart
        var cart = await _unitOfWork.Carts.Query()
            .Include(c => c.CartItems)
                .ThenInclude(ci => ci.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId)
            ?? throw new ApiException("Cart is empty");

        if (!cart.CartItems.Any())
        {
            throw new ApiException("Cart is empty");
        }

        // Validate address
        var address = await _unitOfWork.Addresses.GetByIdAsync(orderRequest.AddressId)
            ?? throw new ResourceNotFoundException("Address", "addressId", orderRequest.AddressId);

        // Create payment
        var payment = new Payment
        {
            PaymentMethod = orderRequest.PaymentMethod,
            PgName = orderRequest.PgName,
            PgPaymentId = orderRequest.PgPaymentId,
            PgStatus = orderRequest.PgStatus ?? "Pending",
            PgResponseMessage = orderRequest.PgResponseMessage
        };
        await _unitOfWork.Payments.AddAsync(payment);
        await _unitOfWork.SaveChangesAsync();

        // Create order
        var order = new Order
        {
            Email = email,
            OrderDate = DateTime.UtcNow,
            TotalAmount = cart.TotalPrice,
            OrderStatus = "Order Placed",
            PaymentId = payment.PaymentId,
            AddressId = address.AddressId
        };
        await _unitOfWork.Orders.AddAsync(order);
        await _unitOfWork.SaveChangesAsync();

        // Create order items and update product quantities
        foreach (var cartItem in cart.CartItems)
        {
            var orderItem = new OrderItem
            {
                OrderId = order.OrderId,
                ProductId = cartItem.ProductId,
                Quantity = cartItem.Quantity,
                Discount = cartItem.Discount,
                OrderedProductPrice = cartItem.ProductPrice
            };
            await _unitOfWork.OrderItems.AddAsync(orderItem);

            // Update product quantity
            var product = cartItem.Product;
            product.Quantity -= cartItem.Quantity;
            await _unitOfWork.Products.UpdateAsync(product);
        }

        // Clear cart
        foreach (var cartItem in cart.CartItems.ToList())
        {
            await _unitOfWork.CartItems.DeleteAsync(cartItem);
        }
        cart.TotalPrice = 0;
        await _unitOfWork.Carts.UpdateAsync(cart);

        await _unitOfWork.SaveChangesAsync();

        return await GetOrderDtoAsync(order.OrderId);
    }

    public async Task<List<OrderDto>> GetUserOrdersAsync()
    {
        var email = _currentUserService.Email
            ?? throw new ApiException("User not authenticated");

        var orders = await _unitOfWork.Orders.Query()
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Include(o => o.Payment)
            .Include(o => o.Address)
            .Where(o => o.Email == email)
            .OrderByDescending(o => o.OrderDate)
            .ToListAsync();

        return orders.Select(MapToDto).ToList();
    }

    public async Task<OrderDto> GetOrderByIdAsync(long orderId)
    {
        return await GetOrderDtoAsync(orderId);
    }

    public async Task<OrderDto> UpdateOrderStatusAsync(long orderId, string status)
    {
        var order = await _unitOfWork.Orders.GetByIdAsync(orderId)
            ?? throw new ResourceNotFoundException("Order", "orderId", orderId);

        order.OrderStatus = status;
        await _unitOfWork.Orders.UpdateAsync(order);
        await _unitOfWork.SaveChangesAsync();

        return await GetOrderDtoAsync(orderId);
    }

    private async Task<OrderDto> GetOrderDtoAsync(long orderId)
    {
        var order = await _unitOfWork.Orders.Query()
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Include(o => o.Payment)
            .Include(o => o.Address)
            .FirstOrDefaultAsync(o => o.OrderId == orderId)
            ?? throw new ResourceNotFoundException("Order", "orderId", orderId);

        return MapToDto(order);
    }

    private static OrderDto MapToDto(Order order)
    {
        return new OrderDto
        {
            OrderId = order.OrderId,
            Email = order.Email,
            OrderDate = order.OrderDate,
            TotalAmount = order.TotalAmount,
            OrderStatus = order.OrderStatus,
            Payment = order.Payment != null ? new PaymentDto
            {
                PaymentId = order.Payment.PaymentId,
                PaymentMethod = order.Payment.PaymentMethod,
                PgPaymentId = order.Payment.PgPaymentId,
                PgStatus = order.Payment.PgStatus,
                PgResponseMessage = order.Payment.PgResponseMessage,
                PgName = order.Payment.PgName
            } : null,
            Address = order.Address != null ? new AddressDto
            {
                AddressId = order.Address.AddressId,
                Street = order.Address.Street,
                BuildingName = order.Address.BuildingName,
                City = order.Address.City,
                Barangay = order.Address.Barangay,
                Country = order.Address.Country,
                Zipcode = order.Address.Zipcode
            } : null,
            OrderItems = order.OrderItems.Select(oi => new OrderItemDto
            {
                OrderItemId = oi.OrderItemId,
                Quantity = oi.Quantity,
                Discount = oi.Discount,
                OrderedProductPrice = oi.OrderedProductPrice,
                ProductId = oi.ProductId,
                ProductName = oi.Product.ProductName,
                ProductImage = oi.Product.Image
            }).ToList()
        };
    }
}
