using Microsoft.EntityFrameworkCore;
using SbEcomMayette.Application.Common.Exceptions;
using SbEcomMayette.Application.DTOs.Cart;
using SbEcomMayette.Application.Interfaces;
using SbEcomMayette.Application.Interfaces.Services;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Services;

public class CartService : ICartService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;

    public CartService(IUnitOfWork unitOfWork, ICurrentUserService currentUserService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
    }

    public async Task<CartDto> AddProductToCartAsync(long productId, int quantity)
    {
        var userId = _currentUserService.UserId
            ?? throw new ApiException("User not authenticated");

        var cart = await GetOrCreateCartAsync(userId);

        var product = await _unitOfWork.Products.GetByIdAsync(productId)
            ?? throw new ResourceNotFoundException("Product", "productId", productId);

        if (product.Quantity < quantity)
        {
            throw new ApiException($"Not enough stock. Available: {product.Quantity}");
        }

        var existingCartItem = await _unitOfWork.CartItems.Query()
            .FirstOrDefaultAsync(ci => ci.CartId == cart.CartId && ci.ProductId == productId);

        if (existingCartItem != null)
        {
            existingCartItem.Quantity += quantity;
            existingCartItem.ProductPrice = product.DiscountedPrice;
            existingCartItem.Discount = product.Discount;
            await _unitOfWork.CartItems.UpdateAsync(existingCartItem);
        }
        else
        {
            var cartItem = new CartItem
            {
                CartId = cart.CartId,
                ProductId = productId,
                Quantity = quantity,
                ProductPrice = product.DiscountedPrice,
                Discount = product.Discount
            };
            await _unitOfWork.CartItems.AddAsync(cartItem);
        }

        await UpdateCartTotalAsync(cart);
        await _unitOfWork.SaveChangesAsync();

        return await GetCartDtoAsync(cart.CartId);
    }

    public async Task<CartDto> GetCartAsync()
    {
        var userId = _currentUserService.UserId
            ?? throw new ApiException("User not authenticated");

        var cart = await GetOrCreateCartAsync(userId);
        return await GetCartDtoAsync(cart.CartId);
    }

    public async Task<CartDto> UpdateProductQuantityInCartAsync(long productId, int quantity)
    {
        var userId = _currentUserService.UserId
            ?? throw new ApiException("User not authenticated");

        var cart = await _unitOfWork.Carts.Query()
            .FirstOrDefaultAsync(c => c.UserId == userId)
            ?? throw new ResourceNotFoundException("Cart", "userId", userId);

        var cartItem = await _unitOfWork.CartItems.Query()
            .FirstOrDefaultAsync(ci => ci.CartId == cart.CartId && ci.ProductId == productId)
            ?? throw new ResourceNotFoundException("CartItem", "productId", productId);

        var product = await _unitOfWork.Products.GetByIdAsync(productId)
            ?? throw new ResourceNotFoundException("Product", "productId", productId);

        if (product.Quantity < quantity)
        {
            throw new ApiException($"Not enough stock. Available: {product.Quantity}");
        }

        if (quantity <= 0)
        {
            await _unitOfWork.CartItems.DeleteAsync(cartItem);
        }
        else
        {
            cartItem.Quantity = quantity;
            await _unitOfWork.CartItems.UpdateAsync(cartItem);
        }

        await UpdateCartTotalAsync(cart);
        await _unitOfWork.SaveChangesAsync();

        return await GetCartDtoAsync(cart.CartId);
    }

    public async Task<string> DeleteProductFromCartAsync(long productId)
    {
        var userId = _currentUserService.UserId
            ?? throw new ApiException("User not authenticated");

        var cart = await _unitOfWork.Carts.Query()
            .FirstOrDefaultAsync(c => c.UserId == userId)
            ?? throw new ResourceNotFoundException("Cart", "userId", userId);

        var cartItem = await _unitOfWork.CartItems.Query()
            .Include(ci => ci.Product)
            .FirstOrDefaultAsync(ci => ci.CartId == cart.CartId && ci.ProductId == productId)
            ?? throw new ResourceNotFoundException("CartItem", "productId", productId);

        var productName = cartItem.Product.ProductName;

        await _unitOfWork.CartItems.DeleteAsync(cartItem);
        await UpdateCartTotalAsync(cart);
        await _unitOfWork.SaveChangesAsync();

        return $"{productName} removed from cart";
    }

    private async Task<Cart> GetOrCreateCartAsync(long userId)
    {
        var cart = await _unitOfWork.Carts.Query()
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (cart == null)
        {
            cart = new Cart
            {
                UserId = userId,
                TotalPrice = 0
            };
            await _unitOfWork.Carts.AddAsync(cart);
            await _unitOfWork.SaveChangesAsync();
        }

        return cart;
    }

    private async Task UpdateCartTotalAsync(Cart cart)
    {
        var cartItems = await _unitOfWork.CartItems.Query()
            .Where(ci => ci.CartId == cart.CartId)
            .ToListAsync();

        cart.TotalPrice = cartItems.Sum(ci => ci.ProductPrice * ci.Quantity);
        await _unitOfWork.Carts.UpdateAsync(cart);
    }

    private async Task<CartDto> GetCartDtoAsync(long cartId)
    {
        var cart = await _unitOfWork.Carts.Query()
            .Include(c => c.CartItems)
                .ThenInclude(ci => ci.Product)
            .FirstOrDefaultAsync(c => c.CartId == cartId);

        if (cart == null)
        {
            return new CartDto();
        }

        return new CartDto
        {
            CartId = cart.CartId,
            TotalPrice = cart.TotalPrice,
            CartItems = cart.CartItems.Select(ci => new CartItemDto
            {
                CartItemId = ci.CartItemId,
                Quantity = ci.Quantity,
                Discount = ci.Discount,
                ProductPrice = ci.ProductPrice,
                ProductId = ci.ProductId,
                ProductName = ci.Product.ProductName,
                ProductImage = ci.Product.Image
            }).ToList()
        };
    }
}
