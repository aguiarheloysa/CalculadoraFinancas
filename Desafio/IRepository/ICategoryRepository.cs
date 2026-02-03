using Desafio.Models;

namespace Desafio.IRepository
{
    public interface ICategoryRepository
    {
        Task<IEnumerable<Category>> GetAllAsync();
        Task<Category?> GetByIdAsync(int id);
        Task<Category> AddAsync(Category category);
        // O requisito diz para criar e listar apenas, mas geralmente é bom ter atualizar/deletar no repositório, mesmo que não estejam expostos.
        // O objetivo diz: "funcionalidades básicas de gerenciamento: criação e listagem."
        // Vou me ater aos requisitos para Categoria (Criar, Listar).
    }
}
