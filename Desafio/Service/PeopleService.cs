using Desafio.IRepository;
using Desafio.Models;

namespace Desafio.Service
{
    /// Serviço responsável pelo gerenciamento de pessoas.
    public class PeopleService
    {
        private readonly IPeopleRepository _repository;

        public PeopleService(IPeopleRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<People>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<People?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<People?> GetByNameAsync(string name)
        {
            return await _repository.GetByNameAsync(name);
        }

        /// Cria uma pessoa com validação de dados básicos.
        public async Task<People> CreateAsync(People people)
        {
            Validate(people);
            return await _repository.AddAsync(people);
        }

        /// Atualiza os dados de uma pessoa.
        public async Task UpdateAsync(People people)
        {
            Validate(people);
            await _repository.UpdateAsync(people);
        }

        /// Deleta uma pessoa e suas transações (via cascade delete no banco).
        /// Requisito: "Em casos que se delete uma pessoa, todas a transações dessa pessoa deverão ser apagadas."
        public async Task DeleteAsync(int id)
        {
            await _repository.DeleteAsync(id);
        }

   
        /// Valida campos obrigatórios e limites de tamanho.
        private void Validate(People people)
        {
            if (string.IsNullOrWhiteSpace(people.Name))
                throw new ArgumentException("O nome é obrigatório.");
            
            if (people.Name.Length > 200)
                throw new ArgumentException("O nome deve ter no máximo 200 caracteres.");

            if (people.Age < 0)
                throw new ArgumentException("A idade não pode ser negativa.");
        }
    }
}
