using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartBook.Api.Data;

namespace SmartBook.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class ReportsController : ControllerBase
    {
        private readonly SmartBookDbContext _context;

        public ReportsController(SmartBookDbContext context)
        {
            _context = context;
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboardMetrics()
        {
            var thirtyDaysAgo = DateTime.UtcNow.AddDays(-30);

            // Fetch the raw data first to avoid EF Core MySQL translation errors
            var recentAppointments = await _context.Appointments
                .Include(a => a.Service)
                .Where(a => a.StartTime >= thirtyDaysAgo)
                .ToListAsync();

            // 1. Total bookings per day
            var bookingsPerDay = recentAppointments
                .GroupBy(a => a.StartTime.Date)
                .Select(g => new { Date = g.Key, Count = g.Count() })
                .ToList();

            // 2. Top 3 most booked services
            var topServices = recentAppointments
                .GroupBy(a => a.Service?.Name ?? "Unknown")
                .Select(g => new { ServiceName = g.Key, Count = g.Count() })
                .OrderByDescending(x => x.Count)
                .Take(3)
                .ToList();

            // 3. Total revenue from completed appointments
            var revenue = recentAppointments
                .Where(a => a.Status == "Completed")
                .Sum(a => a.Service?.Price ?? 0);

            // 4. Staff utilization
            var totalCompleted = recentAppointments.Count(a => a.Status == "Completed");
            var totalBookings = recentAppointments.Count;
            var utilizationRate = totalBookings > 0 ? (double)totalCompleted / totalBookings : 0;

            return Ok(new {
                BookingsPerDay = bookingsPerDay,
                TopServices = topServices,
                TotalRevenue = revenue,
                StaffUtilization = utilizationRate
            });
        }
    }
}
