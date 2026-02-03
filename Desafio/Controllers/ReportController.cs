using Desafio.DTOs;
using Desafio.Service;
using Microsoft.AspNetCore.Mvc;

namespace Desafio.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ReportController : ControllerBase
    {
        private readonly ReportService _service;

        public ReportController(ReportService service)
        {
            _service = service;
        }

        [HttpGet("people")]
        public async Task<ActionResult<PeopleReportDTO>> GetPeopleReport()
        {
            return Ok(await _service.GetPeopleReportAsync());
        }

        [HttpGet("categories")]
        public async Task<ActionResult<CategoryReportDTO>> GetCategoryReport()
        {
            return Ok(await _service.GetCategoryReportAsync());
        }
    }
}
