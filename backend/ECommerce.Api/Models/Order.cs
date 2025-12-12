// backend/ECommerce.Api/Models/Order.cs
using System.ComponentModel.DataAnnotations;

namespace ECommerce.Api.Models
{
    public class Order
    {
        public int Id { get; set; }

        // Kayıtlı kullanıcı siparişi için
        public int? UserId { get; set; }   // BURADA ? ÖNEMLİ
        public User? User { get; set; }    // misafir siparişte null olabilir

        // Misafir sipariş bilgileri
        public string? GuestEmail { get; set; }
        public string? GuestName { get; set; }
        public string? GuestPhone { get; set; }

        [Required]
        public decimal TotalAmount { get; set; }

        [Required]
        public string Status { get; set; } = "PENDING";

        public string? ShippingAddress { get; set; }

        public string? PaymentDetails { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        public List<OrderItem> Items { get; set; } = new();
    }
}
