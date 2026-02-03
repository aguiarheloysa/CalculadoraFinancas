using Desafio.Models;
using Desafio.Service;
using Microsoft.AspNetCore.Mvc;

namespace Desafio.Controllers
{
    /// Controlador para gerenciamento de transações financeiras.
    [ApiController]
    [Route("api/[controller]")]
    public class TransactionController : ControllerBase
    {
        private readonly TransactionService _service;

        public TransactionController(TransactionService service)
        {
            _service = service;
        }

        /// Lista todas as transações, incluindo dados da pessoa e categoria relacionada.
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Transaction>>> GetAll()
        {
            return Ok(await _service.GetAllAsync());
        }

        /// Cria uma nova transação. Aplica regras de negócio via serviço.
        [HttpPost]
        public async Task<ActionResult<Transaction>> Create(Transaction transaction)
        {
            try
            {
                var created = await _service.CreateAsync(transaction);
                return CreatedAtAction(nameof(GetAll), new { id = created.Id }, created);
            }
            catch (ArgumentException ex)
            {
                // Retorna erro amigável se alguma regra de negócio for violada
                return BadRequest(ex.Message);
            }
        }

        /// Exclui uma transação pelo ID.
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }
    }
}
