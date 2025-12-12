using ECommerce.Api.Data;
using ECommerce.Api.Dtos;
using ECommerce.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace ECommerce.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AddressesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AddressesController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
{
    // Önce özel "userId" claim'i, yoksa JWT'nin standart "sub" veya NameIdentifier claim'ini dene
    var userIdClaim = User.Claims.FirstOrDefault(c =>
        c.Type == "userId" ||
        c.Type == ClaimTypes.NameIdentifier ||
        c.Type == "sub"   // JwtRegisteredClaimNames.Sub
    );

    if (userIdClaim == null)
    {
        // Token bozuksa ya da login olmadan istek geldiyse
        throw new Exception("User id claim not found in token.");
    }

    return int.Parse(userIdClaim.Value);
}

        // GET: api/Addresses
        [HttpGet]
        public async Task<ActionResult<IEnumerable<AddressDto>>> GetMyAddresses()
        {
            var userId = GetUserId();

            var addresses = await _context.Addresses
                .Where(a => a.UserId == userId)
                .OrderByDescending(a => a.IsDefault)
                .ThenByDescending(a => a.Id)
                .Select(a => new AddressDto
                {
                    Id = a.Id,
                    Title = a.Title,
                    FullName = a.FullName,
                    Phone = a.Phone,
                    City = a.City,
                    District = a.District,
                    AddressLine = a.AddressLine,
                    IsDefault = a.IsDefault
                })
                .ToListAsync();

            return Ok(addresses);
        }

        // POST: api/Addresses
        [HttpPost]
        public async Task<ActionResult<AddressDto>> Create(AddressCreateUpdateDto dto)
        {
            var userId = GetUserId();

            var address = new Address
            {
                UserId = userId,
                Title = dto.Title,
                FullName = dto.FullName,
                Phone = dto.Phone,
                City = dto.City,
                District = dto.District,
                AddressLine = dto.AddressLine,
                IsDefault = dto.IsDefault
            };

            // Eğer yeni adres default ise, diğerlerini default'tan çıkar
            if (dto.IsDefault)
            {
                var others = await _context.Addresses
                    .Where(a => a.UserId == userId && a.IsDefault)
                    .ToListAsync();

                foreach (var o in others)
                    o.IsDefault = false;
            }

            _context.Addresses.Add(address);
            await _context.SaveChangesAsync();

            var result = new AddressDto
            {
                Id = address.Id,
                Title = address.Title,
                FullName = address.FullName,
                Phone = address.Phone,
                City = address.City,
                District = address.District,
                AddressLine = address.AddressLine,
                IsDefault = address.IsDefault
            };

            return CreatedAtAction(nameof(GetMyAddresses), new { id = address.Id }, result);
        }

        // PUT: api/Addresses/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, AddressCreateUpdateDto dto)
        {
            var userId = GetUserId();

            var address = await _context.Addresses
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

            if (address == null)
                return NotFound();

            address.Title = dto.Title;
            address.FullName = dto.FullName;
            address.Phone = dto.Phone;
            address.City = dto.City;
            address.District = dto.District;
            address.AddressLine = dto.AddressLine;

            if (dto.IsDefault && !address.IsDefault)
            {
                var others = await _context.Addresses
                    .Where(a => a.UserId == userId && a.IsDefault)
                    .ToListAsync();

                foreach (var o in others)
                    o.IsDefault = false;

                address.IsDefault = true;
            }
            else if (!dto.IsDefault && address.IsDefault)
            {
                // Default'ı kaldırmak istersen; genelde bir adet default olsun isteriz
                address.IsDefault = false;
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        // DELETE: api/Addresses/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = GetUserId();

            var address = await _context.Addresses
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

            if (address == null)
                return NotFound();

            _context.Addresses.Remove(address);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // POST: api/Addresses/{id}/set-default
        [HttpPost("{id}/set-default")]
        public async Task<IActionResult> SetDefault(int id)
        {
            var userId = GetUserId();

            var address = await _context.Addresses
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

            if (address == null)
                return NotFound();

            var others = await _context.Addresses
                .Where(a => a.UserId == userId && a.Id != id && a.IsDefault)
                .ToListAsync();

            foreach (var o in others)
                o.IsDefault = false;

            address.IsDefault = true;
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
