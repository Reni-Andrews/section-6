using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace SmartBook.Api.Models
{
    public class StaffProfile
    {
        [Key]
        public int Id { get; set; }

        // Link back to User representing the Staff
        public int UserId { get; set; }
        
        [ForeignKey("UserId")]
        [JsonIgnore]
        public User? User { get; set; }

        // Comma-separated or JSON list of Service IDs this staff can perform
        public string AssignedServiceIds { get; set; }

        // JSON string storing working hours e.g., {"Monday": {"Start": "09:00", "End": "17:00"}, ...}
        public string WorkingHours { get; set; }
    }
}
