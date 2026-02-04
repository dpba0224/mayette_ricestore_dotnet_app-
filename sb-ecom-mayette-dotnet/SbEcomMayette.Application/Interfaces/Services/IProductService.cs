using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Product;

namespace SbEcomMayette.Application.Interfaces.Services;

public interface IProductService
{
    Task<ProductDto> AddProductAsync(long categoryId, ProductDto productDto);
    Task<PagedResponse<ProductDto>> GetAllProductsAsync(int pageNumber, int pageSize, string sortBy, string sortOrder);
    Task<PagedResponse<ProductDto>> GetProductsByCategoryAsync(long categoryId, int pageNumber, int pageSize, string sortBy, string sortOrder);
    Task<PagedResponse<ProductDto>> SearchProductsByKeywordAsync(string keyword, int pageNumber, int pageSize, string sortBy, string sortOrder);
    Task<ProductDto> GetProductByIdAsync(long productId);
    Task<ProductDto> UpdateProductAsync(long productId, ProductDto productDto);
    Task DeleteProductAsync(long productId);
    Task<ProductDto> UpdateProductImageAsync(long productId, string imageName);
}
