using SbEcomMayette.Application.DTOs.Address;

namespace SbEcomMayette.Application.DTOs.Order;

public class OrderDto
{
    public long OrderId { get; set; }
    public string Email { get; set; } = string.Empty;
    public DateTime OrderDate { get; set; }
    public double TotalAmount { get; set; }
    public string OrderStatus { get; set; } = string.Empty;
    public PaymentDto? Payment { get; set; }
    public AddressDto? Address { get; set; }
    public List<OrderItemDto> OrderItems { get; set; } = new();
}

public class OrderItemDto
{
    public long OrderItemId { get; set; }
    public int Quantity { get; set; }
    public double Discount { get; set; }
    public double OrderedProductPrice { get; set; }
    public long ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string? ProductImage { get; set; }
}

public class PaymentDto
{
    public long PaymentId { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;
    public string? PgPaymentId { get; set; }
    public string? PgStatus { get; set; }
    public string? PgResponseMessage { get; set; }
    public string? PgName { get; set; }
}

public class OrderRequestDto
{
    public long AddressId { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;
    public string? PgName { get; set; }
    public string? PgPaymentId { get; set; }
    public string? PgStatus { get; set; }
    public string? PgResponseMessage { get; set; }
}
