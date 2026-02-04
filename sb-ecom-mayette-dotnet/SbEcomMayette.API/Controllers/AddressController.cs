using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SbEcomMayette.Application.Common;
using SbEcomMayette.Application.DTOs.Address;
using SbEcomMayette.Application.Interfaces.Services;

namespace SbEcomMayette.API.Controllers;

[Route("api/addresses")]
[ApiController]
[Authorize]
public class AddressController : ControllerBase
{
    private readonly IAddressService _addressService;

    public AddressController(IAddressService addressService)
    {
        _addressService = addressService;
    }

    [HttpPost]
    public async Task<IActionResult> CreateAddress([FromBody] AddressDto addressDto)
    {
        var result = await _addressService.CreateAddressAsync(addressDto);
        return Ok(ApiResponse<AddressDto>.Ok(result, "Address created successfully"));
    }

    [HttpGet]
    public async Task<IActionResult> GetUserAddresses()
    {
        var result = await _addressService.GetUserAddressesAsync();
        return Ok(ApiResponse<List<AddressDto>>.Ok(result));
    }

    [HttpGet("{addressId}")]
    public async Task<IActionResult> GetAddressById(long addressId)
    {
        var result = await _addressService.GetAddressByIdAsync(addressId);
        return Ok(ApiResponse<AddressDto>.Ok(result));
    }

    [HttpPut("{addressId}")]
    public async Task<IActionResult> UpdateAddress(long addressId, [FromBody] AddressDto addressDto)
    {
        var result = await _addressService.UpdateAddressAsync(addressId, addressDto);
        return Ok(ApiResponse<AddressDto>.Ok(result, "Address updated successfully"));
    }

    [HttpDelete("{addressId}")]
    public async Task<IActionResult> DeleteAddress(long addressId)
    {
        await _addressService.DeleteAddressAsync(addressId);
        return Ok(ApiResponse.Ok("Address deleted successfully"));
    }
}
