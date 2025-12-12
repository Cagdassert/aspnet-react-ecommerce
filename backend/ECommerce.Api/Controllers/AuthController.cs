using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ECommerce.Api.Data;
using ECommerce.Api.Dtos;
using ECommerce.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;
        private readonly PasswordHasher<User> _passwordHasher = new();

        public AuthController(AppDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        // POST: api/Auth/register
        [HttpPost("register")]
        public async Task<ActionResult<AuthResponseDto>> Register(RegisterDto dto)
        {
            // Boş / null kontrolü basitçe:
            if (string.IsNullOrWhiteSpace(dto.UserName) ||
                string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest("Username, email and password are required.");
            }

            var normalizedUserName = dto.UserName.Trim();
            var normalizedEmail = dto.Email.Trim().ToLowerInvariant();

            // Kullanıcı var mı?
            var exists = await _context.Users.AnyAsync(u =>
                u.UserName == normalizedUserName ||
                u.Email.ToLower() == normalizedEmail);

            if (exists)
                return BadRequest("Username or email already exists.");

            var user = new User
            {
                UserName = normalizedUserName,
                Email = normalizedEmail,
                Role = "User"
            };

            user.PasswordHash = _passwordHasher.HashPassword(user, dto.Password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var token = GenerateToken(user, out DateTime expires);

            return new AuthResponseDto
            {
                Token = token,
                ExpiresAt = expires,
                UserName = user.UserName,
                Role = user.Role
            };
        }

        // POST: api/Auth/login
        [HttpPost("login")]
        public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
        {
            // DİKKAT: LoginDto -> UserNameOrEmail + Password
            if (string.IsNullOrWhiteSpace(dto.UserNameOrEmail) ||
                string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest("Username/email and password are required.");
            }

            var identifier = dto.UserNameOrEmail.Trim();

            var user = await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.UserName == identifier ||
                    u.Email == identifier);

            if (user == null)
                return Unauthorized("Invalid credentials.");

            var verifyResult = _passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                dto.Password
            );

            if (verifyResult == PasswordVerificationResult.Failed)
                return Unauthorized("Invalid credentials.");

            var token = GenerateToken(user, out DateTime expires);

            return new AuthResponseDto
            {
                Token = token,
                ExpiresAt = expires,
                UserName = user.UserName,
                Role = user.Role
            };
        }

        // Token üretimi
        private string GenerateToken(User user, out DateTime expires)
        {
            var jwtSettings = _config.GetSection("Jwt");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]!));

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.UniqueName, user.UserName),
                new Claim(ClaimTypes.Role, user.Role)
            };

            expires = DateTime.UtcNow.AddMinutes(int.Parse(jwtSettings["ExpiresInMinutes"]!));

            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: expires,
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
