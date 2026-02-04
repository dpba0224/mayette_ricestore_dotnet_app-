using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Data.Configurations;

public class PurchaseOrderConfiguration : IEntityTypeConfiguration<PurchaseOrder>
{
    public void Configure(EntityTypeBuilder<PurchaseOrder> builder)
    {
        builder.ToTable("purchase_orders");

        builder.HasKey(po => po.PoId);

        builder.Property(po => po.PoId)
            .HasColumnName("po_id");

        builder.Property(po => po.PoNumber)
            .HasColumnName("po_number")
            .IsRequired()
            .HasMaxLength(50);

        builder.HasIndex(po => po.PoNumber)
            .IsUnique();

        builder.Property(po => po.Status)
            .HasColumnName("status")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(po => po.OrderDate)
            .HasColumnName("order_date");

        builder.Property(po => po.ExpectedDeliveryDate)
            .HasColumnName("expected_delivery_date");

        builder.Property(po => po.ReceivedDate)
            .HasColumnName("received_date");

        builder.Property(po => po.TotalAmount)
            .HasColumnName("total_amount")
            .HasPrecision(12, 2);

        builder.Property(po => po.Notes)
            .HasColumnName("notes");

        builder.Property(po => po.SupplierId)
            .HasColumnName("supplier_id");

        builder.Property(po => po.CreatedById)
            .HasColumnName("created_by");

        builder.Property(po => po.ApprovedById)
            .HasColumnName("approved_by");

        builder.Property(po => po.CreatedAt)
            .HasColumnName("created_at");

        builder.Property(po => po.UpdatedAt)
            .HasColumnName("updated_at");

        builder.HasMany(po => po.Items)
            .WithOne(poi => poi.PurchaseOrder)
            .HasForeignKey(poi => poi.PoId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class PurchaseOrderItemConfiguration : IEntityTypeConfiguration<PurchaseOrderItem>
{
    public void Configure(EntityTypeBuilder<PurchaseOrderItem> builder)
    {
        builder.ToTable("purchase_order_items");

        builder.HasKey(poi => poi.PoItemId);

        builder.Property(poi => poi.PoItemId)
            .HasColumnName("po_item_id");

        builder.Property(poi => poi.QuantityOrdered)
            .HasColumnName("quantity_ordered");

        builder.Property(poi => poi.QuantityReceived)
            .HasColumnName("quantity_received")
            .HasDefaultValue(0);

        builder.Property(poi => poi.UnitCost)
            .HasColumnName("unit_cost")
            .HasPrecision(10, 2);

        builder.Property(poi => poi.TotalCost)
            .HasColumnName("total_cost")
            .HasPrecision(12, 2);

        builder.Property(poi => poi.PoId)
            .HasColumnName("po_id");

        builder.Property(poi => poi.ProductId)
            .HasColumnName("product_id");

        builder.HasOne(poi => poi.Product)
            .WithMany()
            .HasForeignKey(poi => poi.ProductId);
    }
}
