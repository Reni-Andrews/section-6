using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartBook.Api.Data;
using SmartBook.Api.Models;

namespace SmartBook.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StaffController : ControllerBase
    {
        private readonly SmartBookDbContext _context;

        public StaffController(SmartBookDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllStaff()
        {
            var staff = await _context.StaffProfiles
                .Include(sp => sp.User)
                .Where(sp => sp.User.IsActive)
                .Select(sp => new { sp.Id, sp.UserId, sp.User.Name, sp.AssignedServiceIds, sp.WorkingHours })
                .ToListAsync();
            return Ok(staff);
        }

        [Authorize(Roles = "Admin,Staff")]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetStaffProfile(int id)
        {
            var profile = await _context.StaffProfiles.Include(sp => sp.User).FirstOrDefaultAsync(sp => sp.Id == id);
            if (profile == null) return NotFound();
            return Ok(new { profile.Id, profile.UserId, profile.User.Name, profile.AssignedServiceIds, profile.WorkingHours });
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateStaffProfile(int id, [FromBody] StaffProfile updatedProfile)
        {
            var profile = await _context.StaffProfiles.FindAsync(id);
            if (profile == null) return NotFound();

            profile.AssignedServiceIds = updatedProfile.AssignedServiceIds;
            profile.WorkingHours = updatedProfile.WorkingHours;
            
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [Authorize(Roles = "Staff")]
        [HttpPut("my-profile")]
        public async Task<IActionResult> UpdateMyProfile([FromBody] StaffProfile updatedProfile)
        {
            var userId = int.Parse(User.FindFirst("id")?.Value ?? "0");
            var profile = await _context.StaffProfiles.FirstOrDefaultAsync(sp => sp.UserId == userId);
            if (profile == null) return NotFound();

            // Staff can only update their working hours, maybe services depending on policy, we allow both here
            profile.WorkingHours = updatedProfile.WorkingHours;
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
