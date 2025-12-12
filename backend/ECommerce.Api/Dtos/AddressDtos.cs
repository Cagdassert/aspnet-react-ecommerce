namespace ECommerce.Api.Dtos
{
    public class AddressDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = null!;
        public string FullName { get; set; } = null!;
        public string Phone { get; set; } = null!;
        public string City { get; set; } = null!;
        public string District { get; set; } = null!;
        public string AddressLine { get; set; } = null!;
        public bool IsDefault { get; set; }
    }

    public class AddressCreateUpdateDto
    {
        public string Title { get; set; } = null!;
        public string FullName { get; set; } = null!;
        public string Phone { get; set; } = null!;
        public string City { get; set; } = null!;
        public string District { get; set; } = null!;
        public string AddressLine { get; set; } = null!;
        public bool IsDefault { get; set; } = false;
    }
}
