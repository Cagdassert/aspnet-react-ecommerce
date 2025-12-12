// backend/ECommerce.Api/Dtos/CreateOrderDto.cs
namespace ECommerce.Api.Dtos
{
    public class CreateOrderDto
    {
        // Kayıtlı kullanıcı için adres tablosundaki Id (opsiyonel)
        public int? AddressId { get; set; }

        // Manuel yazılan adres (opsiyonel, eski sürümlerle uyumluluk için)
        public string? ShippingAddress { get; set; }

        // Ödeme yöntemi (ör: "CreditCard", "CashOnDelivery" vs. – opsiyonel)
        public string? PaymentMethod { get; set; }
    }
}
