using SbEcomMayette.Application.DTOs.Address;

namespace SbEcomMayette.Application.Interfaces.Services;

public interface IAddressService
{
    Task<AddressDto> CreateAddressAsync(AddressDto addressDto);
    Task<List<AddressDto>> GetUserAddressesAsync();
    Task<AddressDto> GetAddressByIdAsync(long addressId);
    Task<AddressDto> UpdateAddressAsync(long addressId, AddressDto addressDto);
    Task DeleteAddressAsync(long addressId);
}
