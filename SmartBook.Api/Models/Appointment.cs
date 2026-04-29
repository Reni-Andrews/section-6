using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace SmartBook.Api.Models
{
    public class Appointment
    {
        [Key]
        public int Id { get; set; }

        public int CustomerId { get; set; }

        [ForeignKey("CustomerId")]
        [JsonIgnore]
        public User? Customer { get; set; }

        [Required]
        public int StaffId { get; set; }

        [ForeignKey("StaffId")]
        [JsonIgnore]
        public User? Staff { get; set; }

        [Required]
        public int ServiceId { get; set; }

        [ForeignKey("ServiceId")]
        [JsonIgnore]
        public Service? Service { get; set; }

        [Required]
        public DateTime StartTime { get; set; }

        [Required]
        public DateTime EndTime { get; set; }

        // e.g., "Pending", "Confirmed", "Completed", "Cancelled", "No-show"
        [Required]
        public string Status { get; set; } = "Confirmed";
    }
}
