using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Category;
using SbEcomMayette.Application.Interfaces.Services;

namespace SbEcomMayette.API.Controllers;

[Route("api")]
[ApiController]
public class CategoryController : ControllerBase
{
    private readonly ICategoryService _categoryService;

    public CategoryController(ICategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    [HttpPost("admin/categories")]
    [Authorize(Roles = "RoleAdmin")]
    public async Task<IActionResult> CreateCategory([FromBody] CategoryDto categoryDto)
    {
        var result = await _categoryService.CreateCategoryAsync(categoryDto);
        return Ok(ApiResponse<CategoryDto>.Ok(result, "Category created successfully"));
    }

    [HttpGet("public/categories")]
    public async Task<IActionResult> GetAllCategories(
        [FromQuery] int pageNumber = 0,
        [FromQuery] int pageSize = 20,
        [FromQuery] string sortBy = "CategoryId",
        [FromQuery] string sortOrder = "asc")
    {
        var result = await _categoryService.GetAllCategoriesAsync(pageNumber, pageSize, sortBy, sortOrder);
        return Ok(result);
    }

    [HttpGet("public/categories/{categoryId}")]
    public async Task<IActionResult> GetCategoryById(long categoryId)
    {
        var result = await _categoryService.GetCategoryByIdAsync(categoryId);
        return Ok(ApiResponse<CategoryDto>.Ok(result));
    }

    [HttpPut("admin/categories/{categoryId}")]
    [Authorize(Roles = "RoleAdmin")]
    public async Task<IActionResult> UpdateCategory(long categoryId, [FromBody] CategoryDto categoryDto)
    {
        var result = await _categoryService.UpdateCategoryAsync(categoryId, categoryDto);
        return Ok(ApiResponse<CategoryDto>.Ok(result, "Category updated successfully"));
    }

    [HttpDelete("admin/categories/{categoryId}")]
    [Authorize(Roles = "RoleAdmin")]
    public async Task<IActionResult> DeleteCategory(long categoryId)
    {
        await _categoryService.DeleteCategoryAsync(categoryId);
        return Ok(ApiResponse.Ok("Category deleted successfully"));
    }
}
