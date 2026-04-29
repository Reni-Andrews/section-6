using Microsoft.EntityFrameworkCore;
using SmartBook.Api.Models;

namespace SmartBook.Api.Data
{
    public class SmartBookDbContext : DbContext
    {
        public SmartBookDbContext(DbContextOptions<SmartBookDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Service> Services { get; set; }
        public DbSet<StaffProfile> StaffProfiles { get; set; }
        public DbSet<Appointment> Appointments { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            
            // Seed Admin User
            // Note: In real app, password should be hashed. Here we use a dummy hash or plain text just for setup.
            modelBuilder.Entity<User>().HasData(new User
            {
                Id = 1,
                Name = "Admin User",
                Email = "admin@smartbook.local",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"), // Properly hashed
                Role = "Admin",
                IsActive = true
            });
        }
    }
}
