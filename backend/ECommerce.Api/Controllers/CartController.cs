using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using ECommerce.Api.Data;
using ECommerce.Api.Dtos;
using ECommerce.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CartController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CartController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            var sub = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value
                      ?? User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(sub))
                throw new InvalidOperationException("User id claim not found.");

            return int.Parse(sub);
        }

        private async Task<Cart> GetOrCreateCartAsync(int userId)
        {
            var cart = await _context.Carts
                .Include(c => c.Items)
                .ThenInclude(i => i.Product)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
            {
                cart = new Cart
                {
                    UserId = userId,
                    Items = new List<CartItem>()
                };

                _context.Carts.Add(cart);
                await _context.SaveChangesAsync();
            }

            return cart;
        }

        private static CartDto MapToDto(Cart cart)
        {
            var dto = new CartDto
            {
                Items = cart.Items.Select(i => new CartItemDto
                {
                    ProductId = i.ProductId,
                    ProductName = i.Product?.Name ?? string.Empty,
                    UnitPrice = i.UnitPrice,
                    Quantity = i.Quantity
                }).ToList()
            };

            return dto;
        }

        // GET: api/cart
        [HttpGet]
        public async Task<ActionResult<CartDto>> GetCart()
        {
            var userId = GetUserId();
            var cart = await GetOrCreateCartAsync(userId);

            return Ok(MapToDto(cart));
        }

        // POST: api/cart/items
        [HttpPost("items")]
        public async Task<ActionResult<CartDto>> AddItem([FromBody] CartAddItemDto dto)
        {
            if (dto.Quantity <= 0)
                return BadRequest("Quantity must be greater than zero.");

            var userId = GetUserId();

            var product = await _context.Products.FindAsync(dto.ProductId);
            if (product == null)
                return NotFound("Product not found.");

            // ✅ STOK KONTROLÜ
            if (product.Stock < dto.Quantity)
                return BadRequest($"Yetersiz stok. Mevcut stok: {product.Stock}");

            var cart = await GetOrCreateCartAsync(userId);

            var existingItem = cart.Items.FirstOrDefault(i => i.ProductId == dto.ProductId);
            if (existingItem != null)
            {
                // ✅ Varolan ürün için toplam stok kontrolü
                var totalQuantity = existingItem.Quantity + dto.Quantity;
                if (product.Stock < totalQuantity)
                    return BadRequest($"Yetersiz stok. Mevcut stok: {product.Stock}, Sepetinizdeki: {existingItem.Quantity}");

                existingItem.Quantity += dto.Quantity;
            }
            else
            {
                cart.Items.Add(new CartItem
                {
                    ProductId = dto.ProductId,
                    Quantity = dto.Quantity,
                    UnitPrice = product.Price
                });
            }

            // ✅ STOK DÜŞÜR
            product.Stock -= dto.Quantity;

            await _context.SaveChangesAsync();

            return Ok(MapToDto(cart));
        }

        // PUT: api/cart/items/{productId}
        [HttpPut("items/{productId:int}")]
        public async Task<ActionResult<CartDto>> UpdateItem(int productId, [FromBody] CartUpdateItemDto dto)
        {
            var userId = GetUserId();
            var cart = await GetOrCreateCartAsync(userId);

            var item = cart.Items.FirstOrDefault(i => i.ProductId == productId);
            if (item == null)
                return NotFound("Item not found in cart.");

            var product = await _context.Products.FindAsync(productId);
            if (product == null)
                return NotFound("Product not found.");

            // ✅ Miktar değişikliğini hesapla
            var difference = dto.Quantity - item.Quantity;

            if (dto.Quantity <= 0)
            {
                // Ürünü sepetten çıkar, stoku geri ekle
                product.Stock += item.Quantity;
                cart.Items.Remove(item);
            }
            else
            {
                // ✅ Stok kontrolü
                if (difference > 0 && product.Stock < difference)
                    return BadRequest($"Yetersiz stok. Mevcut stok: {product.Stock}");

                // Stoku güncelle
                product.Stock -= difference;
                item.Quantity = dto.Quantity;
            }

            await _context.SaveChangesAsync();

            return Ok(MapToDto(cart));
        }

        // DELETE: api/cart/items/{productId}
        [HttpDelete("items/{productId:int}")]
        public async Task<ActionResult<CartDto>> RemoveItem(int productId)
        {
            var userId = GetUserId();
            var cart = await GetOrCreateCartAsync(userId);

            var item = cart.Items.FirstOrDefault(i => i.ProductId == productId);
            if (item == null)
                return NotFound("Item not found in cart.");

            var product = await _context.Products.FindAsync(productId);
            if (product != null)
            {
                // ✅ Stoku geri ekle
                product.Stock += item.Quantity;
            }

            cart.Items.Remove(item);
            await _context.SaveChangesAsync();

            return Ok(MapToDto(cart));
        }

        // DELETE: api/cart
        [HttpDelete]
        public async Task<IActionResult> ClearCart()
        {
            var userId = GetUserId();
            var cart = await GetOrCreateCartAsync(userId);

            // ✅ Tüm ürünlerin stoklarını geri ekle
            foreach (var item in cart.Items)
            {
                var product = await _context.Products.FindAsync(item.ProductId);
                if (product != null)
                {
                    product.Stock += item.Quantity;
                }
            }

            cart.Items.Clear();
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}