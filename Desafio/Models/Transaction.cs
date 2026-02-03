using System.ComponentModel.DataAnnotations;


namespace Desafio.Models
{
    public class Transaction
    {
        public int Id { get; set; }
        [Required]
        [MaxLength(400)]
        public string Description { get; set; }
        [Range(0.01, double.MaxValue)]
        public decimal Value { get; set; }
        public Enums.TypeTransaction Type { get; set; }

        public int PeopleId { get; set; }
        public People? People { get; set; }
        public int CategoryId { get; set; }
        public Category? Category { get; set; }
    }
}
