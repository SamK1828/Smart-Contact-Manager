# Smart Contact Manager

A contact manager with a React and Tailwind CSS frontend and a Spring Boot JSON API. Run the frontend and backend as separate applications during development.

## Features

- Account registration with validation and BCrypt password hashing
- Email/password sign-in and sign-out
- Create, view, update, and delete personal contacts
- Search contacts by name, phone, workplace, notes, or tags; filter favorites and tags
- Mark favorites and sort contacts by name or recency
- Organize contacts with comma-separated tags
- Profile details and password settings
- Responsive React and Tailwind CSS interface
- Spring Boot JSON API with session authentication and CSRF protection
- Per-account contact ownership checks

Image uploads, pagination, and administrative tools are not included in this MVP.

## Screenshots

The screenshots below show the main public, contact-management, and account pages in a desktop landscape layout. The registration image is taller to show the complete form. Contact details and account information shown are fictional demo data.

<table>
  <tr>
    <td align="center"><strong>Landing page</strong><br><img src="docs/screenshots/landing.png" alt="Smart Contacts landing page" width="480"></td>
    <td align="center"><strong>About</strong><br><img src="docs/screenshots/about.png" alt="About Smart Contacts page" width="480"></td>
  </tr>
  <tr>
    <td align="center"><strong>Sign in</strong><br><img src="docs/screenshots/login.png" alt="Sign-in page" width="480"></td>
    <td align="center"><strong>Create account</strong><br><img src="docs/screenshots/signup.png" alt="Account registration page" width="480"></td>
  </tr>
  <tr>
    <td align="center"><strong>Contacts</strong><br><img src="docs/screenshots/contacts.png" alt="Contact list with fictional demo contacts" width="480"></td>
    <td align="center"><strong>Add a contact</strong><br><img src="docs/screenshots/add-contact.png" alt="Add contact form" width="480"></td>
  </tr>
  <tr>
    <td align="center"><strong>Edit a contact</strong><br><img src="docs/screenshots/edit-contact.png" alt="Edit contact form with fictional demo data" width="480"></td>
    <td align="center"><strong>Profile</strong><br><img src="docs/screenshots/profile.png" alt="Profile page" width="480"></td>
  </tr>
  <tr>
    <td align="center"><strong>Settings</strong><br><img src="docs/screenshots/settings.png" alt="Password settings page" width="480"></td>
    <td></td>
  </tr>
</table>

## Requirements

- Java 24
- MySQL
- Node.js 22+ and npm

## Architecture

- The Spring Boot backend provides the REST API, session authentication, CSRF protection, and database access on port `8282`.
- The React frontend runs on the Vite development server at `http://127.0.0.1:5173`.
- Vite proxies `/api`, `/do_login`, and `/logout` to the backend. The browser uses the Vite URL; no local CORS configuration is needed.
- Maven starts and tests the backend only. It does not install or build the frontend.

## Run locally

Start MySQL and create the `smartcontactmanager` database if it does not already exist. The backend defaults to `localhost:3307`, database `smartcontactmanager`, user `root`, an empty password, and Hibernate schema mode `update`. You can override these settings with environment variables.

### 1. Start the backend

From the repository root, open a PowerShell terminal:

```powershell
Set-Location .\smartcontactmanager
$env:DB_URL = "jdbc:mysql://localhost:3307/smartcontactmanager?serverTimezone=UTC"
$env:DB_USERNAME = "root"
$securePassword = Read-Host "MySQL password" -AsSecureString
$env:DB_PASSWORD = (New-Object System.Net.NetworkCredential('', $securePassword)).Password
$env:DDL_AUTO = "update"
.\mvnw.cmd spring-boot:run
```

Leave this terminal running. The backend listens on port `8282`. Its root URL (`http://localhost:8282/`) returns backend status information; it does not serve the React UI. The `update` schema mode creates missing tables while preserving existing tables and records. Use your own MySQL URL or username if they differ from the defaults.

### 2. Start the frontend

Open a second terminal at the repository root. Install frontend dependencies (first run only), then start Vite:

```powershell
Set-Location .\smartcontactmanager\frontend
npm ci
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Keep both terminals running while using the app. Vite forwards API, login, and logout requests to the backend on port `8282`.

#### Start from VS Code tasks

You can start the same servers separately using **Terminal → Run Task…**:

1. Select **Backend: Spring Boot API** and enter the MySQL password when prompted. The password is not saved in the workspace.
2. Select **Frontend: Vite dev server**.

To stop a server, press **Ctrl+C** in its terminal.

### Build the frontend separately

```powershell
Set-Location .\smartcontactmanager\frontend
npm run build
```

The generated site is written to `frontend/dist`. It is not copied into or served by Spring Boot. For production, host the frontend separately and route its API requests to the backend. Manage production database schema migrations separately and set `DDL_AUTO=validate`.

## Run tests

### Backend

```powershell
cd smartcontactmanager
.\mvnw.cmd test
```

Tests use an in-memory H2 database and do not require a local MySQL server.

### Frontend

```powershell
cd smartcontactmanager\frontend
npm ci
npm test
npm run typecheck
npm run build
```

The frontend tests cover auth recovery and failed contact/profile loading states.

## Project layout

```text
smartcontactmanager/
  src/main/java/com/smart/
    config/       Spring Security and user authentication
    controller/   JSON API and backend status route
    dao/          Spring Data repositories
    models/       Persistence models and form objects
    service/      Contact ownership and operations
  src/main/resources/
    static/       Backend static resources
  src/test/       Application and behavior tests
  frontend/
    src/          React and TypeScript application
    dist/         Built frontend (generated)
```
