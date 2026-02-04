using System.ComponentModel.DataAnnotations;

namespace SbEcomMayette.Domain.Entities;

public class Payment
{
    public long PaymentId { get; set; }

    [Required]
    [MinLength(4)]
    public string PaymentMethod { get; set; } = string.Empty;

    public string? PgPaymentId { get; set; }

    public string? PgStatus { get; set; }

    public string? PgResponseMessage { get; set; }

    public string? PgName { get; set; }

    // Navigation properties
    public virtual Order? Order { get; set; }

    public Payment() { }

    public Payment(string paymentMethod, string? pgPaymentId, string? pgStatus, string? pgResponseMessage, string? pgName)
    {
        PaymentMethod = paymentMethod;
        PgPaymentId = pgPaymentId;
        PgStatus = pgStatus;
        PgResponseMessage = pgResponseMessage;
        PgName = pgName;
    }
}
