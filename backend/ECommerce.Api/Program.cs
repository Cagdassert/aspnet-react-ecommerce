using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;
using ECommerce.Api.Data;
using ECommerce.Api.Models;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.OpenApi.Models;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ✅ JWT ayarları
var jwtSettings = builder.Configuration.GetSection("Jwt");
var key = Encoding.UTF8.GetBytes(jwtSettings["Key"]!);

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateIssuerSigningKey = true,
            ValidateLifetime = true,
            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(key)
        };
    });

// ✅ CORS – React için izin ver
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policy =>
    {
        policy
            .WithOrigins("http://localhost:3000", "http://localhost:3001") // React dev server (include actual dev port)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// ✅ JSON döngü hatası çözümü
builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "ECommerce.Api",
        Version = "v1"
    });

    // 🔐 JWT için Swagger güvenlik şeması
    var securityScheme = new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Description = "JWT Bearer token. Örnek: Bearer {token}",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Reference = new OpenApiReference
        {
            Type = ReferenceType.SecurityScheme,
            Id = "Bearer"
        }
    };

    c.AddSecurityDefinition("Bearer", securityScheme);

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        { securityScheme, Array.Empty<string>() }
    });
});

// ✅ MSSQL bağlantısı
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// ✅ CORS middleware (SIRALAMA ÖNEMLİ)
app.UseCors("AllowReact");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// ✅ Seed Admin User ve Categories
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var passwordHasher = new Microsoft.AspNetCore.Identity.PasswordHasher<User>();

    // Admin User
    var adminExists = context.Users.Any(u => u.Role == "Admin");
    if (!adminExists)
    {
        var adminUser = new User
        {
            UserName = "admin",
            Email = "admin@test.com",
            Role = "Admin"
        };
        adminUser.PasswordHash = passwordHasher.HashPassword(adminUser, "Admin123!");
        context.Users.Add(adminUser);
        context.SaveChanges();
        Console.WriteLine("✅ Admin kullanıcı oluşturuldu: admin / Admin123!");
    }

    // Categories
    var categoryNames = new[] { "Peynirler", "Ballar", "Yağlar", "Et & Şarküteri" };
    
    // Eski kategorileri sil
    var oldCategories = context.Categories.Where(c => c.Name == "Elektronik").ToList();
    foreach (var oldCat in oldCategories)
    {
        context.Categories.Remove(oldCat);
    }
    context.SaveChanges();
    
    // Yeni kategorileri ekle
    foreach (var name in categoryNames)
    {
        if (!context.Categories.Any(c => c.Name == name))
        {
            context.Categories.Add(new Category { Name = name });
        }
    }
    context.SaveChanges();
    Console.WriteLine("✅ Kategoriler güncellendi");
}

app.Run();
