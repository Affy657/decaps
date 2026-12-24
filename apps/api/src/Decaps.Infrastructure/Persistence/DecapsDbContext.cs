using Decaps.Domain.Beers;
using Microsoft.EntityFrameworkCore;

namespace Decaps.Infrastructure.Persistence;

public sealed class DecapsDbContext(DbContextOptions<DecapsDbContext> options) : DbContext(options)
{
    private const int CodeLength = 120;
    private const int ColorLength = 7;
    private const int GtinLength = 14;
    private const int NameLength = 160;

    public DbSet<Beer> Beers => Set<Beer>();

    public DbSet<BeerCode> BeerCodes => Set<BeerCode>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Beer>(beer =>
        {
            beer.HasKey(b => b.Id);
            beer.Property(b => b.Id).HasConversion(id => id.Value, value => new BeerId(value));
            beer.Property(b => b.Name).HasMaxLength(NameLength);
            beer.Property(b => b.Brand).HasMaxLength(NameLength);
            beer.Property(b => b.Variant).HasMaxLength(NameLength);
            beer.Property(b => b.Style).HasConversion<string>().HasMaxLength(NameLength);
            beer.Property(b => b.Color).HasConversion<string>().HasMaxLength(CodeLength);
            beer.Property(b => b.AlcoholByVolume).HasPrecision(4, 1);
            beer.Property(b => b.DefaultContainer).HasConversion<string>().HasMaxLength(CodeLength);
            beer.Property(b => b.LabelColor).HasMaxLength(ColorLength);
            beer.Property(b => b.CapColor).HasMaxLength(ColorLength);
        });

        modelBuilder.Entity<BeerCode>(code =>
        {
            code.HasKey(c => c.Gtin);
            code.Property(c => c.Gtin)
                .HasConversion(gtin => gtin.Value, value => ToGtin(value))
                .HasMaxLength(GtinLength);
            code.Property(c => c.VolumeCentiliters).HasPrecision(5, 1);
            code.Property(c => c.Container).HasConversion<string>().HasMaxLength(CodeLength);
            code.HasOne<Beer>().WithMany().HasForeignKey(c => c.BeerId);
        });
    }

    private static Gtin ToGtin(string value) =>
        Gtin.TryCreate(value, out var gtin) ? gtin : throw new InvalidOperationException($"Invalid GTIN in database: {value}");
}
