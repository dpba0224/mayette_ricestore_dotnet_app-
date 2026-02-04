using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SbEcomMayette.Domain.Entities;
using SbEcomMayette.Infrastructure.Identity;

namespace SbEcomMayette.Infrastructure.Data.Configurations;

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.ToTable("products");

        builder.HasKey(p => p.ProductId);

        builder.Property(p => p.ProductId)
            .HasColumnName("product_id");

        builder.Property(p => p.ProductName)
            .HasColumnName("product_name")
            .IsRequired()
            .HasMaxLength(255);

        builder.Property(p => p.Description)
            .HasColumnName("description")
            .IsRequired();

        builder.Property(p => p.Image)
            .HasColumnName("image");

        builder.Property(p => p.Quantity)
            .HasColumnName("quantity");

        builder.Property(p => p.Price)
            .HasColumnName("price");

        builder.Property(p => p.Discount)
            .HasColumnName("discount");

        builder.Property(p => p.DiscountedPrice)
            .HasColumnName("discounted_price");

        builder.Property(p => p.CategoryId)
            .HasColumnName("category_id");

        builder.Property(p => p.SellerId)
            .HasColumnName("seller_id");

        builder.HasOne(p => p.Category)
            .WithMany(c => c.Products)
            .HasForeignKey(p => p.CategoryId);

        // Configure seller relationship to Identity user
        builder.HasOne<ApplicationUser>()
            .WithMany()
            .HasForeignKey(p => p.SellerId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasMany(p => p.CartItems)
            .WithOne(ci => ci.Product)
            .HasForeignKey(ci => ci.ProductId);
    }
}
