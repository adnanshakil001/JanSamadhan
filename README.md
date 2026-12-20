# JanSamadhan 🇮🇳

### Citizen Grievance & Civic Complaint Management System

**JanSamadhan** is a web-based **e-Governance Civic Complaint Management System** designed to provide citizens with a centralized platform for reporting, tracking, and resolving local civic issues.

The platform connects **Citizens, Technicians, and Administrators** through a structured complaint lifecycle, enabling transparent issue reporting, location-based complaint discovery, technician assignment, resolution tracking, feedback, and performance monitoring.

### Project at a Glance

| | |
| --- | --- |
| **Stack** | ASP.NET Core 8 MVC · C# 12 · Entity Framework Core 8 · SQLite (default) / SQL Server · Razor · Leaflet.js · Bootstrap 5 |
| **Roles** | Citizen, Technician, Department Manager, Administrator (claims-based RBAC) |
| **Data model** | 11 entities — users, admins, complaints, departments, problem-type mappings, assignments, comments + attachments, technician proof photos, ratings, badges |
| **Core flow** | File complaint with GPS + photo → auto-route to department → assign technician → before/after proof upload → citizen rating |
| **Security** | PBKDF2-SHA256 (100k iterations) passwords · CSRF protection · cookie auth (`HttpOnly`, `Secure`, `SameSite=Lax`) · server-side ownership checks · GUID upload names |
| **Landing performance** | Lighthouse mobile **100 / 100 / 100 / 100** (Performance / Accessibility / Best Practices / SEO); FCP 0.9 s, LCP 1.1 s, CLS 0 |
| **Deployment** | Multi-stage .NET 8 Docker image with environment-injected secrets |

---

## 🎯 Problem Statement

Civic issues such as **potholes, broken streetlights, garbage accumulation, damaged roads, and other infrastructure problems** are often reported through disconnected channels such as phone calls, emails, or informal communication.

This can lead to:

* Lost or duplicate complaints
* Lack of complaint tracking
* Poor visibility into resolution progress
* Difficulty assigning issues to the appropriate department
* Limited accountability for field technicians
* Lack of centralized analytics for administrators

**JanSamadhan** addresses these challenges through a centralized digital platform for end-to-end civic complaint management.

---

## 🚀 Key Features

### 👤 Citizen Portal

* Secure registration and login
* Submit civic complaints
* Add complaint title and description
* Upload issue photographs
* Capture geographical coordinates
* View submitted complaints
* Track complaint status
* Discover nearby complaints using an interactive map
* Comment on complaints
* Rate resolved complaints
* Provide resolution feedback

### 🛠️ Technician Portal

* Department-specific work dashboard
* View available complaints
* Claim and process assigned complaints
* Update complaint status
* Upload resolution/after-work photographs
* Earn points for resolving complaints
* Earn badges based on performance
* View technician rankings on the scoreboard

### 🏛️ Administrator Portal

* Manage technicians
* Manage departments
* Monitor complaints across the platform
* View complaint locations on an interactive map
* Monitor active and resolved complaints
* Track system activity and performance

### 🗺️ Location-Based Complaint Management

* GPS-based complaint location
* Interactive maps using Leaflet.js
* OpenStreetMap integration
* Nearby complaint discovery
* Geographical visualization of civic issues

### 🏆 Gamification

Technicians are rewarded for resolving complaints through a performance-based system:

**Points → Badges → Scoreboard**

Example badge levels include:

* 🥉 Bronze
* 🥈 Silver
* 🥇 Gold

This encourages faster and more efficient complaint resolution.

---

## 🔄 Complaint Lifecycle

![JanSamadhan complaint lifecycle: citizen files a Pending complaint with photo and GPS, platform auto-routes it to a department, technician claims it as InProgress or staff assigns it, technician uploads before/after proof as Fixed, and the owner rates the resolution](docs/diagrams/jansamadhan-complaint-lifecycle.svg)

Main path: a citizen files a geotagged complaint with a photo (`Pending`) → the problem type is auto-routed to a department → a technician claims it or a staff member assigns it (`InProgress`) → work-in-progress and fixed proof photos are uploaded (`Fixed`) → the owner rates the resolution.

If an issue cannot be resolved, it can be **reassigned or escalated** for further action.

---

## 🏗️ System Architecture

JanSamadhan follows a **multi-tier ASP.NET Core MVC architecture**. The diagram below shows the main request path: browser views call the ASP.NET Core pipeline, controllers enforce cookie-based roles and ownership checks, EF Core persists to SQLite, uploads land on disk, and the app layout pulls Leaflet tiles and CDN assets.

![JanSamadhan system architecture: Razor views send form and AJAX requests to the ASP.NET Core pipeline, which routes to MVC controllers guarded by cookie authentication and RBAC; controllers call EF Core over SQLite, PasswordService, and GUID upload storage, while views load Leaflet tiles from OpenStreetMap and CDN assets](docs/diagrams/jansamadhan-architecture.svg)

*Editable source: `.archify/architecture-jansamadhan-overview-20261220-214534/candidate.json`; interactive HTML: [`.archify/architecture-jansamadhan-overview-20261220-214534/jansamadhan-architecture.html`](.archify/architecture-jansamadhan-overview-20261220-214534/jansamadhan-architecture.html).*

---

## 🛠️ Technology Stack

| Category            | Technology                           |
| ------------------- | ------------------------------------ |
| Framework           | ASP.NET Core MVC                     |
| Runtime             | .NET 8                               |
| Language            | C# 12                                |
| Frontend            | Razor Views, HTML5, CSS3, JavaScript |
| UI Framework        | Bootstrap 5                          |
| Mapping             | Leaflet.js                           |
| Map Data            | OpenStreetMap                        |
| ORM                 | Entity Framework Core 8              |
| Database            | SQLite (Default) / MS SQL Server     |
| Authentication      | Cookie Authentication                |
| Authorization       | Role-Based Access Control (RBAC)     |
| Password Security   | PBKDF2 (100,000 Iterations, Salted)  |
| Containerization    | Docker (Multi-Stage .NET 8)          |
| Database Migrations | EF Core Migrations                   |
| IDE                 | Visual Studio 2022 / VS Code         |

---

## 👥 User Roles

| Role              | Responsibilities                                                                    |
| ----------------- | ----------------------------------------------------------------------------------- |
| **Citizen**       | Report and track civic complaints, view nearby issues, comment and provide feedback |
| **Technician**    | View department complaints, resolve issues, upload proof, earn points and badges    |
| **Administrator** | Manage users/departments, monitor complaints, and analyze civic issue data          |

---

## 📂 Project Structure

```text
JanSamadhan/
│
├── Controllers/
│   ├── AccountController.cs          # Authentication, session cookies & user profiles
│   ├── AdminController.cs            # Admin dashboard, triage, assignment & CSV export
│   ├── BadgeController.cs            # Gamification badge showcase
│   ├── CommentController.cs          # Multi-party threaded comments & secure attachments
│   ├── ComplaintController.cs        # Grievance ingestion, GPS capture, ratings & status
│   ├── DepartmentController.cs       # Department-level triage & assignment
│   ├── HomeController.cs             # Landing page, nearby issues & scoreboards
│   ├── MapController.cs              # GeoJSON streaming & bounding-box proximity API
│   ├── RoleController.cs             # Administrative RBAC role assignment
│   └── TechnicianController.cs       # Work order queue, two-stage photo uploads & points
│
├── Data/
│   └── ApplicationDbContext.cs       # Entity Framework Core DbContext & relationships
│
├── Models/
│   ├── Admin.cs                      # Administrator credentials & profile
│   ├── Badge.cs                      # Gamification tier thresholds & icons
│   ├── Comment.cs                    # Threaded discussions & visibility flags
│   ├── Complaint.cs                  # Core grievance entity with GPS & department link
│   ├── ComplaintAssignment.cs        # Work-order dispatch history & audit logs
│   ├── ComplaintRating.cs            # 1-5 star citizen reviews & feedback
│   ├── Department.cs                 # Municipal department master data
│   ├── TechnicianPhoto.cs            # In-progress & fixed photo proof records
│   └── User.cs                       # Citizens & field technician profiles
│
├── Services/
│   └── PasswordService.cs            # PBKDF2 HMAC-SHA256 (100,000 iterations) hashing
│
├── Views/
│   ├── Account/                      # Citizen, Admin & Technician login/register views
│   ├── Admin/                        # Admin dashboard, triage, user & scoreboard views
│   ├── Badge/                        # Gamification badge showcase
│   ├── Complaint/                    # Filing, detail tracking & rating views
│   ├── Department/                   # Department management views
│   ├── Home/                         # Landing page, nearby discovery & leaderboards
│   ├── Map/                          # Geospatial GIS map interfaces
│   ├── Role/                         # Administrative role management console
│   ├── Shared/                       # _Layout with CSRF token & common partials
│   └── Technician/                   # Technician workspace, dual-photo upload & queue
│
├── wwwroot/
│   ├── css/                          # Application styles
│   └── uploads/                      # Upload directories (comments, technician)
│
├── Scripts/                          # Database seed & admin-rotation / secret-scan scripts
├── docs/                             # Screenshots and design evidence (see Documentation)
├── .dockerignore                      # Docker build exclusions
├── .gitignore                         # Git exclusions (credentials & temporary files)
├── Dockerfile                         # Production multi-stage .NET 8 Dockerfile
├── Program.cs                         # Application entry point, DI & middleware pipeline
├── DesignTimeDbContextFactory.cs      # EF Core design-time factory
├── JanSamadhan.csproj                 # Project manifest & NuGet dependencies
└── Requirement_Analysis_v2.pdf       # Software requirements specification
```

---

## ⚙️ Getting Started

### Prerequisites

Make sure the following are installed:

* [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
* Visual Studio 2022 or VS Code
* Git
* Docker Desktop *(optional, only for the container workflow)*
* Microsoft SQL Server / LocalDB *(optional — the default configuration uses SQLite and needs no database server)*

### 1. Clone the Repository

```bash
git clone https://github.com/adnanshakil001/JanSamadhan.git
cd JanSamadhan
```

### 2. Run the Application (Local Development)

JanSamadhan is pre-configured with **SQLite** for rapid local bootstrapping. Simply restore dependencies and run:

```bash
dotnet restore
dotnet run
```

Open your browser at `http://localhost:5000` (or the port displayed in your terminal). The SQLite database (`JanSamadhan.db`) and the schema are created automatically on first startup.

> **Note for SQL Server**: If you prefer Microsoft SQL Server or LocalDB, update `DefaultConnection` in `appsettings.json` and change `options.UseSqlite(...)` to `options.UseSqlServer(...)` in `Program.cs`.

#### Administrator bootstrap

No administrator account is hardcoded. On startup the app seeds the first admin (or keeps the single existing admin row in sync) from configuration, in this order of precedence:

| Setting | Environment variable | `appsettings.json` key |
| --- | --- | --- |
| Admin email | `ADMIN_EMAIL` | `Admin:Email` |
| Admin password | `ADMIN_PASSWORD` | `Admin:Password` |
| Display name | `ADMIN_NAME` | `Admin:Name` |

If both email and password are absent, no admin is created. For local development, set them with `dotnet user-secrets` or environment variables rather than editing a tracked file.

---

### 🐳 Run with Docker

To build and run JanSamadhan as a self-contained container:

```bash
# 1. Build the Docker image
docker build -t jansamadhan .

# 2. Run the container with a persistent data volume.
#    The connection string must point inside the mounted volume; the default
#    "Data Source=JanSamadhan.db" would resolve to /app/JanSamadhan.db instead.
docker run -p 8080:8080 \
  -e ASPNETCORE_ENVIRONMENT=Production \
  -e ConnectionStrings__DefaultConnection="Data Source=/app/data/JanSamadhan.db" \
  -e ADMIN_EMAIL="admin@example.com" \
  -e ADMIN_PASSWORD="<generate-a-long-random-password>" \
  -v jansamadhan_data:/app/data \
  -v jansamadhan_uploads:/app/wwwroot/uploads \
  jansamadhan
```

Visit `http://localhost:8080`.

> **Important:** the container listens on plain HTTP `:8080` and currently does **not** enable forwarded-header processing. If you put it behind a TLS-terminating proxy or cloud router, add `UseForwardedHeaders` (see `SYSTEM_DESIGN.md`, Deployment & Operations) so the app can see the original `https` scheme. Until then, use it for local/demo runs only.

---

### ☁️ Cloud Deployment (Render / Railway / VPS)

JanSamadhan includes a production-ready `Dockerfile` compatible with container-native cloud platforms:

1. Push your repository to GitHub.
2. In **Render** or **Railway**, create a new **Web Service** and connect this repository.
3. Select **Docker** as the runtime.
4. Set the following environment variables:

   | Variable | Required | Purpose |
   | --- | --- | --- |
   | `ASPNETCORE_ENVIRONMENT` | Yes | `Production` |
   | `ASPNETCORE_URLS` | Recommended | `http://+:8080` (already set in the Dockerfile; override only if the platform assigns a port) |
   | `ConnectionStrings__DefaultConnection` | Yes | `Data Source=/app/data/JanSamadhan.db` |
   | `ADMIN_EMAIL` | Yes (first deploy) | Seeds or syncs the administrator email |
   | `ADMIN_PASSWORD` | Yes (first deploy) | Long random password; rotating it and redeploying updates the admin row |
   | `ADMIN_NAME` | Optional | Display name for the administrator |

5. Mount a persistent disk at `/app/data` so the SQLite database survives restarts and redeploys. Mount `/app/wwwroot/uploads` too if uploaded photos should persist.
6. Terminate TLS at the platform edge and add forwarded-header support in `Program.cs` before exposing the app publicly.

**Production checklist:** persist `/app/data` (database), persist `/app/wwwroot/uploads` (media), set a strong `ADMIN_PASSWORD`, serve over HTTPS at the edge, back up the database file, and be aware that the container currently runs as root and generates a fresh Data Protection key ring on each start (sessions do not survive restarts or scale across replicas).

---

## 🔐 Security & Hardening

JanSamadhan implements the following security mechanisms (known gaps are listed below rather than hidden):

* **Dual-Channel CSRF Protection:** Enforces server-side `AutoValidateAntiforgeryTokenAttribute` on all POST actions, HTML form verification tokens, and automatic `X-CSRF-TOKEN` header injection via `$.ajaxSetup` for all AJAX/`$.post` operations.
* **Cryptographic Password Security:** Salted PBKDF2 key derivation using HMAC-SHA256 with **100,000 iterations** and 128-bit CSPRNG salts, verified via constant-time comparison to prevent timing attacks.
* **File Upload Controls:** Extension allowlisting for complaint and technician photos (`.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`) and comment attachments (same plus `.pdf`), a 15 MB per-file limit, GUID-only stored filenames, and MIME cross-validation on comment attachments. Files are served as static content, so uploads cannot execute server-side. See [`SYSTEM_DESIGN.md` §7.1](./SYSTEM_DESIGN.md) for the threat model and accepted residual risks.
* **Role-Based Access Control (RBAC):** Strict policy and route enforcement across Citizen (`User`), `Technician`, `DepartmentManager`, and `Admin` actors.
* **Insecure Direct Object Reference (IDOR) Mitigation:** Server-side ownership checks on complaint mutation paths (e.g. only the owner can rate a case). Complaint files and map data are intentionally readable by any authenticated user, so citizens can see that an issue has already been reported. Some comment endpoints still need assignment scoping (see below).
* **Hardened Transport & Session Cookies:** Encrypted auth cookies configured with `HttpOnly = true`, `CookieSecurePolicy.Always`, `SameSite = SameSiteMode.Lax`, and 7-day sliding expiration.
* **Spreadsheet Formula Injection Sanitization:** Cell escaping in CSV/Excel reporting pipelines to neutralize CWE-1236 attacks.
* **Zero Hardcoded Secrets:** Runtime environment variable injection for production administrator initialization and rotation (`ADMIN_EMAIL`, `ADMIN_PASSWORD`: seeds an empty `Admins` table and syncs the sole existing admin row on startup; skipped if either is missing). A pre-commit hook and CI workflow scan for committed credentials; enable the hook locally with `git config core.hooksPath .githooks` (the same scan runs in CI via `Scripts/secret-scan.sh`).
* **Admin Credential Rotation:** For a local disk DB, stop the app and run `python Scripts/rotate_admin.py --db <path-to-JanSamadhan.db>` to replace all admin rows with one new credential (password input hidden; existing rows backed up locally). On hosted platforms with a persistent disk, update `ADMIN_EMAIL`/`ADMIN_PASSWORD` in the host environment and redeploy; startup sync updates the sole admin row. Restart with a fresh Data Protection key ring to invalidate old sessions, and never commit the SQLite DB or uploads.
* **Parameterized Data Access:** All queries are compiled by Entity Framework Core into parameterized SQL; no raw SQL string concatenation is used in the application.

### Known Limitations & Accepted Risks

This is a portfolio/academic project, not a hardened municipal production system. The following are known and deliberately documented rather than silently ignored:

| Area | Current behaviour | Impact |
| --- | --- | --- |
| **Authenticated visibility** | Any signed-in user can open any complaint file and read `/Map/MapData` | Intentional: citizens can confirm an issue is already reported. Do not put private citizen data on a case. |
| **Comment visibility** | Internal notes use `VisibleToUser = false`, but technician/manager comment endpoints are not fully scoped to assigned complaints | Internal notes may be visible or writable outside the intended assignment. |
| **Proof workflow** | Technician status changes are not strictly gated on a before/after photo pair | A case can be marked fixed without complete photographic proof. |
| **Rate limiting** | No login, registration, comment, or upload throttling | Credential stuffing and upload/storage abuse are possible. |
| **Password policy** | No minimum length/complexity enforced at registration | Weak user passwords are allowed. |
| **Security headers** | No CSP, `X-Content-Type-Options`, `Referrer-Policy`, or frame-ancestors policy | XSS impact is higher; clickjacking is not explicitly blocked. |
| **Host filtering** | `AllowedHosts` is `*` | Host-header/canonical-URL injection behind a proxy. |
| **Third-party frontend assets** | App layout loads Bootstrap, jQuery, Leaflet, and Font Awesome from public CDNs without SRI | A compromised CDN could inject script. The landing page uses locally vendored assets. |
| **Deployment/TLS** | Container runs HTTP on `:8080` as root, no forwarded headers, ephemeral Data Protection keys, SQLite path outside the documented volume | Needs hardening before public deployment. Details in `SYSTEM_DESIGN.md`. |
| **Uploads** | Extension-based validation, no magic-byte check, no malware scan, no quota; files are public by URL | Script uploads cannot execute server-side, but malware hosting and abuse remain possible. |
| **Database lifecycle** | `EnsureCreated()` + seed data, not EF Core migrations; SQLite is single-writer | Fine for a demo; schema changes and concurrent write load need a migration strategy. |
| **Notifications / background jobs** | None; status changes are pull-only | Users must revisit the app to see updates. |
| **Report export** | CSV export is real; “Excel” emits CSV and “PDF” emits printable HTML | Files open, but they are not true XLSX/PDF documents. |

Dependency versions (EF Core 8.0.6 and its transitive packages) should be patched to the latest 8.0.x LTS release before any real deployment.

---

## 📊 Core Functional Modules

```text
Authentication
     │
     ├── Citizen
     ├── Technician
     └── Administrator
     
Complaint Management
     │
     ├── Create Complaint
     ├── Track Complaint
     ├── Assign Complaint
     ├── Update Status
     └── Resolve Complaint

Location Services
     │
     ├── GPS Coordinates
     ├── Nearby Complaints
     └── Interactive Maps

Technician Management
     │
     ├── Department Assignment
     ├── Resolution Tracking
     ├── Points
     ├── Badges
     └── Scoreboard

Feedback
     │
     ├── Comments
     ├── Ratings
     └── Resolution Feedback

Administration
     │
     ├── User Management
     ├── Department Management
     ├── Complaint Monitoring
     └── Map-based Analytics
```

---

## 📋 Documentation

Comprehensive architectural specifications and engineering documentation:

* **System Design Blueprint:** [`SYSTEM_DESIGN.md`](./SYSTEM_DESIGN.md) — architecture, request pipeline, ERD and cascade rules, geospatial math, security model, accepted risks, deployment & operations runbook, and a technical interview Q&A bank. The file is intentionally git-ignored (see `.gitignore`), so it ships with the working copy rather than the public repository.
* **Requirement Analysis Specification:** Full requirements specification available in [`Requirement_Analysis_v2.pdf`](./Requirement_Analysis_v2.pdf).
* **Architecture & Lifecycle Diagrams:** Static SVGs under [`docs/diagrams/`](./docs/diagrams) and interactive HTML sources under `.archify/`.
* **UI Screenshots:** Before/after landing-page captures under [`docs/screenshots/phase10/`](./docs/screenshots/phase10).

---

## 🔮 Future Enhancements

Potential future improvements include:

* 📱 Progressive Web App / mobile application
* 🔔 Email and SMS notifications
* 🤖 AI-based automatic complaint categorization
* 🧠 Duplicate complaint detection
* 📍 Advanced geospatial heatmap analytics
* 📊 Advanced administrator dashboards
* 🔎 Intelligent complaint prioritization
* ☁️ Cloud deployment
* 📈 Department-level performance analytics
* 🌐 Multi-language support

---

## 🎓 Project Context

**JanSamadhan** is developed as a major software engineering project demonstrating the practical implementation of:

* Software Requirement Analysis
* MVC Architecture
* Object-Oriented Programming
* Relational Database Design
* RESTful/backend development concepts
* Authentication & Authorization
* Role-Based Access Control
* Geospatial application development
* Entity Framework Core
* Agile-oriented project planning

---

## 👨‍💻 Author

**Adnan Shakil**

* GitHub: [@adnanshakil001](https://github.com/adnanshakil001)
* Project: [JanSamadhan](https://github.com/adnanshakil001/JanSamadhan)

---

## ⭐ Support

If you find this project useful or interesting, consider giving the repository a **⭐ star** on GitHub.

---

