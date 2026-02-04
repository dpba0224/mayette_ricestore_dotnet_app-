using Microsoft.EntityFrameworkCore;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.Common.Exceptions;
using SbEcomMayette.Application.DTOs.Product;
using SbEcomMayette.Application.Interfaces;
using SbEcomMayette.Application.Interfaces.Services;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Services;

public class ProductService : IProductService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;

    public ProductService(IUnitOfWork unitOfWork, ICurrentUserService currentUserService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
    }

    public async Task<ProductDto> AddProductAsync(long categoryId, ProductDto productDto)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);
        if (category == null)
        {
            throw new ResourceNotFoundException("Category", "categoryId", categoryId);
        }

        var existingProduct = await _unitOfWork.Products
            .FirstOrDefaultAsync(p => p.ProductName.ToLower() == productDto.ProductName.ToLower()
                                      && p.CategoryId == categoryId);

        if (existingProduct != null)
        {
            throw new ApiException($"Product '{productDto.ProductName}' already exists in this category");
        }

        var discountedPrice = productDto.Price - (productDto.Price * productDto.Discount / 100);

        var product = new Product
        {
            ProductName = productDto.ProductName,
            Description = productDto.Description,
            Image = productDto.Image ?? "default.png",
            Quantity = productDto.Quantity,
            Price = productDto.Price,
            Discount = productDto.Discount,
            DiscountedPrice = discountedPrice,
            CategoryId = categoryId,
            SellerId = _currentUserService.UserId
        };

        await _unitOfWork.Products.AddAsync(product);
        await _unitOfWork.SaveChangesAsync();

        return MapToDto(product);
    }

    public async Task<PagedResponse<ProductDto>> GetAllProductsAsync(int pageNumber, int pageSize, string sortBy, string sortOrder)
    {
        var baseQuery = _unitOfWork.Products.Query()
            .Include(p => p.Category);

        var orderedQuery = sortOrder.ToLower() == "desc"
            ? baseQuery.OrderByDescending(p => EF.Property<object>(p, sortBy))
            : baseQuery.OrderBy(p => EF.Property<object>(p, sortBy));

        var totalElements = await orderedQuery.CountAsync();
        var totalPages = (int)Math.Ceiling(totalElements / (double)pageSize);

        var products = await orderedQuery
            .Skip(pageNumber * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResponse<ProductDto>
        {
            Content = products.Select(MapToDto).ToList(),
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalElements = totalElements,
            TotalPages = totalPages,
            IsLastPage = pageNumber >= totalPages - 1
        };
    }

    public async Task<PagedResponse<ProductDto>> GetProductsByCategoryAsync(long categoryId, int pageNumber, int pageSize, string sortBy, string sortOrder)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);
        if (category == null)
        {
            throw new ResourceNotFoundException("Category", "categoryId", categoryId);
        }

        var baseQuery = _unitOfWork.Products.Query()
            .Include(p => p.Category)
            .Where(p => p.CategoryId == categoryId);

        var orderedQuery = sortOrder.ToLower() == "desc"
            ? baseQuery.OrderByDescending(p => EF.Property<object>(p, sortBy))
            : baseQuery.OrderBy(p => EF.Property<object>(p, sortBy));

        var totalElements = await orderedQuery.CountAsync();
        var totalPages = (int)Math.Ceiling(totalElements / (double)pageSize);

        var products = await orderedQuery
            .Skip(pageNumber * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResponse<ProductDto>
        {
            Content = products.Select(MapToDto).ToList(),
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalElements = totalElements,
            TotalPages = totalPages,
            IsLastPage = pageNumber >= totalPages - 1
        };
    }

    public async Task<PagedResponse<ProductDto>> SearchProductsByKeywordAsync(string keyword, int pageNumber, int pageSize, string sortBy, string sortOrder)
    {
        var baseQuery = _unitOfWork.Products.Query()
            .Include(p => p.Category)
            .Where(p => p.ProductName.ToLower().Contains(keyword.ToLower()));

        var orderedQuery = sortOrder.ToLower() == "desc"
            ? baseQuery.OrderByDescending(p => EF.Property<object>(p, sortBy))
            : baseQuery.OrderBy(p => EF.Property<object>(p, sortBy));

        var totalElements = await orderedQuery.CountAsync();
        var totalPages = (int)Math.Ceiling(totalElements / (double)pageSize);

        var products = await orderedQuery
            .Skip(pageNumber * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResponse<ProductDto>
        {
            Content = products.Select(MapToDto).ToList(),
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalElements = totalElements,
            TotalPages = totalPages,
            IsLastPage = pageNumber >= totalPages - 1
        };
    }

    public async Task<ProductDto> GetProductByIdAsync(long productId)
    {
        var product = await _unitOfWork.Products.Query()
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.ProductId == productId);

        if (product == null)
        {
            throw new ResourceNotFoundException("Product", "productId", productId);
        }

        return MapToDto(product);
    }

    public async Task<ProductDto> UpdateProductAsync(long productId, ProductDto productDto)
    {
        var product = await _unitOfWork.Products.GetByIdAsync(productId);

        if (product == null)
        {
            throw new ResourceNotFoundException("Product", "productId", productId);
        }

        product.ProductName = productDto.ProductName;
        product.Description = productDto.Description;
        product.Quantity = productDto.Quantity;
        product.Price = productDto.Price;
        product.Discount = productDto.Discount;
        product.DiscountedPrice = productDto.Price - (productDto.Price * productDto.Discount / 100);

        await _unitOfWork.Products.UpdateAsync(product);
        await _unitOfWork.SaveChangesAsync();

        return MapToDto(product);
    }

    public async Task DeleteProductAsync(long productId)
    {
        var product = await _unitOfWork.Products.GetByIdAsync(productId);

        if (product == null)
        {
            throw new ResourceNotFoundException("Product", "productId", productId);
        }

        await _unitOfWork.Products.DeleteAsync(product);
        await _unitOfWork.SaveChangesAsync();
    }

    public async Task<ProductDto> UpdateProductImageAsync(long productId, string imageName)
    {
        var product = await _unitOfWork.Products.GetByIdAsync(productId);

        if (product == null)
        {
            throw new ResourceNotFoundException("Product", "productId", productId);
        }

        product.Image = imageName;

        await _unitOfWork.Products.UpdateAsync(product);
        await _unitOfWork.SaveChangesAsync();

        return MapToDto(product);
    }

    private static ProductDto MapToDto(Product product)
    {
        return new ProductDto
        {
            ProductId = product.ProductId,
            ProductName = product.ProductName,
            Description = product.Description,
            Image = product.Image,
            Quantity = product.Quantity,
            Price = product.Price,
            Discount = product.Discount,
            DiscountedPrice = product.DiscountedPrice,
            CategoryId = product.CategoryId
        };
    }
}
