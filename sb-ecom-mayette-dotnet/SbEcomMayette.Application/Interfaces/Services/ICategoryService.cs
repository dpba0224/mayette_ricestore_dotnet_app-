using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Category;

namespace SbEcomMayette.Application.Interfaces.Services;

public interface ICategoryService
{
    Task<CategoryDto> CreateCategoryAsync(CategoryDto categoryDto);
    Task<PagedResponse<CategoryDto>> GetAllCategoriesAsync(int pageNumber, int pageSize, string sortBy, string sortOrder);
    Task<CategoryDto> GetCategoryByIdAsync(long categoryId);
    Task<CategoryDto> UpdateCategoryAsync(long categoryId, CategoryDto categoryDto);
    Task DeleteCategoryAsync(long categoryId);
}
