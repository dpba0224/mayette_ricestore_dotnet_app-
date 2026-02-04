using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Cart;
using SbEcomMayette.Application.Interfaces.Services;

namespace SbEcomMayette.API.Controllers;

[Route("api/carts")]
[ApiController]
[Authorize]
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;

    public CartController(ICartService cartService)
    {
        _cartService = cartService;
    }

    [HttpPost("products/{productId}/quantity/{quantity}")]
    public async Task<IActionResult> AddProductToCart(long productId, int quantity)
    {
        var result = await _cartService.AddProductToCartAsync(productId, quantity);
        return Ok(ApiResponse<CartDto>.Ok(result, "Product added to cart"));
    }

    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        var result = await _cartService.GetCartAsync();
        return Ok(ApiResponse<CartDto>.Ok(result));
    }

    [HttpPut("products/{productId}/quantity/{quantity}")]
    public async Task<IActionResult> UpdateProductQuantity(long productId, int quantity)
    {
        var result = await _cartService.UpdateProductQuantityInCartAsync(productId, quantity);
        return Ok(ApiResponse<CartDto>.Ok(result, "Cart updated"));
    }

    [HttpDelete("products/{productId}")]
    public async Task<IActionResult> RemoveProductFromCart(long productId)
    {
        var message = await _cartService.DeleteProductFromCartAsync(productId);
        return Ok(ApiResponse.Ok(message));
    }
}
