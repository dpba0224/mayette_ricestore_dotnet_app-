using Microsoft.EntityFrameworkCore;
using SbEcomMayette.Application.Common.Exceptions;
using SbEcomMayette.Application.DTOs.Address;
using SbEcomMayette.Application.Interfaces;
using SbEcomMayette.Application.Interfaces.Services;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Services;

public class AddressService : IAddressService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ICurrentUserService _currentUserService;

    public AddressService(IUnitOfWork unitOfWork, ICurrentUserService currentUserService)
    {
        _unitOfWork = unitOfWork;
        _currentUserService = currentUserService;
    }

    public async Task<AddressDto> CreateAddressAsync(AddressDto addressDto)
    {
        var userId = _currentUserService.UserId
            ?? throw new ApiException("User not authenticated");

        var address = new Address
        {
            Street = addressDto.Street,
            BuildingName = addressDto.BuildingName,
            City = addressDto.City,
            Barangay = addressDto.Barangay,
            Country = addressDto.Country,
            Zipcode = addressDto.Zipcode,
            UserId = userId
        };

        await _unitOfWork.Addresses.AddAsync(address);
        await _unitOfWork.SaveChangesAsync();

        return MapToDto(address);
    }

    public async Task<List<AddressDto>> GetUserAddressesAsync()
    {
        var userId = _currentUserService.UserId
            ?? throw new ApiException("User not authenticated");

        var addresses = await _unitOfWork.Addresses.Query()
            .Where(a => a.UserId == userId)
            .ToListAsync();

        return addresses.Select(MapToDto).ToList();
    }

    public async Task<AddressDto> GetAddressByIdAsync(long addressId)
    {
        var address = await _unitOfWork.Addresses.GetByIdAsync(addressId)
            ?? throw new ResourceNotFoundException("Address", "addressId", addressId);

        return MapToDto(address);
    }

    public async Task<AddressDto> UpdateAddressAsync(long addressId, AddressDto addressDto)
    {
        var userId = _currentUserService.UserId
            ?? throw new ApiException("User not authenticated");

        var address = await _unitOfWork.Addresses.GetByIdAsync(addressId)
            ?? throw new ResourceNotFoundException("Address", "addressId", addressId);

        if (address.UserId != userId)
        {
            throw new ApiException("You are not authorized to update this address");
        }

        address.Street = addressDto.Street;
        address.BuildingName = addressDto.BuildingName;
        address.City = addressDto.City;
        address.Barangay = addressDto.Barangay;
        address.Country = addressDto.Country;
        address.Zipcode = addressDto.Zipcode;

        await _unitOfWork.Addresses.UpdateAsync(address);
        await _unitOfWork.SaveChangesAsync();

        return MapToDto(address);
    }

    public async Task DeleteAddressAsync(long addressId)
    {
        var userId = _currentUserService.UserId
            ?? throw new ApiException("User not authenticated");

        var address = await _unitOfWork.Addresses.GetByIdAsync(addressId)
            ?? throw new ResourceNotFoundException("Address", "addressId", addressId);

        if (address.UserId != userId)
        {
            throw new ApiException("You are not authorized to delete this address");
        }

        await _unitOfWork.Addresses.DeleteAsync(address);
        await _unitOfWork.SaveChangesAsync();
    }

    private static AddressDto MapToDto(Address address)
    {
        return new AddressDto
        {
            AddressId = address.AddressId,
            Street = address.Street,
            BuildingName = address.BuildingName,
            City = address.City,
            Barangay = address.Barangay,
            Country = address.Country,
            Zipcode = address.Zipcode
        };
    }
}
