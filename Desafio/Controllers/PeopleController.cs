using Desafio.Models;
using Desafio.Service;
using Microsoft.AspNetCore.Mvc;

namespace Desafio.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PeopleController : ControllerBase
    {
        private readonly PeopleService _service;

        public PeopleController(PeopleService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<People>>> GetAll()
        {
            return Ok(await _service.GetAllAsync());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<People>> GetById(int id)
        {
            var person = await _service.GetByIdAsync(id);
            if (person == null) return NotFound();
            return Ok(person);
        }

        [HttpGet("name/{name}")]
        public async Task<ActionResult<People>> GetByName(string name)
        {
            var person = await _service.GetByNameAsync(name);
            if (person == null) return NotFound();
            return Ok(person);
        }

        [HttpPost]
        public async Task<ActionResult<People>> Create(People person)
        {
            try
            {
                var created = await _service.CreateAsync(person);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, People person)
        {
            if (id != person.Id) return BadRequest();
            try
            {
                await _service.UpdateAsync(person);
                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }
    }
}
