using System.ComponentModel.DataAnnotations;

namespace Desafio.Models
{
    public class Category
    {
        public int Id { get; set; }
        [Required]
        [MaxLength(400)]
        public string Description { get; set; }
        public Enums.PurposeCategory Purpose { get; set; }
    }
}
