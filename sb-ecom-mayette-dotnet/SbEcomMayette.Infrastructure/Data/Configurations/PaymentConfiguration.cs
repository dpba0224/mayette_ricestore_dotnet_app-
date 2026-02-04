using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Infrastructure.Data.Configurations;

public class PaymentConfiguration : IEntityTypeConfiguration<Payment>
{
    public void Configure(EntityTypeBuilder<Payment> builder)
    {
        builder.ToTable("payments");

        builder.HasKey(p => p.PaymentId);

        builder.Property(p => p.PaymentId)
            .HasColumnName("payment_id");

        builder.Property(p => p.PaymentMethod)
            .HasColumnName("payment_method")
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(p => p.PgPaymentId)
            .HasColumnName("pg_payment_id")
            .HasMaxLength(255);

        builder.Property(p => p.PgStatus)
            .HasColumnName("pg_status")
            .HasMaxLength(50);

        builder.Property(p => p.PgResponseMessage)
            .HasColumnName("pg_response_message");

        builder.Property(p => p.PgName)
            .HasColumnName("pg_name")
            .HasMaxLength(100);
    }
}
