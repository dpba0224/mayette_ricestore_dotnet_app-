using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Application.DTOs.Category;

public class CategoryDto
{
    public long CategoryId { get; set; }

    [Required]
    [MinLength(2)]
    public string CategoryName { get; set; } = string.Empty;
}
