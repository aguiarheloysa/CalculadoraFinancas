using Desafio.Data;
using Desafio.IRepository;
using Desafio.Models;
using Microsoft.EntityFrameworkCore;

namespace Desafio.Repository
{
    public class PeopleRepository : IPeopleRepository
    {
        private readonly AppDbContext _context;

        public PeopleRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<People>> GetAllAsync()
        {
            return await _context.People
                .Include(p => p.Transactions) // Incluir transações para o cálculo de totais, se necessário, ou usar carregamento tardio (lazy load)
                .ToListAsync();
        }

        public async Task<People?> GetByIdAsync(int id)
        {
            return await _context.People.FindAsync(id);
        }

        public async Task<People?> GetByNameAsync(string name)
        {
            return await _context.People.FirstOrDefaultAsync(p => p.Name == name);
        }

        public async Task<People> AddAsync(People people)
        {
            _context.People.Add(people);
            await _context.SaveChangesAsync();
            return people;
        }

        public async Task UpdateAsync(People people)
        {
            _context.People.Update(people);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var people = await _context.People.FindAsync(id);
            if (people != null)
            {
                _context.People.Remove(people); // Exclusão em cascata configurada no DbContext
                await _context.SaveChangesAsync();
            }
        }
    }
}
