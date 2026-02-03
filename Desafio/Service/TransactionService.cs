using Desafio.IRepository;
using Desafio.Models;
using Desafio.Enums;

namespace Desafio.Service
{
    /// Serviço responsável por gerenciar as transações financeiras.
    /// Contém as principais regras de negócio do sistema.
    public class TransactionService
    {
        private readonly ITransactionRepository _transactionRepository;
        private readonly IPeopleRepository _peopleRepository;
        private readonly ICategoryRepository _categoryRepository;

        public TransactionService(
            ITransactionRepository transactionRepository,
            IPeopleRepository peopleRepository,
            ICategoryRepository categoryRepository)
        {
            _transactionRepository = transactionRepository;
            _peopleRepository = peopleRepository;
            _categoryRepository = categoryRepository;
        }

        public async Task<IEnumerable<Transaction>> GetAllAsync()
        {
            return await _transactionRepository.GetAllAsync();
        }

        /// Cria uma nova transação aplicando validações de negócio.
        public async Task<Transaction> CreateAsync(Transaction transaction)
        {
            await ValidateAsync(transaction);
            return await _transactionRepository.AddAsync(transaction);
        }

        public async Task DeleteAsync(int id)
        {
            await _transactionRepository.DeleteAsync(id);
        }

        /// Valida as regras de negócio antes de persistir uma transação.
        private async Task ValidateAsync(Transaction transaction)
        {
            // Regra 1: Valor deve ser positivo
            if (transaction.Value <= 0)
                throw new ArgumentException("O valor da transação deve ser um número positivo.");

            // Regra 2: Descrição é obrigatória e tem limite de tamanho
            if (string.IsNullOrWhiteSpace(transaction.Description))
                throw new ArgumentException("A descrição é obrigatória.");
            
            if (transaction.Description.Length > 400)
                throw new ArgumentException("A descrição deve ter no máximo 400 caracteres.");

            // Busca as entidades relacionadas para validações cruzadas
            var person = await _peopleRepository.GetByIdAsync(transaction.PeopleId);
            if (person == null) throw new ArgumentException("Pessoa não encontrada.");

            var category = await _categoryRepository.GetByIdAsync(transaction.CategoryId);
            if (category == null) throw new ArgumentException("Categoria não encontrada.");

            // Regra 3: Menores de 18 anos só podem cadastrar despesas
            // Requisito: "Caso o usuário informe um menor de idade (menor de 18), apenas despesas deverão ser aceitas."
            if (person.Age < 18 && transaction.Type == TypeTransaction.Receita)
            {
                throw new ArgumentException("Menores de 18 anos só podem cadastrar despesas.");
            }

            // Regra 4: Compatibilidade entre Categoria e Tipo de Transação
            // Requisito: "restringir a utilização de categorias conforme o valor definido no campo finalidade."
            if (category.Purpose == PurposeCategory.Receita && transaction.Type == TypeTransaction.Despesa)
            {
                throw new ArgumentException("Esta categoria é exclusiva para receitas.");
            }

            if (category.Purpose == PurposeCategory.Despesa && transaction.Type == TypeTransaction.Receita)
            {
                throw new ArgumentException("Esta categoria é exclusiva para despesas.");
            }
        }
    }
}
