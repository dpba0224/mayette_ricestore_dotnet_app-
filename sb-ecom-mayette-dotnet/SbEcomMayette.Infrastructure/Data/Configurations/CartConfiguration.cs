using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Data.Configurations;

public class CartConfiguration : IEntityTypeConfiguration<Cart>
{
    public void Configure(EntityTypeBuilder<Cart> builder)
    {
        builder.ToTable("carts");

        builder.HasKey(c => c.CartId);

        builder.Property(c => c.CartId)
            .HasColumnName("cart_id");

        builder.Property(c => c.TotalPrice)
            .HasColumnName("total_price")
            .HasDefaultValue(0.0);

        builder.Property(c => c.UserId)
            .HasColumnName("user_id");

        builder.HasMany(c => c.CartItems)
            .WithOne(ci => ci.Cart)
            .HasForeignKey(ci => ci.CartId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class CartItemConfiguration : IEntityTypeConfiguration<CartItem>
{
    public void Configure(EntityTypeBuilder<CartItem> builder)
    {
        builder.ToTable("cart_items");

        builder.HasKey(ci => ci.CartItemId);

        builder.Property(ci => ci.CartItemId)
            .HasColumnName("cart_item_id");

        builder.Property(ci => ci.Quantity)
            .HasColumnName("quantity");

        builder.Property(ci => ci.Discount)
            .HasColumnName("discount");

        builder.Property(ci => ci.ProductPrice)
            .HasColumnName("product_price");

        builder.Property(ci => ci.CartId)
            .HasColumnName("cart_id");

        builder.Property(ci => ci.ProductId)
            .HasColumnName("product_id");
    }
}
