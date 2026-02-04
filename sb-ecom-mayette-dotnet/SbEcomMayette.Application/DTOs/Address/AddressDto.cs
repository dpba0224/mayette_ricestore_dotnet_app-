using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Application.DTOs.Address;

public class AddressDto
{
    public long AddressId { get; set; }

    [Required]
    [MinLength(5)]
    public string Street { get; set; } = string.Empty;

    [Required]
    [MinLength(5)]
    public string BuildingName { get; set; } = string.Empty;

    [Required]
    [MinLength(4)]
    public string City { get; set; } = string.Empty;

    [Required]
    [MinLength(2)]
    public string Barangay { get; set; } = string.Empty;

    [Required]
    [MinLength(2)]
    public string Country { get; set; } = string.Empty;

    [Required]
    [MinLength(2)]
    public string Zipcode { get; set; } = string.Empty;
}
