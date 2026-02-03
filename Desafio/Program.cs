using Desafio.Data;
using Desafio.IRepository;
using Desafio.Repository;
using Desafio.Service;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// Configuração dos Controllers e JSON
// - Ignora ciclos de referência para evitar erros em relacionamentos bidirecionais
// - Converte Enums para strings no JSON para melhor legibilidade
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// Configuração do CORS
// Permite que o frontend (React) acesse a API sem restrições de origem
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Swagger/OpenAPI para documentação automática da API
builder.Services.AddOpenApi();

// Configuração da Persistência (SQLite)
// Usamos SQLite para que os dados persistam mesmo após reiniciar o sistema
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=finance.db"));

// Registro de Repositórios (Injeção de Dependência)
// Cada repositório lida com o acesso direto ao banco de dados
builder.Services.AddScoped<IPeopleRepository, PeopleRepository>();
builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<ITransactionRepository, TransactionRepository>();

// Registro de Serviços de Negócio (Injeção de Dependência)
// Contém a lógica de validação e regras de negócio do sistema
builder.Services.AddScoped<PeopleService>();
builder.Services.AddScoped<CategoryService>();
builder.Services.AddScoped<TransactionService>();
builder.Services.AddScoped<ReportService>();

var app = builder.Build();

// Configuração do Pipeline de Requisições
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// app.UseHttpsRedirection();
app.UseCors("AllowAll"); // Ativa o CORS com a política definida acima
app.UseAuthorization();
app.MapControllers();

// Inicialização do Banco de Dados e Carga Inicial (Seed)
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    
    // Garante que o banco de dados seja criado (Migrações ou criação inicial)
    context.Database.EnsureCreated();

    // Se as categorias estiverem vazias, popula com as opções básicas
    if (!context.Categories.Any())
    {
        context.Categories.AddRange(
            new Desafio.Models.Category { Description = "Aluguel", Purpose = Desafio.Enums.PurposeCategory.Despesa },
            new Desafio.Models.Category { Description = "Salário", Purpose = Desafio.Enums.PurposeCategory.Receita },
            new Desafio.Models.Category { Description = "Supermercado", Purpose = Desafio.Enums.PurposeCategory.Despesa }
        );
        context.SaveChanges();
    }
}

app.Run();
