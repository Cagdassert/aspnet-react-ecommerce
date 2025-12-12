namespace ECommerce.Api.Dtos
{
  
    public class OrderItemResponseDto
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public decimal UnitPrice { get; set; } // Sipariş anındaki birim fiyatı
        public int Quantity { get; set; }
        public decimal LineTotal => UnitPrice * Quantity;
    }

    public class OrderResponseDto
    {
        public int Id { get; set; }
        public int? UserId { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public string ShippingAddress { get; set; } = string.Empty; // Geri dönüşte adresi de görelim
        public string PaymentMethod { get; set; } = string.Empty; // Hangi ödeme yöntemi?
        public List<OrderItemResponseDto> Items { get; set; } = new();
        public decimal TotalPrice { get; set; }
    }
    

    // ... burada zaten OrderDto, OrderDetailDto falan var

    // OrderAdminDto — admin ekranı için genişletilmiş sürüm
public class OrderAdminDto
{
    public int Id { get; set; }

    // Kayıtlı kullanıcı ise
    public string? UserName { get; set; }
    public string? Email { get; set; }

    // Misafir sipariş bilgileri
    public bool IsGuest { get; set; }
    public string? GuestName { get; set; }
    public string? GuestEmail { get; set; }
    public string? GuestPhone { get; set; }

    // Ortak sipariş bilgileri
    public DateTime OrderDate { get; set; }
    public decimal TotalPrice { get; set; }
    public string Status { get; set; } = string.Empty;

    // Adres + ödeme bilgisi
    public string ShippingAddress { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = string.Empty;
    
    // Sipariş ürünleri
    public List<OrderItemResponseDto> Items { get; set; } = new();
}

    namespace ECommerce.Api.Dtos
{
    public class GuestOrderItemDto
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; } // frontend gönderiyor ama biz yine de backend fiyatını kullanacağız
    }

    public class GuestOrderDto
    {
        public List<GuestOrderItemDto> Items { get; set; } = new();

        public string ShippingAddress { get; set; } = string.Empty;

        public string GuestEmail { get; set; } = string.Empty;
        public string GuestName { get; set; } = string.Empty;
        public string GuestPhone { get; set; } = string.Empty;
    }
}

}

    