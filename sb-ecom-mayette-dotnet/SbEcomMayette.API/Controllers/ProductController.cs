using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Product;
using SbEcomMayette.Application.Interfaces.Services;

namespace SbEcomMayette.API.Controllers;

[Route("api")]
[ApiController]
public class ProductController : ControllerBase
{
    private readonly IProductService _productService;
    private readonly IFileService _fileService;
    private readonly IConfiguration _configuration;

    public ProductController(IProductService productService, IFileService fileService, IConfiguration configuration)
    {
        _productService = productService;
        _fileService = fileService;
        _configuration = configuration;
    }

    [HttpPost("admin/categories/{categoryId}/product")]
    [Authorize(Roles = "RoleAdmin,RoleSeller")]
    public async Task<IActionResult> AddProduct(long categoryId, [FromBody] ProductDto productDto)
    {
        var result = await _productService.AddProductAsync(categoryId, productDto);
        return Ok(ApiResponse<ProductDto>.Ok(result, "Product created successfully"));
    }

    [HttpGet("public/products")]
    public async Task<IActionResult> GetAllProducts(
        [FromQuery] int pageNumber = 0,
        [FromQuery] int pageSize = 20,
        [FromQuery] string sortBy = "ProductId",
        [FromQuery] string sortOrder = "asc")
    {
        var result = await _productService.GetAllProductsAsync(pageNumber, pageSize, sortBy, sortOrder);
        return Ok(result);
    }

    [HttpGet("public/categories/{categoryId}/products")]
    public async Task<IActionResult> GetProductsByCategory(
        long categoryId,
        [FromQuery] int pageNumber = 0,
        [FromQuery] int pageSize = 20,
        [FromQuery] string sortBy = "ProductId",
        [FromQuery] string sortOrder = "asc")
    {
        var result = await _productService.GetProductsByCategoryAsync(categoryId, pageNumber, pageSize, sortBy, sortOrder);
        return Ok(result);
    }

    [HttpGet("public/products/keyword/{keyword}")]
    public async Task<IActionResult> SearchProductsByKeyword(
        string keyword,
        [FromQuery] int pageNumber = 0,
        [FromQuery] int pageSize = 20,
        [FromQuery] string sortBy = "ProductId",
        [FromQuery] string sortOrder = "asc")
    {
        var result = await _productService.SearchProductsByKeywordAsync(keyword, pageNumber, pageSize, sortBy, sortOrder);
        return Ok(result);
    }

    [HttpGet("public/products/{productId}")]
    public async Task<IActionResult> GetProductById(long productId)
    {
        var result = await _productService.GetProductByIdAsync(productId);
        return Ok(ApiResponse<ProductDto>.Ok(result));
    }

    [HttpPut("admin/products/{productId}")]
    [Authorize(Roles = "RoleAdmin,RoleSeller")]
    public async Task<IActionResult> UpdateProduct(long productId, [FromBody] ProductDto productDto)
    {
        var result = await _productService.UpdateProductAsync(productId, productDto);
        return Ok(ApiResponse<ProductDto>.Ok(result, "Product updated successfully"));
    }

    [HttpDelete("admin/products/{productId}")]
    [Authorize(Roles = "RoleAdmin")]
    public async Task<IActionResult> DeleteProduct(long productId)
    {
        await _productService.DeleteProductAsync(productId);
        return Ok(ApiResponse.Ok("Product deleted successfully"));
    }

    [HttpPut("products/{productId}/image")]
    [Authorize(Roles = "RoleAdmin,RoleSeller")]
    public async Task<IActionResult> UpdateProductImage(long productId, IFormFile image)
    {
        var imagePath = _configuration["ImageSettings:Path"] ?? "images/";
        var imageName = await _fileService.UploadImageAsync(imagePath, image.OpenReadStream(), image.FileName);
        var result = await _productService.UpdateProductImageAsync(productId, imageName);
        return Ok(ApiResponse<ProductDto>.Ok(result, "Product image updated successfully"));
    }
}
