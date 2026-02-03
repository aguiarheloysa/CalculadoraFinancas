using Microsoft.EntityFrameworkCore;
using Desafio.Models;

namespace Desafio.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<People> People { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Transaction> Transactions { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Pessoa
            modelBuilder.Entity<People>()
                .HasKey(p => p.Id);
            modelBuilder.Entity<People>()
                .Property(p => p.Name).HasMaxLength(200).IsRequired();
            
            // Categoria
            modelBuilder.Entity<Category>()
                .HasKey(c => c.Id);
            modelBuilder.Entity<Category>()
                .Property(c => c.Description).HasMaxLength(400);

            // Transacao
            modelBuilder.Entity<Transaction>()
                .HasKey(t => t.Id);
            modelBuilder.Entity<Transaction>()
                .Property(t => t.Description).HasMaxLength(400);
            
            // Relacionamento
            modelBuilder.Entity<Transaction>()
                .HasOne(t => t.People)
                .WithMany(p => p.Transactions)
                .HasForeignKey(t => t.PeopleId)
                .OnDelete(DeleteBehavior.Cascade); // Requer exclusão em cascata para evitar dados órfãos.

            modelBuilder.Entity<Transaction>()
                .HasOne(t => t.Category)
                .WithMany()
                .HasForeignKey(t => t.CategoryId)
                .OnDelete(DeleteBehavior.Restrict); // Normalmente evita-se a deleção em cascata para categorias
        }
    }
}
