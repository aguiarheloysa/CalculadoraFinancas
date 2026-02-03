namespace Desafio.DTOs
{
    public class PersonTotalDTO
    {
        public int PersonId { get; set; }
        public string Name { get; set; } = string.Empty;
        public decimal TotalRevenue { get; set; }
        public decimal TotalExpense { get; set; }
        public decimal Balance { get; set; }
    }

    public class PeopleReportDTO
    {
        public List<PersonTotalDTO> People { get; set; } = new();
        public decimal GrandTotalRevenue { get; set; }
        public decimal GrandTotalExpense { get; set; }
        public decimal GrandNetBalance { get; set; }
    }

    public class CategoryTotalDTO
    {
        public int CategoryId { get; set; }
        public string Description { get; set; } = string.Empty;
        public decimal TotalRevenue { get; set; }
        public decimal TotalExpense { get; set; }
        public decimal Balance { get; set; }
    }

    public class CategoryReportDTO
    {
        public List<CategoryTotalDTO> Categories { get; set; } = new();
        public decimal GrandTotalRevenue { get; set; }
        public decimal GrandTotalExpense { get; set; }
        public decimal GrandNetBalance { get; set; }
    }
}
