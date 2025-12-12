using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ECommerce.Api.Data;
using ECommerce.Api.Dtos;
using ECommerce.Api.Models;

namespace ECommerce.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrdersController(AppDbContext context)
        {
            _context = context;
        }

        // ---------------------------------------------------
        // Ortak yardımcı: Token'dan userId çek (nullable döner)
        // ---------------------------------------------------
        private int? GetCurrentUserId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (int.TryParse(claim, out var id))
                return id;

            return null;
        }

        // ---------------------------------------------------
        // POST: api/Orders  (Checkout - kayıtlı kullanıcı)
        // ---------------------------------------------------
        [HttpPost]
        public async Task<IActionResult> CreateOrder([FromBody] CreateOrderDto createOrderDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var currentUserId = GetCurrentUserId();
            if (currentUserId is not int userId)
                return Unauthorized();

            var cart = await _context.Carts
                .Include(c => c.Items)
                    .ThenInclude(ci => ci.Product)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null || !cart.Items.Any())
                return BadRequest("Sepetiniz boş.");

            decimal totalAmount = 0;
            var orderItems = new List<OrderItem>();
            var productsToUpdate = new List<Product>();

            foreach (var cartItem in cart.Items)
            {
                var product = cartItem.Product!;
                if (product.Stock < cartItem.Quantity)
                {
                    return BadRequest(
                        $"Ürün '{product.Name}' için yeterli stok ({product.Stock}) yok."
                    );
                }

                var orderItem = new OrderItem
                {
                    ProductId = product.Id,
                    Quantity = cartItem.Quantity,
                    Price = product.Price
                };

                orderItems.Add(orderItem);

                product.Stock -= cartItem.Quantity;
                productsToUpdate.Add(product);

                totalAmount += orderItem.Price * orderItem.Quantity;
            }

            // --------- ADRES METNİNİ OLUŞTUR ---------
            string shippingAddress = string.Empty;

            // 1) AdresId geldiyse, o kullanıcıya ait adresi çek
            if (createOrderDto.AddressId.HasValue)
            {
                var address = await _context.Addresses
                    .FirstOrDefaultAsync(a =>
                        a.Id == createOrderDto.AddressId.Value && a.UserId == userId
                    );

                if (address != null)
                {
                    shippingAddress =
                        $"{address.Title}\n" +
                        $"{address.FullName} — {address.Phone}\n" +
                        $"{address.City} / {address.District}\n" +
                        $"{address.AddressLine}";
                }
            }

            // 2) Hâlâ boşsa, DTO içindeki manuel adresi kullan
            if (string.IsNullOrWhiteSpace(shippingAddress))
            {
                shippingAddress = createOrderDto.ShippingAddress ?? string.Empty;
            }

            var order = new Order
            {
                UserId = userId,
                TotalAmount = totalAmount,
                Status = "PENDING",
                ShippingAddress = shippingAddress,
                PaymentDetails = createOrderDto.PaymentMethod ?? string.Empty,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Orders.Add(order);

            foreach (var item in orderItems)
            {
                item.Order = order;
            }

            _context.OrderItems.AddRange(orderItems);
            _context.Products.UpdateRange(productsToUpdate);
            _context.CartItems.RemoveRange(cart.Items);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.ToString());
            }

            var createdOrder = await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(oi => oi.Product)
                .FirstAsync(o => o.Id == order.Id);

            var response = new OrderResponseDto
{
    Id = createdOrder.Id,
    // OrderResponseDto.UserId int? ise bu satır sorun çıkarmaz.
    // Eğer int ise istersen: UserId = createdOrder.UserId ?? 0,
    UserId = createdOrder.UserId,
    TotalPrice = createdOrder.TotalAmount,
    Status = createdOrder.Status,
    ShippingAddress = createdOrder.ShippingAddress ?? string.Empty,
    OrderDate = createdOrder.CreatedAt,
    PaymentMethod = createdOrder.PaymentDetails ?? string.Empty,
    Items = createdOrder.Items
        .Select(oi => new OrderItemResponseDto
        {
            ProductId = oi.ProductId,
            ProductName = oi.Product?.Name ?? string.Empty,
            Quantity = oi.Quantity,
            UnitPrice = oi.Price
        })
        .ToList()
};


            return CreatedAtAction(nameof(GetOrder), new { id = createdOrder.Id }, response);
        }

        // ---------------------------------------------------
        // POST: api/Orders/guest  (Misafir checkout)
        // ---------------------------------------------------
        [HttpPost("guest")]
        [AllowAnonymous]
        public async Task<IActionResult> CreateGuestOrder([FromBody] GuestOrderDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (dto.Items == null || !dto.Items.Any())
                return BadRequest("Sepetiniz boş.");

            var productIds = dto.Items.Select(i => i.ProductId).ToList();

            var products = await _context.Products
                .Where(p => productIds.Contains(p.Id))
                .ToListAsync();

            if (products.Count != productIds.Distinct().Count())
                return BadRequest("Bazı ürünler bulunamadı.");

            decimal totalAmount = 0;
            var orderItems = new List<OrderItem>();
            var productsToUpdate = new List<Product>();

            foreach (var item in dto.Items)
            {
                var product = products.First(p => p.Id == item.ProductId);

                if (product.Stock < item.Quantity)
                {
                    return BadRequest(
                        $"Ürün '{product.Name}' için yeterli stok ({product.Stock}) yok."
                    );
                }

                var unitPrice = item.UnitPrice ?? product.Price;

                orderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    Quantity = item.Quantity,
                    Price = unitPrice
                });

                product.Stock -= item.Quantity;
                productsToUpdate.Add(product);

                totalAmount += unitPrice * item.Quantity;
            }

            var order = new Order
            {
                UserId = null, // misafir
                GuestEmail = dto.GuestEmail,
                GuestName = dto.GuestName,
                GuestPhone = dto.GuestPhone,
                TotalAmount = totalAmount,
                Status = "PENDING",
                ShippingAddress = dto.ShippingAddress,
                PaymentDetails = "GUEST_CHECKOUT",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Orders.Add(order);

            foreach (var oi in orderItems)
            {
                oi.Order = order;
            }

            _context.OrderItems.AddRange(orderItems);
            _context.Products.UpdateRange(productsToUpdate);

            await _context.SaveChangesAsync();

            var response = new OrderResponseDto
            {
                Id = order.Id,
                UserId = order.UserId,
                TotalPrice = order.TotalAmount,
                Status = order.Status,
                ShippingAddress = order.ShippingAddress,
                OrderDate = order.CreatedAt,
                PaymentMethod = order.PaymentDetails,
                Items = orderItems
                    .Select(oi => new OrderItemResponseDto
                    {
                        ProductId = oi.ProductId,
                        ProductName = products.First(p => p.Id == oi.ProductId).Name,
                        Quantity = oi.Quantity,
                        UnitPrice = oi.Price
                    })
                    .ToList()
            };

            return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, response);
        }

        // ---------------------------------------------------
        // GET: api/Orders  (Kullanıcının kendi siparişleri)
        // ---------------------------------------------------
        [HttpGet]
        public async Task<ActionResult<IEnumerable<OrderSummaryDto>>> GetMyOrders()
        {
            var currentUserId = GetCurrentUserId();
            if (currentUserId is not int userId)
                return Unauthorized();

            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Include(o => o.Items)
                .OrderByDescending(o => o.CreatedAt)
                .Select(o => new OrderSummaryDto
                {
                    Id = o.Id,
                    OrderDate = o.CreatedAt,
                    TotalPrice = o.TotalAmount,
                    Status = o.Status,
                    ItemCount = o.Items.Count
                })
                .ToListAsync();

            return Ok(orders);
        }

       // GET: api/Orders/admin  (Admin – tüm siparişler)
[HttpGet("admin")]
[Authorize(Roles = "Admin")]
public async Task<ActionResult<IEnumerable<OrderAdminDto>>> GetAllForAdmin()
{
    var orders = await _context.Orders
        .Include(o => o.User)
        .Include(o => o.Items)
            .ThenInclude(oi => oi.Product)
        .OrderByDescending(o => o.CreatedAt)
        .ToListAsync();

    var result = orders.Select(o => new OrderAdminDto
    {
        Id = o.Id,

        // Eğer kayıtlı kullanıcı varsa
        UserName = o.User?.UserName,
        Email = o.User?.Email,

        // Misafir mi?
        IsGuest = o.UserId == null,
        GuestName = o.GuestName,
        GuestEmail = o.GuestEmail,
        GuestPhone = o.GuestPhone,

        OrderDate = o.CreatedAt,
        TotalPrice = o.TotalAmount,
        Status = o.Status,

        ShippingAddress = o.ShippingAddress ?? string.Empty,
        PaymentMethod = o.PaymentDetails ?? string.Empty,
        
        // Sipariş ürünleri
        Items = o.Items
            .Select(oi => new OrderItemResponseDto
            {
                ProductId = oi.ProductId,
                ProductName = oi.Product?.Name ?? string.Empty,
                Quantity = oi.Quantity,
                UnitPrice = oi.Price
            })
            .ToList()
    });

    return Ok(result);
}


        // ---------------------------------------------------
        // GET: api/Orders/{id}
        // ---------------------------------------------------
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetOrder(int id)
        {
            var order = await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
                return NotFound();

            var currentUserId = GetCurrentUserId();
            var isAdmin = User.IsInRole("Admin");

            if (currentUserId is not int userId)
                return Unauthorized();

            if (order.UserId != userId && !isAdmin)
                return Forbid();

          var response = new OrderResponseDto
{
    Id = order.Id,
    UserId = order.UserId,
    TotalPrice = order.TotalAmount,
    Status = order.Status,
    ShippingAddress = order.ShippingAddress ?? string.Empty,
    OrderDate = order.CreatedAt,
    PaymentMethod = order.PaymentDetails ?? string.Empty,
    Items = order.Items
        .Select(oi => new OrderItemResponseDto
        {
            ProductId = oi.ProductId,
            ProductName = oi.Product?.Name ?? string.Empty,
            Quantity = oi.Quantity,
            UnitPrice = oi.Price
        })
        .ToList()
};

            return Ok(response);
        }

        // ---------------------------------------------------
        // PUT: api/Orders/{id}/status  (Sadece Admin)
        // ---------------------------------------------------
        [HttpPut("{id:int}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateOrderStatus(
            int id,
            [FromBody] UpdateOrderStatusDto dto
        )
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (string.IsNullOrWhiteSpace(dto.Status))
                return BadRequest("Status boş olamaz.");

            var allowedStatuses = new[] { "PENDING", "PAID", "SHIPPED", "COMPLETED", "CANCELLED" };
            var newStatus = dto.Status.Trim().ToUpperInvariant();

            if (!allowedStatuses.Contains(newStatus))
            {
                return BadRequest(
                    $"Geçersiz status. Geçerli değerler: {string.Join(", ", allowedStatuses)}"
                );
            }

            var order = await _context.Orders.FindAsync(id);
            if (order == null)
                return NotFound("Sipariş bulunamadı.");

            order.Status = newStatus;
            order.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // ---------------------------------------------------
        // GET: api/Orders/stats (İstatistikler)
        // ---------------------------------------------------
        [HttpGet("stats")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetStats()
        {
            var orders = await _context.Orders
                .Include(o => o.Items)
                .ToListAsync();

            // Toplam rakamlar
            var totalRevenue = orders.Sum(o => o.TotalAmount);
            var totalOrders = orders.Count;
            var completedOrders = orders.Count(o => o.Status == "COMPLETED");
            var totalCustomers = await _context.Users.CountAsync();

            // Günlük (Son 7 gün)
            var dailyStats = new List<object>();
            for (int i = 6; i >= 0; i--)
            {
                var date = DateTime.UtcNow.Date.AddDays(-i);
                var dayOrders = orders.Where(o => 
                    o.CreatedAt.Date == date && 
                    (o.Status == "COMPLETED" || o.Status == "PAID" || o.Status == "SHIPPED")
                ).ToList();
                
                var dayRevenue = dayOrders.Sum(o => o.TotalAmount);
                dailyStats.Add(new
                {
                    period = date.ToString("dd/MM"),
                    revenue = dayRevenue,
                    orderCount = dayOrders.Count
                });
            }

            // Haftalık (Son 12 hafta)
            var weeklyStats = new List<object>();
            for (int i = 11; i >= 0; i--)
            {
                var weekStart = DateTime.UtcNow.Date.AddDays(-7 * i);
                var weekEnd = weekStart.AddDays(7);
                var weekOrders = orders.Where(o =>
                    o.CreatedAt.Date >= weekStart &&
                    o.CreatedAt.Date < weekEnd &&
                    (o.Status == "COMPLETED" || o.Status == "PAID" || o.Status == "SHIPPED")
                ).ToList();
                
                var weekRevenue = weekOrders.Sum(o => o.TotalAmount);
                weeklyStats.Add(new
                {
                    period = $"Hafta {(i + 1)}",
                    revenue = weekRevenue,
                    orderCount = weekOrders.Count
                });
            }

            // Aylık (Son 12 ay)
            var monthlyStats = new List<object>();
            for (int i = 11; i >= 0; i--)
            {
                var date = DateTime.UtcNow.Date.AddMonths(-i);
                var monthStart = new DateTime(date.Year, date.Month, 1);
                var monthEnd = monthStart.AddMonths(1);
                
                var monthOrders = orders.Where(o =>
                    o.CreatedAt >= monthStart &&
                    o.CreatedAt < monthEnd &&
                    (o.Status == "COMPLETED" || o.Status == "PAID" || o.Status == "SHIPPED")
                ).ToList();
                
                var monthRevenue = monthOrders.Sum(o => o.TotalAmount);
                monthlyStats.Add(new
                {
                    period = monthStart.ToString("MMM yyyy", System.Globalization.CultureInfo.GetCultureInfo("tr-TR")),
                    revenue = monthRevenue,
                    orderCount = monthOrders.Count
                });
            }

            return Ok(new
            {
                totalRevenue,
                totalOrders,
                completedOrders,
                totalCustomers,
                dailyStats,
                weeklyStats,
                monthlyStats
            });
        }
    }
}
