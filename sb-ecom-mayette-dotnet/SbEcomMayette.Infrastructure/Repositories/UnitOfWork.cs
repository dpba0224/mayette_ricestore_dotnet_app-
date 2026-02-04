using SbEcomMayette.Application.Interfaces;
using SbEcomMayette.Application.Interfaces.Repositories;
using SbEcomMayette.Domain.Entities;
using SbEcomMayette.Infrastructure.Data;

namespace SbEcomMayette.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly ApplicationDbContext _context;
    private bool _disposed;

    private IRepository<User>? _users;
    private IRepository<Role>? _roles;
    private IRepository<Category>? _categories;
    private IRepository<Product>? _products;
    private IRepository<Cart>? _carts;
    private IRepository<CartItem>? _cartItems;
    private IRepository<Order>? _orders;
    private IRepository<OrderItem>? _orderItems;
    private IRepository<Address>? _addresses;
    private IRepository<Payment>? _payments;
    private IRepository<Supplier>? _suppliers;
    private IRepository<ProductSupplier>? _productSuppliers;
    private IRepository<Inventory>? _inventories;
    private IRepository<InventoryBatch>? _inventoryBatches;
    private IRepository<InventoryTransaction>? _inventoryTransactions;
    private IRepository<PurchaseOrder>? _purchaseOrders;
    private IRepository<PurchaseOrderItem>? _purchaseOrderItems;

    public UnitOfWork(ApplicationDbContext context)
    {
        _context = context;
    }

    public IRepository<User> Users => _users ??= new Repository<User>(_context);
    public IRepository<Role> Roles => _roles ??= new Repository<Role>(_context);
    public IRepository<Category> Categories => _categories ??= new Repository<Category>(_context);
    public IRepository<Product> Products => _products ??= new Repository<Product>(_context);
    public IRepository<Cart> Carts => _carts ??= new Repository<Cart>(_context);
    public IRepository<CartItem> CartItems => _cartItems ??= new Repository<CartItem>(_context);
    public IRepository<Order> Orders => _orders ??= new Repository<Order>(_context);
    public IRepository<OrderItem> OrderItems => _orderItems ??= new Repository<OrderItem>(_context);
    public IRepository<Address> Addresses => _addresses ??= new Repository<Address>(_context);
    public IRepository<Payment> Payments => _payments ??= new Repository<Payment>(_context);
    public IRepository<Supplier> Suppliers => _suppliers ??= new Repository<Supplier>(_context);
    public IRepository<ProductSupplier> ProductSuppliers => _productSuppliers ??= new Repository<ProductSupplier>(_context);
    public IRepository<Inventory> Inventories => _inventories ??= new Repository<Inventory>(_context);
    public IRepository<InventoryBatch> InventoryBatches => _inventoryBatches ??= new Repository<InventoryBatch>(_context);
    public IRepository<InventoryTransaction> InventoryTransactions => _inventoryTransactions ??= new Repository<InventoryTransaction>(_context);
    public IRepository<PurchaseOrder> PurchaseOrders => _purchaseOrders ??= new Repository<PurchaseOrder>(_context);
    public IRepository<PurchaseOrderItem> PurchaseOrderItems => _purchaseOrderItems ??= new Repository<PurchaseOrderItem>(_context);

    public async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return await _context.SaveChangesAsync(cancellationToken);
    }

    protected virtual void Dispose(bool disposing)
    {
        if (!_disposed && disposing)
        {
            _context.Dispose();
        }
        _disposed = true;
    }

    public void Dispose()
    {
        Dispose(true);
        GC.SuppressFinalize(this);
    }
}
