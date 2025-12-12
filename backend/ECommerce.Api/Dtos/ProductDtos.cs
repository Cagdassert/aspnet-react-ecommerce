// backend/ECommerce.Api/Dtos/ProductDtos.cs
namespace ECommerce.Api.Dtos
{
    public class ProductCreateDto
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int Stock { get; set; }
        public int CategoryId { get; set; }

        // base64 resim (opsiyonel)
        public string? ImageBase64 { get; set; }
    }

    public class ProductResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int Stock { get; set; }

        public int CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;

        // İstemciye dönecek resim URL'si (veya data URL)
        public string? ImageUrl { get; set; }
    }
}
