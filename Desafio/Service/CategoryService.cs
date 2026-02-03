using Desafio.IRepository;
using Desafio.Models;

namespace Desafio.Service
{
    public class CategoryService
    {
        private readonly ICategoryRepository _repository;

        public CategoryService(ICategoryRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<Category>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<Category> CreateAsync(Category category)
        {
            Validate(category);
            return await _repository.AddAsync(category);
        }

        private void Validate(Category category)
        {
            if (string.IsNullOrWhiteSpace(category.Description))
                throw new ArgumentException("A descrição é obrigatória.");

            if (category.Description.Length > 400)
                throw new ArgumentException("A descrição deve ter no máximo 400 caracteres.");
        }
    }
}
