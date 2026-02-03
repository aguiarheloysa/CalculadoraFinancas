using Desafio.Enums;
using Desafio.IRepository;
using Desafio.Models;
using Desafio.Service;
using Moq;
using Xunit;

namespace Desafio.Tests
{
    public class TransactionServiceTests
    {
        private readonly Mock<ITransactionRepository> _transactionRepoMock;
        private readonly Mock<IPeopleRepository> _peopleRepoMock;
        private readonly Mock<ICategoryRepository> _categoryRepoMock;
        private readonly TransactionService _service;

        public TransactionServiceTests()
        {
            _transactionRepoMock = new Mock<ITransactionRepository>();
            _peopleRepoMock = new Mock<IPeopleRepository>();
            _categoryRepoMock = new Mock<ICategoryRepository>();
            _service = new TransactionService(
                _transactionRepoMock.Object, 
                _peopleRepoMock.Object, 
                _categoryRepoMock.Object);
        }

        [Fact]
        public async Task CreateAsync_Under18WithIncome_ThrowsArgumentException()
        {
            // Arrange
            var person = new People { Id = 1, Name = "Kid", Age = 10 };
            var category = new Category { Id = 1, Description = "Salário", Purpose = PurposeCategory.Receita };
            var transaction = new Transaction 
            { 
                Description = "Mesada", 
                Value = 100, 
                Type = TypeTransaction.Receita, 
                PeopleId = 1, 
                CategoryId = 1 
            };

            _peopleRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(person);
            _categoryRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(category);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<ArgumentException>(() => _service.CreateAsync(transaction));
            Assert.Equal("Menores de 18 anos só podem cadastrar despesas.", exception.Message);
        }

        [Fact]
        public async Task CreateAsync_ExpenseWithIncomeCategory_ThrowsArgumentException()
        {
            // Arrange
            var person = new People { Id = 1, Name = "Adult", Age = 25 };
            var category = new Category { Id = 1, Description = "Salário", Purpose = PurposeCategory.Receita };
            var transaction = new Transaction 
            { 
                Description = "Gasto Errado", 
                Value = 50, 
                Type = TypeTransaction.Despesa, 
                PeopleId = 1, 
                CategoryId = 1 
            };

            _peopleRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(person);
            _categoryRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(category);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<ArgumentException>(() => _service.CreateAsync(transaction));
            Assert.Equal("Esta categoria é exclusiva para receitas.", exception.Message);
        }

        [Fact]
        public async Task CreateAsync_IncomeWithExpenseCategory_ThrowsArgumentException()
        {
            // Arrange
            var person = new People { Id = 1, Name = "Adult", Age = 25 };
            var category = new Category { Id = 1, Description = "Aluguel", Purpose = PurposeCategory.Despesa };
            var transaction = new Transaction 
            { 
                Description = "Receita Errada", 
                Value = 500, 
                Type = TypeTransaction.Receita, 
                PeopleId = 1, 
                CategoryId = 1 
            };

            _peopleRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(person);
            _categoryRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(category);

            // Act & Assert
            var exception = await Assert.ThrowsAsync<ArgumentException>(() => _service.CreateAsync(transaction));
            Assert.Equal("Esta categoria é exclusiva para despesas.", exception.Message);
        }

        [Fact]
        public async Task CreateAsync_NegativeValue_ThrowsArgumentException()
        {
            // Arrange
            var transaction = new Transaction { Value = -10, Description = "Negativo" };

            // Act & Assert
            var exception = await Assert.ThrowsAsync<ArgumentException>(() => _service.CreateAsync(transaction));
            Assert.Equal("O valor da transação deve ser um número positivo.", exception.Message);
        }

        [Fact]
        public async Task CreateAsync_ValidTransaction_CallsRepositoryAdd()
        {
            // Arrange
            var person = new People { Id = 1, Name = "Adult", Age = 25 };
            var category = new Category { Id = 1, Description = "Alimentação", Purpose = PurposeCategory.Despesa };
            var transaction = new Transaction 
            { 
                Description = "Almoço", 
                Value = 30, 
                Type = TypeTransaction.Despesa, 
                PeopleId = 1, 
                CategoryId = 1 
            };

            _peopleRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(person);
            _categoryRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(category);
            _transactionRepoMock.Setup(r => r.AddAsync(transaction)).ReturnsAsync(transaction);

            // Act
            var result = await _service.CreateAsync(transaction);

            // Assert
            Assert.NotNull(result);
            _transactionRepoMock.Verify(r => r.AddAsync(transaction), Times.Once);
        }
    }
}
