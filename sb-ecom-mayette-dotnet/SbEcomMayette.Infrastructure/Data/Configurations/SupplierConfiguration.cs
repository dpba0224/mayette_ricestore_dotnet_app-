using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Data.Configurations;

public class SupplierConfiguration : IEntityTypeConfiguration<Supplier>
{
    public void Configure(EntityTypeBuilder<Supplier> builder)
    {
        builder.ToTable("suppliers");

        builder.HasKey(s => s.SupplierId);

        builder.Property(s => s.SupplierId)
            .HasColumnName("supplier_id");

        builder.Property(s => s.Name)
            .HasColumnName("name")
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(s => s.ContactPerson)
            .HasColumnName("contact_person")
            .HasMaxLength(100);

        builder.Property(s => s.Phone)
            .HasColumnName("phone")
            .HasMaxLength(20);

        builder.Property(s => s.Email)
            .HasColumnName("email")
            .HasMaxLength(100);

        builder.Property(s => s.Address)
            .HasColumnName("address");

        builder.Property(s => s.CreatedAt)
            .HasColumnName("created_at");

        builder.Property(s => s.UpdatedAt)
            .HasColumnName("updated_at");

        builder.HasMany(s => s.ProductSuppliers)
            .WithOne(ps => ps.Supplier)
            .HasForeignKey(ps => ps.SupplierId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(s => s.PurchaseOrders)
            .WithOne(po => po.Supplier)
            .HasForeignKey(po => po.SupplierId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class ProductSupplierConfiguration : IEntityTypeConfiguration<ProductSupplier>
{
    public void Configure(EntityTypeBuilder<ProductSupplier> builder)
    {
        builder.ToTable("product_suppliers");

        builder.HasKey(ps => ps.Id);

        builder.Property(ps => ps.Id)
            .HasColumnName("id");

        builder.Property(ps => ps.UnitCost)
            .HasColumnName("unit_cost")
            .HasPrecision(10, 2);

        builder.Property(ps => ps.IsPreferred)
            .HasColumnName("is_preferred")
            .HasDefaultValue(false);

        builder.Property(ps => ps.ProductId)
            .HasColumnName("product_id");

        builder.Property(ps => ps.SupplierId)
            .HasColumnName("supplier_id");
    }
}
