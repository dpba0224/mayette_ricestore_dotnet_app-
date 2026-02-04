using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Data.Configurations;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.ToTable("orders");

        builder.HasKey(o => o.OrderId);

        builder.Property(o => o.OrderId)
            .HasColumnName("order_id");

        builder.Property(o => o.Email)
            .HasColumnName("email")
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(o => o.OrderDate)
            .HasColumnName("order_date");

        builder.Property(o => o.TotalAmount)
            .HasColumnName("total_amount");

        builder.Property(o => o.OrderStatus)
            .HasColumnName("order_status")
            .HasMaxLength(50);

        builder.Property(o => o.PaymentId)
            .HasColumnName("payment_id");

        builder.Property(o => o.AddressId)
            .HasColumnName("address_id");

        builder.HasOne(o => o.Payment)
            .WithOne(p => p.Order)
            .HasForeignKey<Order>(o => o.PaymentId);

        builder.HasOne(o => o.Address)
            .WithMany()
            .HasForeignKey(o => o.AddressId);

        builder.HasMany(o => o.OrderItems)
            .WithOne(oi => oi.Order)
            .HasForeignKey(oi => oi.OrderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class OrderItemConfiguration : IEntityTypeConfiguration<OrderItem>
{
    public void Configure(EntityTypeBuilder<OrderItem> builder)
    {
        builder.ToTable("order_items");

        builder.HasKey(oi => oi.OrderItemId);

        builder.Property(oi => oi.OrderItemId)
            .HasColumnName("order_item_id");

        builder.Property(oi => oi.Quantity)
            .HasColumnName("quantity");

        builder.Property(oi => oi.Discount)
            .HasColumnName("discount");

        builder.Property(oi => oi.OrderedProductPrice)
            .HasColumnName("ordered_product_price");

        builder.Property(oi => oi.ProductId)
            .HasColumnName("product_id");

        builder.Property(oi => oi.OrderId)
            .HasColumnName("order_id");

        builder.HasOne(oi => oi.Product)
            .WithMany()
            .HasForeignKey(oi => oi.ProductId);
    }
}
