using SbEcomMayette.Application.Interfaces.Repositories;
using SbEcomMayette.Domain.Entities;

namespace SbEcomMayette.Application.Interfaces;

public interface IUnitOfWork : IDisposable
{
    IRepository<User> Users { get; }
    IRepository<Role> Roles { get; }
    IRepository<Category> Categories { get; }
    IRepository<Product> Products { get; }
    IRepository<Cart> Carts { get; }
    IRepository<CartItem> CartItems { get; }
    IRepository<Order> Orders { get; }
    IRepository<OrderItem> OrderItems { get; }
    IRepository<Address> Addresses { get; }
    IRepository<Payment> Payments { get; }
    IRepository<Supplier> Suppliers { get; }
    IRepository<ProductSupplier> ProductSuppliers { get; }
    IRepository<Inventory> Inventories { get; }
    IRepository<InventoryBatch> InventoryBatches { get; }
    IRepository<InventoryTransaction> InventoryTransactions { get; }
    IRepository<PurchaseOrder> PurchaseOrders { get; }
    IRepository<PurchaseOrderItem> PurchaseOrderItems { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
