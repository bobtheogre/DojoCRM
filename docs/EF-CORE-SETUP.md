# Entity Framework Core Setup for Supabase

This guide outlines how to configure Entity Framework Core to work with Supabase PostgreSQL.

## Prerequisites

1. **Supabase project** set up and configured
2. **Database schema** deployed to Supabase
3. **Connection strings** configured in appsettings

## Step 1: Install Required Packages

Add the following NuGet packages to `DojoCRM.Infrastructure`:

```bash
# Navigate to Infrastructure project
cd src/DojoCRM.Infrastructure

# Install PostgreSQL provider
dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL

# Install EF Tools (if not already installed)
dotnet add package Microsoft.EntityFrameworkCore.Tools

# Install design package for migrations
dotnet add package Microsoft.EntityFrameworkCore.Design
```

## Step 2: Create Entity Models

### Base Entity

```csharp
// DojoCRM.Domain/Common/BaseEntity.cs
using System.ComponentModel.DataAnnotations;

namespace DojoCRM.Domain.Common;

public abstract class BaseEntity
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
```

### Core Entities

```csharp
// DojoCRM.Domain/Entities/Organization.cs
using DojoCRM.Domain.Common;
using System.ComponentModel.DataAnnotations;

namespace DojoCRM.Domain.Entities;

public class Organization : BaseEntity
{
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(100)]
    public string Slug { get; set; } = string.Empty;
    
    public string? Description { get; set; }
    
    [MaxLength(255)]
    public string? WebsiteUrl { get; set; }
    
    [MaxLength(20)]
    public string? PhoneNumber { get; set; }
    
    [MaxLength(255)]
    public string? Email { get; set; }
    
    [MaxLength(255)]
    public string? AddressLine1 { get; set; }
    
    [MaxLength(255)]
    public string? AddressLine2 { get; set; }
    
    [MaxLength(100)]
    public string? City { get; set; }
    
    [MaxLength(100)]
    public string? StateProvince { get; set; }
    
    [MaxLength(20)]
    public string? PostalCode { get; set; }
    
    [MaxLength(100)]
    public string Country { get; set; } = "United States";
    
    [MaxLength(50)]
    public string Timezone { get; set; } = "America/New_York";
    
    public string? LogoUrl { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    // Navigation properties
    public ICollection<Location> Locations { get; set; } = new List<Location>();
    public ICollection<UserRole> UserRoles { get; set; } = new List<UserRole>();
    public ICollection<Program> Programs { get; set; } = new List<Program>();
    public ICollection<Student> Students { get; set; } = new List<Student>();
}
```

```csharp
// DojoCRM.Domain/Entities/Location.cs
using DojoCRM.Domain.Common;
using System.ComponentModel.DataAnnotations;

namespace DojoCRM.Domain.Entities;

public class Location : BaseEntity
{
    [Required]
    public Guid OrganizationId { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(100)]
    public string Slug { get; set; } = string.Empty;
    
    public string? Description { get; set; }
    
    [Required]
    [MaxLength(255)]
    public string AddressLine1 { get; set; } = string.Empty;
    
    [MaxLength(255)]
    public string? AddressLine2 { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string City { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(100)]
    public string StateProvince { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(20)]
    public string PostalCode { get; set; } = string.Empty;
    
    [MaxLength(100)]
    public string Country { get; set; } = "United States";
    
    [MaxLength(20)]
    public string? PhoneNumber { get; set; }
    
    [MaxLength(255)]
    public string? Email { get; set; }
    
    public int? Capacity { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    // Navigation properties
    public Organization Organization { get; set; } = null!;
    public ICollection<Student> Students { get; set; } = new List<Student>();
    public ICollection<Class> Classes { get; set; } = new List<Class>();
}
```

## Step 3: Create DbContext

```csharp
// DojoCRM.Infrastructure/Persistence/ApplicationDbContext.cs
using Microsoft.EntityFrameworkCore;
using DojoCRM.Domain.Entities;
using DojoCRM.Domain.Common;

namespace DojoCRM.Infrastructure.Persistence;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }
    
    // DbSets
    public DbSet<Organization> Organizations { get; set; }
    public DbSet<Location> Locations { get; set; }
    public DbSet<UserRole> UserRoles { get; set; }
    public DbSet<MartialArtsStyle> MartialArtsStyles { get; set; }
    public DbSet<BeltRank> BeltRanks { get; set; }
    public DbSet<Program> Programs { get; set; }
    public DbSet<Student> Students { get; set; }
    public DbSet<StudentProgram> StudentPrograms { get; set; }
    public DbSet<StudentBeltRank> StudentBeltRanks { get; set; }
    public DbSet<Class> Classes { get; set; }
    public DbSet<ClassEnrollment> ClassEnrollments { get; set; }
    public DbSet<Attendance> Attendance { get; set; }
    public DbSet<Payment> Payments { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Configure entity relationships and constraints
        ConfigureOrganization(modelBuilder);
        ConfigureLocation(modelBuilder);
        ConfigureStudent(modelBuilder);
        ConfigureUserRole(modelBuilder);
        
        // Configure table names to match Supabase schema
        modelBuilder.Entity<Organization>().ToTable("organizations");
        modelBuilder.Entity<Location>().ToTable("locations");
        modelBuilder.Entity<UserRole>().ToTable("user_roles");
        modelBuilder.Entity<MartialArtsStyle>().ToTable("martial_arts_styles");
        modelBuilder.Entity<BeltRank>().ToTable("belt_ranks");
        modelBuilder.Entity<Program>().ToTable("programs");
        modelBuilder.Entity<Student>().ToTable("students");
        modelBuilder.Entity<StudentProgram>().ToTable("student_programs");
        modelBuilder.Entity<StudentBeltRank>().ToTable("student_belt_ranks");
        modelBuilder.Entity<Class>().ToTable("classes");
        modelBuilder.Entity<ClassEnrollment>().ToTable("class_enrollments");
        modelBuilder.Entity<Attendance>().ToTable("attendance");
        modelBuilder.Entity<Payment>().ToTable("payments");
        
        // Configure snake_case column names
        ConfigureSnakeCaseNaming(modelBuilder);
    }
    
    private void ConfigureOrganization(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Organization>(entity =>
        {
            entity.HasIndex(e => e.Slug).IsUnique();
            entity.Property(e => e.Name).IsRequired();
            entity.Property(e => e.Slug).IsRequired();
        });
    }
    
    private void ConfigureLocation(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Location>(entity =>
        {
            entity.HasOne(d => d.Organization)
                  .WithMany(p => p.Locations)
                  .HasForeignKey(d => d.OrganizationId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasIndex(e => new { e.OrganizationId, e.Slug }).IsUnique();
        });
    }
    
    private void ConfigureStudent(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Student>(entity =>
        {
            entity.HasOne(d => d.Organization)
                  .WithMany(p => p.Students)
                  .HasForeignKey(d => d.OrganizationId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasOne(d => d.Location)
                  .WithMany(p => p.Students)
                  .HasForeignKey(d => d.LocationId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasIndex(e => e.StudentNumber).IsUnique();
        });
    }
    
    private void ConfigureUserRole(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.Property(e => e.Role)
                  .HasConversion<string>();
        });
    }
    
    private void ConfigureSnakeCaseNaming(ModelBuilder modelBuilder)
    {
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            foreach (var property in entity.GetProperties())
            {
                property.SetColumnName(ToSnakeCase(property.Name));
            }
        }
    }
    
    private string ToSnakeCase(string input)
    {
        return string.Concat(input.Select((x, i) => i > 0 && char.IsUpper(x) ? "_" + x : x.ToString())).ToLower();
    }
    
    public override int SaveChanges()
    {
        UpdateTimestamps();
        return base.SaveChanges();
    }
    
    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        UpdateTimestamps();
        return base.SaveChangesAsync(cancellationToken);
    }
    
    private void UpdateTimestamps()
    {
        var entries = ChangeTracker.Entries()
            .Where(e => e.Entity is BaseEntity && (e.State == EntityState.Added || e.State == EntityState.Modified));
            
        foreach (var entry in entries)
        {
            var entity = (BaseEntity)entry.Entity;
            entity.UpdatedAt = DateTime.UtcNow;
            
            if (entry.State == EntityState.Added)
            {
                entity.CreatedAt = DateTime.UtcNow;
            }
        }
    }
}
```

## Step 4: Configure Dependency Injection

```csharp
// DojoCRM.Infrastructure/DependencyInjection.cs
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;
using Microsoft.EntityFrameworkCore;
using DojoCRM.Infrastructure.Persistence;

namespace DojoCRM.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        // Configure DbContext with PostgreSQL
        services.AddDbContext<ApplicationDbContext>(options =>
        {
            var connectionString = configuration.GetConnectionString("SupabaseConnection")
                ?? configuration.GetConnectionString("DefaultConnection");
                
            options.UseNpgsql(connectionString, npgsqlOptions =>
            {
                npgsqlOptions.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName);
                npgsqlOptions.EnableRetryOnFailure(maxRetryCount: 3);
            });
        });
        
        return services;
    }
}
```

## Step 5: Update Program.cs

```csharp
// DojoCRM.Api/Program.cs
using DojoCRM.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers();
builder.Services.AddInfrastructure(builder.Configuration);

var app = builder.Build();

// Configure pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors();
app.UseAuthorization();
app.MapControllers();

app.Run();
```

## Step 6: Create and Run Migrations

```bash
# Navigate to API project (where Program.cs is)
cd src/DojoCRM.Api

# Add initial migration
dotnet ef migrations add InitialCreate --project ../DojoCRM.Infrastructure

# Update database (once Supabase is configured)
dotnet ef database update --project ../DojoCRM.Infrastructure
```

## Step 7: Verify Setup

### Test Connection

Create a simple controller to test the database connection:

```csharp
// DojoCRM.Api/Controllers/TestController.cs
using Microsoft.AspNetCore.Mvc;
using DojoCRM.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace DojoCRM.Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class TestController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    
    public TestController(ApplicationDbContext context)
    {
        _context = context;
    }
    
    [HttpGet("database")]
    public async Task<IActionResult> TestDatabase()
    {
        try
        {
            var canConnect = await _context.Database.CanConnectAsync();
            var organizations = await _context.Organizations.CountAsync();
            
            return Ok(new 
            { 
                CanConnect = canConnect,
                OrganizationCount = organizations,
                Message = "Database connection successful"
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { Error = ex.Message });
        }
    }
}
```

## Next Steps

1. **Deploy schema** to Supabase using the SQL scripts
2. **Configure connection strings** with actual Supabase credentials
3. **Run migrations** to sync EF Core with the database
4. **Test the API** endpoints with the database
5. **Implement repositories** and services for business logic

## Troubleshooting

### Common Issues

1. **SSL Certificate Errors**
   - Ensure `SSL Mode=Require` in connection string
   - Use `Trust Server Certificate=true` if needed

2. **Connection Timeouts**
   - Check firewall settings
   - Verify Supabase project is running

3. **Migration Errors**
   - Ensure schema doesn't already exist in Supabase
   - Drop and recreate if needed

4. **Case Sensitivity**
   - PostgreSQL is case-sensitive
   - Use snake_case naming convention
