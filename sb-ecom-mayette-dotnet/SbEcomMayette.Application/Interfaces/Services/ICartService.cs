using SbEcomMayette.Application.DTOs.Cart;

namespace SbEcomMayette.Application.Interfaces.Services;

public interface ICartService
{
    Task<CartDto> AddProductToCartAsync(long productId, int quantity);
    Task<CartDto> GetCartAsync();
    Task<CartDto> UpdateProductQuantityInCartAsync(long productId, int quantity);
    Task<string> DeleteProductFromCartAsync(long productId);
}
