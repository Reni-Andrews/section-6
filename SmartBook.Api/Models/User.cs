using System.ComponentModel.DataAnnotations;

namespace SmartBook.Api.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Name { get; set; }

        [Required]
        [EmailAddress]
        [StringLength(100)]
        public string Email { get; set; }

        [Required]
        public string PasswordHash { get; set; }

        [Required]
        // "Admin", "Staff", "Customer"
        public string Role { get; set; }

        public bool IsActive { get; set; } = true;
    }
}
