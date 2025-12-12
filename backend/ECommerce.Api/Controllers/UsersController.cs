using ECommerce.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace ECommerce.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UsersController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserId() // GetUserId metodunun başlangıcı
        {
            // Önce özel "userId" claim'i, yoksa JWT'nin standart "sub" veya NameIdentifier claim'ini dene
            var userIdClaim = User.Claims.FirstOrDefault(c =>
                c.Type == "userId" ||
                c.Type == ClaimTypes.NameIdentifier ||
                c.Type == "sub"    // JwtRegisteredClaimNames.Sub
            );

            if (userIdClaim == null)
            {
                // Token bozuksa ya da login olmadan istek geldiyse
                throw new Exception("User id claim not found in token.");
            }

            return int.Parse(userIdClaim.Value);
        } // <--- Bu ayracı doğru yere (GetUserId metodunun sonuna) taşıdık.

        // GET: api/Users/me
        [HttpGet("me")]
        public async Task<IActionResult> Me()
        {
            var userId = GetUserId();

            var user = await _context.Users
                .AsNoTracking()
                .Where(u => u.Id == userId)
                .Select(u => new
                {
                    u.Id,
                    u.UserName,
                    u.Email,
                    u.Role
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound();

            return Ok(user);
        }

        // GET: api/Users (Admin - tüm kullanıcılar)
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.Users
                .AsNoTracking()
                .Select(u => new
                {
                    u.Id,
                    u.UserName,
                    u.Email,
                    u.Role
                })
                .ToListAsync();

            return Ok(users);
        }
    }
}