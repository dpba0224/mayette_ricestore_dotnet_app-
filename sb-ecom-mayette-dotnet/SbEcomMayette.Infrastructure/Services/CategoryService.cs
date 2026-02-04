using Microsoft.EntityFrameworkCore;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.Common.Exceptions;
using SbEcomMayette.Application.DTOs.Category;
using SbEcomMayette.Application.Interfaces;
using SbEcomMayette.Application.Interfaces.Services;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Services;

public class CategoryService : ICategoryService
{
    private readonly IUnitOfWork _unitOfWork;

    public CategoryService(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<CategoryDto> CreateCategoryAsync(CategoryDto categoryDto)
    {
        var existingCategory = await _unitOfWork.Categories
            .FirstOrDefaultAsync(c => c.CategoryName.ToLower() == categoryDto.CategoryName.ToLower());

        if (existingCategory != null)
        {
            throw new ApiException($"Category with name '{categoryDto.CategoryName}' already exists");
        }

        var category = new Category
        {
            CategoryName = categoryDto.CategoryName
        };

        await _unitOfWork.Categories.AddAsync(category);
        await _unitOfWork.SaveChangesAsync();

        return new CategoryDto
        {
            CategoryId = category.CategoryId,
            CategoryName = category.CategoryName
        };
    }

    public async Task<PagedResponse<CategoryDto>> GetAllCategoriesAsync(int pageNumber, int pageSize, string sortBy, string sortOrder)
    {
        var query = _unitOfWork.Categories.Query();

        // Apply sorting
        query = sortOrder.ToLower() == "desc"
            ? query.OrderByDescending(c => EF.Property<object>(c, sortBy))
            : query.OrderBy(c => EF.Property<object>(c, sortBy));

        var totalElements = await query.CountAsync();
        var totalPages = (int)Math.Ceiling(totalElements / (double)pageSize);

        var categories = await query
            .Skip(pageNumber * pageSize)
            .Take(pageSize)
            .Select(c => new CategoryDto
            {
                CategoryId = c.CategoryId,
                CategoryName = c.CategoryName
            })
            .ToListAsync();

        return new PagedResponse<CategoryDto>
        {
            Content = categories,
            PageNumber = pageNumber,
            PageSize = pageSize,
            TotalElements = totalElements,
            TotalPages = totalPages,
            IsLastPage = pageNumber >= totalPages - 1
        };
    }

    public async Task<CategoryDto> GetCategoryByIdAsync(long categoryId)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);

        if (category == null)
        {
            throw new ResourceNotFoundException("Category", "categoryId", categoryId);
        }

        return new CategoryDto
        {
            CategoryId = category.CategoryId,
            CategoryName = category.CategoryName
        };
    }

    public async Task<CategoryDto> UpdateCategoryAsync(long categoryId, CategoryDto categoryDto)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);

        if (category == null)
        {
            throw new ResourceNotFoundException("Category", "categoryId", categoryId);
        }

        category.CategoryName = categoryDto.CategoryName;

        await _unitOfWork.Categories.UpdateAsync(category);
        await _unitOfWork.SaveChangesAsync();

        return new CategoryDto
        {
            CategoryId = category.CategoryId,
            CategoryName = category.CategoryName
        };
    }

    public async Task DeleteCategoryAsync(long categoryId)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(categoryId);

        if (category == null)
        {
            throw new ResourceNotFoundException("Category", "categoryId", categoryId);
        }

        await _unitOfWork.Categories.DeleteAsync(category);
        await _unitOfWork.SaveChangesAsync();
    }
}
