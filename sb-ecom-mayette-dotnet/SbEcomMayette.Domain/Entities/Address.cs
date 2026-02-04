using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Domain.Entities;

public class Address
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

    // Navigation properties
    public long UserId { get; set; }
    public virtual User User { get; set; } = null!;

    public Address() { }

    public Address(string street, string buildingName, string city, string barangay, string country, string zipcode)
    {
        Street = street;
        BuildingName = buildingName;
        City = city;
        Barangay = barangay;
        Country = country;
        Zipcode = zipcode;
    }
}
