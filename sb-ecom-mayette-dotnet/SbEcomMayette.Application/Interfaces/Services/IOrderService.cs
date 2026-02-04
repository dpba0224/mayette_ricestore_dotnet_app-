using SbEcomMayette.Application.DTOs.Order;

namespace SbEcomMayette.Application.Interfaces.Services;

public interface IOrderService
{
    Task<OrderDto> PlaceOrderAsync(OrderRequestDto orderRequest);
    Task<List<OrderDto>> GetUserOrdersAsync();
    Task<OrderDto> GetOrderByIdAsync(long orderId);
    Task<OrderDto> UpdateOrderStatusAsync(long orderId, string status);
}
