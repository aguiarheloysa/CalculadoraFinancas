using Desafio.Models;

namespace Desafio.IRepository
{
    public interface ITransactionRepository
    {
        Task<IEnumerable<Transaction>> GetAllAsync();
        Task<Transaction> AddAsync(Transaction transaction);
        Task DeleteAsync(int id);
    }
}
