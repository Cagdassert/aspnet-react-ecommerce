using System.ComponentModel.DataAnnotations;

namespace ECommerce.Api.Dtos
{
    public class GuestOrderItemDto
    {
        [Required]
        public int ProductId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        // İstersen zorunlu yapmayız; backend ürün fiyatından da okuyabiliriz.
        public decimal? UnitPrice { get; set; }
    }

    public class GuestOrderDto
    {
        [Required]
        public List<GuestOrderItemDto> Items { get; set; } = new();

        [Required]
        public string ShippingAddress { get; set; } = string.Empty;

        [Required, EmailAddress]
        public string GuestEmail { get; set; } = string.Empty;

        [Required]
        public string GuestName { get; set; } = string.Empty;

        [Required]
        public string GuestPhone { get; set; } = string.Empty;
    }
}
