using Desafio.Models;

namespace Desafio.IRepository
{
    public interface IPeopleRepository
    {
        Task<IEnumerable<People>> GetAllAsync();
        Task<People?> GetByIdAsync(int id);
        Task<People?> GetByNameAsync(string name);
        Task<People> AddAsync(People people);
        Task UpdateAsync(People people);
        Task DeleteAsync(int id);
    }
}
