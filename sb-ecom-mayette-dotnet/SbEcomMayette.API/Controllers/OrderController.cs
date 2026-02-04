using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Order;
using SbEcomMayette.Application.Interfaces.Services;

namespace SbEcomMayette.API.Controllers;

[Route("api/orders")]
[ApiController]
[Authorize]
public class OrderController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrderController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpPost("payments/{paymentMethod}")]
    public async Task<IActionResult> PlaceOrder(string paymentMethod, [FromBody] OrderRequestDto orderRequest)
    {
        orderRequest.PaymentMethod = paymentMethod;
        var result = await _orderService.PlaceOrderAsync(orderRequest);
        return Ok(ApiResponse<OrderDto>.Ok(result, "Order placed successfully"));
    }

    [HttpGet]
    public async Task<IActionResult> GetUserOrders()
    {
        var result = await _orderService.GetUserOrdersAsync();
        return Ok(ApiResponse<List<OrderDto>>.Ok(result));
    }

    [HttpGet("{orderId}")]
    public async Task<IActionResult> GetOrderById(long orderId)
    {
        var result = await _orderService.GetOrderByIdAsync(orderId);
        return Ok(ApiResponse<OrderDto>.Ok(result));
    }

    [HttpPut("{orderId}/status/{status}")]
    [Authorize(Roles = "RoleAdmin")]
    public async Task<IActionResult> UpdateOrderStatus(long orderId, string status)
    {
        var result = await _orderService.UpdateOrderStatusAsync(orderId, status);
        return Ok(ApiResponse<OrderDto>.Ok(result, "Order status updated"));
    }
}
