using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Data.Configurations;

public class AddressConfiguration : IEntityTypeConfiguration<Address>
{
    public void Configure(EntityTypeBuilder<Address> builder)
    {
        builder.ToTable("addresses");

        builder.HasKey(a => a.AddressId);

        builder.Property(a => a.AddressId)
            .HasColumnName("address_id");

        builder.Property(a => a.Street)
            .HasColumnName("street")
            .IsRequired()
            .HasMaxLength(255);

        builder.Property(a => a.BuildingName)
            .HasColumnName("building_name")
            .IsRequired()
            .HasMaxLength(255);

        builder.Property(a => a.City)
            .HasColumnName("city")
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(a => a.Barangay)
            .HasColumnName("barangay")
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(a => a.Country)
            .HasColumnName("country")
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(a => a.Zipcode)
            .HasColumnName("zipcode")
            .IsRequired()
            .HasMaxLength(20);

        builder.Property(a => a.UserId)
            .HasColumnName("user_id");
    }
}
