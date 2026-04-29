using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartBook.Api.Data;
using SmartBook.Api.Models;
using System.Net.Http;
using System.Text;
using System.Text.Json;

namespace SmartBook.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AppointmentsController : ControllerBase
    {
        private readonly SmartBookDbContext _context;
        private readonly IHttpClientFactory _clientFactory;

        public AppointmentsController(SmartBookDbContext context, IHttpClientFactory clientFactory)
        {
            _context = context;
            _clientFactory = clientFactory;
        }

        [Authorize(Roles = "Customer,Admin,Staff")]
        [HttpGet]
        public async Task<IActionResult> GetAppointments()
        {
            var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            var userId = int.Parse(User.FindFirst("id")?.Value ?? "0");

            IQueryable<Appointment> query = _context.Appointments
                .Include(a => a.Service)
                .Include(a => a.Staff)
                .Include(a => a.Customer);

            if (role == "Customer") query = query.Where(a => a.CustomerId == userId);
            else if (role == "Staff") query = query.Where(a => a.StaffId == userId);

            var list = await query.Select(a => new {
                a.Id, a.CustomerId, CustomerName = a.Customer.Name, 
                a.StaffId, StaffName = a.Staff.Name, 
                a.ServiceId, ServiceName = a.Service.Name,
                a.StartTime, a.EndTime, a.Status
            }).ToListAsync();

            return Ok(list);
        }

        [Authorize(Roles = "Customer,Admin")]
        [HttpPost]
        public async Task<IActionResult> BookAppointment(Appointment appointment)
        {
            // Set customer id from token if customer
            var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            if (role == "Customer")
            {
                appointment.CustomerId = int.Parse(User.FindFirst("id")?.Value ?? "0");
            }

            // Simple conflict check
            var conflict = await _context.Appointments.AnyAsync(a => 
                a.StaffId == appointment.StaffId && a.Status != "Cancelled" &&
                a.StartTime < appointment.EndTime && a.EndTime > appointment.StartTime);
                
            if (conflict) return BadRequest(new { message = "Staff is already booked for this time slot." });

            appointment.Status = "Confirmed";
            _context.Appointments.Add(appointment);
            await _context.SaveChangesAsync();

            // Load related data for AI summary
            var service = await _context.Services.FindAsync(appointment.ServiceId);
            var staff = await _context.Users.FindAsync(appointment.StaffId);

            // Cross-backend communication to FastAPI to generate AI Summary
            try {
                var httpClient = _clientFactory.CreateClient();
                var summaryPayload = new {
                    booking_id = appointment.Id,
                    service_name = service?.Name,
                    staff_name = staff?.Name,
                    start_time = appointment.StartTime.ToString("o"),
                    end_time = appointment.EndTime.ToString("o")
                };
                var content = new StringContent(JsonSerializer.Serialize(summaryPayload), Encoding.UTF8, "application/json");
                await httpClient.PostAsync("http://localhost:8000/api/ai/summary", content);
            } catch {
                // Ignore AI failure to not block booking
            }

            return Ok(new { message = "Appointment confirmed successfully", appointment.Id });
        }

        [Authorize]
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
        {
            var appointment = await _context.Appointments.FindAsync(id);
            if (appointment == null) return NotFound();

            var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            var userId = int.Parse(User.FindFirst("id")?.Value ?? "0");

            if (role == "Customer" && appointment.CustomerId != userId) return Forbid();
            if (role == "Staff" && appointment.StaffId != userId) return Forbid();

            appointment.Status = status;
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
