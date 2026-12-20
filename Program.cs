using JanSamadhan.Data;
using Microsoft.AspNetCore.Authentication.Cookies;
using JanSamadhan.Services;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

var builder = WebApplication.CreateBuilder(args);

// Compress HTML, CSS, JS and JSON responses (Brotli/Gzip) for faster
// first paint and LCP on slow mobile connections.
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});

// Add services to the container.
builder.Services.AddControllersWithViews(options =>
{
    options.Filters.Add(new Microsoft.AspNetCore.Mvc.AutoValidateAntiforgeryTokenAttribute());
});

builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
});

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Data Source=JanSamadhan.db";

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlite(connectionString));

builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.LoginPath = "/Account/Login";
        options.AccessDeniedPath = "/Account/AccessDenied";
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.ExpireTimeSpan = TimeSpan.FromDays(7);
        options.SlidingExpiration = true;
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole("Admin"));
});

builder.Services.AddScoped<IPasswordService, PasswordService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
    app.UseHttpsRedirection();
}
app.UseResponseCompression();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

// Ensure database is available on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
    var passwordService = scope.ServiceProvider.GetRequiredService<IPasswordService>();
    try
    {
        db.Database.EnsureCreated();
    }
    catch { }

    // Seed the first admin, or keep the sole admin in sync with environment/configuration.
    // This lets hosted deployments rotate credentials by changing ADMIN_EMAIL/ADMIN_PASSWORD
    // and redeploying, without a hardcoded fallback account.
    try
    {
        var adminEmail = Environment.GetEnvironmentVariable("ADMIN_EMAIL") ?? config["Admin:Email"];
        var adminPassword = Environment.GetEnvironmentVariable("ADMIN_PASSWORD") ?? config["Admin:Password"];
        var adminNameEnv = Environment.GetEnvironmentVariable("ADMIN_NAME");
        var adminName = adminNameEnv ?? config["Admin:Name"];

        // Require credentials from env/config; never fall back to a hardcoded default account.
        if (!string.IsNullOrWhiteSpace(adminEmail) && !string.IsNullOrWhiteSpace(adminPassword))
        {
            var admins = db.Admins.ToList();
            var displayName = string.IsNullOrWhiteSpace(adminName) ? "Administrator" : adminName.Trim();
            var email = adminEmail.Trim();

            if (admins.Count == 0)
            {
                db.Admins.Add(new JanSamadhan.Models.Admin
                {
                    Name = displayName,
                    Email = email,
                    PasswordHash = passwordService.HashPassword(adminPassword)
                });
                db.SaveChanges();
            }
            else if (admins.Count == 1)
            {
                var admin = admins[0];
                var requestedName = string.IsNullOrWhiteSpace(adminNameEnv) ? null : adminNameEnv.Trim();
                var emailChanged = !string.Equals(admin.Email, email, StringComparison.Ordinal);
                var nameChanged = requestedName != null && !string.Equals(admin.Name, requestedName, StringComparison.Ordinal);
                var passwordMatches = passwordService.VerifyHashed(admin.PasswordHash, adminPassword);

                if (emailChanged || nameChanged || !passwordMatches)
                {
                    if (emailChanged) admin.Email = email;
                    if (nameChanged) admin.Name = requestedName!;
                    if (!passwordMatches) admin.PasswordHash = passwordService.HashPassword(adminPassword);
                    db.SaveChanges();
                }
            }
        }
    }
    catch { }
}

app.Run();
