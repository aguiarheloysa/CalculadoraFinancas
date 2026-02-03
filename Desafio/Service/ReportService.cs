using Desafio.DTOs;
using Desafio.IRepository;
using Desafio.Enums;
using Microsoft.EntityFrameworkCore;
using Desafio.Data;

namespace Desafio.Service
{
    public class ReportService
    {
        private readonly AppDbContext _context;

        public ReportService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PeopleReportDTO> GetPeopleReportAsync()
        {
            var people = await _context.People
                .Include(p => p.Transactions)
                .ToListAsync();

            var report = new PeopleReportDTO();

            foreach (var person in people)
            {
                var revenue = person.Transactions
                    .Where(t => t.Type == TypeTransaction.Receita)
                    .Sum(t => t.Value);
                
                var expense = person.Transactions
                    .Where(t => t.Type == TypeTransaction.Despesa)
                    .Sum(t => t.Value);

                report.People.Add(new PersonTotalDTO
                {
                    PersonId = person.Id,
                    Name = person.Name,
                    TotalRevenue = revenue,
                    TotalExpense = expense,
                    Balance = revenue - expense
                });
            }

            report.GrandTotalRevenue = report.People.Sum(p => p.TotalRevenue);
            report.GrandTotalExpense = report.People.Sum(p => p.TotalExpense);
            report.GrandNetBalance = report.GrandTotalRevenue - report.GrandTotalExpense;

            return report;
        }

        public async Task<CategoryReportDTO> GetCategoryReportAsync()
        {
            var report = new CategoryReportDTO();

            // Agrupa as transações por descrição da categoria (sem espaços e case-insensitive)
            var categoryTotals = await _context.Transactions
                .Include(t => t.Category)
                .GroupBy(t => t.Category.Description.Trim().ToLower())
                .Select(g => new CategoryTotalDTO
                {
                    CategoryId = 0,
                    Description = g.First().Category.Description.Trim(), // Pega o nome "bonito" original
                    TotalRevenue = g.Where(t => t.Type == TypeTransaction.Receita).Sum(t => t.Value),
                    TotalExpense = g.Where(t => t.Type == TypeTransaction.Despesa).Sum(t => t.Value),
                    Balance = g.Where(t => t.Type == TypeTransaction.Receita).Sum(t => t.Value) - 
                              g.Where(t => t.Type == TypeTransaction.Despesa).Sum(t => t.Value)
                })
                .ToListAsync();

            report.Categories = categoryTotals;
            report.GrandTotalRevenue = report.Categories.Sum(c => c.TotalRevenue);
            report.GrandTotalExpense = report.Categories.Sum(c => c.TotalExpense);
            report.GrandNetBalance = report.GrandTotalRevenue - report.GrandTotalExpense;

            return report;
        }
    }
}
