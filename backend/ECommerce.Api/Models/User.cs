namespace ECommerce.Api.Models
{
    public class User
    {
        public int Id { get; set; }

        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public List<Address> Addresses { get; set; } = new();

        // Hash'lenmiş şifre
        public string PasswordHash { get; set; } = string.Empty;

        // "Admin" veya "User"
        public string Role { get; set; } = "User";
    }
}
