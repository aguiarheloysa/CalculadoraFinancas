using System.ComponentModel.DataAnnotations;

namespace Desafio.Models
{
    public class People
    {
        public int Id { get; set; }
        [Required]
        [MaxLength(200)]
        public string Name { get; set; }
        public int Age { get; set; }

        public List<Transaction> Transactions { get; set; } = new();
    }
}
