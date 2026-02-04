using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Data.Configurations;

public class InventoryConfiguration : IEntityTypeConfiguration<Inventory>
{
    public void Configure(EntityTypeBuilder<Inventory> builder)
    {
        builder.ToTable("inventory");

        builder.HasKey(i => i.InventoryId);

        builder.Property(i => i.InventoryId)
            .HasColumnName("inventory_id");

        builder.Property(i => i.QuantityOnHand)
            .HasColumnName("quantity_on_hand")
            .HasDefaultValue(0);

        builder.Property(i => i.QuantityReserved)
            .HasColumnName("quantity_reserved")
            .HasDefaultValue(0);

        builder.Property(i => i.ReorderLevel)
            .HasColumnName("reorder_level")
            .HasDefaultValue(10);

        builder.Property(i => i.UnitCost)
            .HasColumnName("unit_cost")
            .HasPrecision(10, 2);

        builder.Property(i => i.ProductId)
            .HasColumnName("product_id");

        builder.Property(i => i.BatchId)
            .HasColumnName("batch_id");

        builder.Property(i => i.CreatedAt)
            .HasColumnName("created_at");

        builder.Property(i => i.UpdatedAt)
            .HasColumnName("updated_at");

        builder.HasOne(i => i.Product)
            .WithMany()
            .HasForeignKey(i => i.ProductId);

        builder.HasOne(i => i.Batch)
            .WithMany(b => b.InventoryRecords)
            .HasForeignKey(i => i.BatchId);

        builder.HasMany(i => i.Transactions)
            .WithOne(t => t.Inventory)
            .HasForeignKey(t => t.InventoryId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class InventoryBatchConfiguration : IEntityTypeConfiguration<InventoryBatch>
{
    public void Configure(EntityTypeBuilder<InventoryBatch> builder)
    {
        builder.ToTable("inventory_batches");

        builder.HasKey(b => b.BatchId);

        builder.Property(b => b.BatchId)
            .HasColumnName("batch_id");

        builder.Property(b => b.BatchNumber)
            .HasColumnName("batch_number")
            .IsRequired()
            .HasMaxLength(100);

        builder.HasIndex(b => b.BatchNumber)
            .IsUnique();

        builder.Property(b => b.ManufacturingDate)
            .HasColumnName("manufacturing_date");

        builder.Property(b => b.ExpirationDate)
            .HasColumnName("expiration_date");

        builder.Property(b => b.CategoryId)
            .HasColumnName("category_id");

        builder.Property(b => b.CreatedAt)
            .HasColumnName("created_at");

        builder.HasOne(b => b.Category)
            .WithMany()
            .HasForeignKey(b => b.CategoryId);
    }
}

public class InventoryTransactionConfiguration : IEntityTypeConfiguration<InventoryTransaction>
{
    public void Configure(EntityTypeBuilder<InventoryTransaction> builder)
    {
        builder.ToTable("inventory_transactions");

        builder.HasKey(t => t.TransactionId);

        builder.Property(t => t.TransactionId)
            .HasColumnName("transaction_id");

        builder.Property(t => t.TransactionType)
            .HasColumnName("transaction_type")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(t => t.Quantity)
            .HasColumnName("quantity");

        builder.Property(t => t.ReferenceType)
            .HasColumnName("reference_type")
            .HasMaxLength(50);

        builder.Property(t => t.ReferenceId)
            .HasColumnName("reference_id");

        builder.Property(t => t.Reason)
            .HasColumnName("reason");

        builder.Property(t => t.TransactionDate)
            .HasColumnName("transaction_date");

        builder.Property(t => t.InventoryId)
            .HasColumnName("inventory_id");

        builder.Property(t => t.ProductId)
            .HasColumnName("product_id");

        builder.Property(t => t.PerformedById)
            .HasColumnName("performed_by");

        builder.HasOne(t => t.Product)
            .WithMany()
            .HasForeignKey(t => t.ProductId);
    }
}
