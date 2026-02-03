using Desafio.Controllers;
using Desafio.Enums;
using Desafio.Models;
using Desafio.Service;
using Desafio.IRepository;
using Microsoft.AspNetCore.Mvc;
using Moq;
using Xunit;

namespace Desafio.Tests
{
    public class TransactionControllerTests
    {
        private readonly Mock<ITransactionRepository> _transactionRepoMock;
        private readonly Mock<IPeopleRepository> _peopleRepoMock;
        private readonly Mock<ICategoryRepository> _categoryRepoMock;
        private readonly TransactionService _service;
        private readonly TransactionController _controller;

        public TransactionControllerTests()
        {
            _transactionRepoMock = new Mock<ITransactionRepository>();
            _peopleRepoMock = new Mock<IPeopleRepository>();
            _categoryRepoMock = new Mock<ICategoryRepository>();
            _service = new TransactionService(
                _transactionRepoMock.Object,
                _peopleRepoMock.Object,
                _categoryRepoMock.Object);
            _controller = new TransactionController(_service);
        }

        [Fact]
        public async Task Create_InvalidTransaction_ReturnsBadRequest()
        {
            // Arrange
            var person = new People { Id = 1, Age = 15 };
            var category = new Category { Id = 1, Purpose = PurposeCategory.Receita };
            var transaction = new Transaction 
            { 
                PeopleId = 1, 
                CategoryId = 1, 
                Type = TypeTransaction.Receita, 
                Value = 100,
                Description = "Invalid"
            };

            _peopleRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(person);
            _categoryRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(category);

            // Act
            var result = await _controller.Create(transaction);

            // Assert
            var badRequestResult = Assert.IsType<BadRequestObjectResult>(result.Result);
            Assert.Equal("Menores de 18 anos só podem cadastrar despesas.", badRequestResult.Value);
        }

        [Fact]
        public async Task Create_ValidTransaction_ReturnsCreatedAtAction()
        {
            // Arrange
            var person = new People { Id = 1, Age = 30 };
            var category = new Category { Id = 1, Purpose = PurposeCategory.Ambas };
            var transaction = new Transaction 
            { 
                Id = 10,
                PeopleId = 1, 
                CategoryId = 1, 
                Type = TypeTransaction.Despesa, 
                Value = 50,
                Description = "Valid"
            };

            _peopleRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(person);
            _categoryRepoMock.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(category);
            _transactionRepoMock.Setup(r => r.AddAsync(It.IsAny<Transaction>())).ReturnsAsync(transaction);

            // Act
            var result = await _controller.Create(transaction);

            // Assert
            var createdAtActionResult = Assert.IsType<CreatedAtActionResult>(result.Result);
            Assert.Equal(nameof(TransactionController.GetAll), createdAtActionResult.ActionName);
        }
    }
}
