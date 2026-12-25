# ServicePilot

A modern dark Fluent Windows desktop manager for inspecting, searching, and controlling **Windows Services**.

## Features

- **Live Service Inventory** — Lists service Name, Display Name, Status (`Running` / `Stopped`), and Startup Type (`Automatic` / `Manual` / `Disabled`).
- **Quick Filters** — Filter by status pills (**All / Running / Stopped / Automatic**) or live search.
- **One-Click Controls** — Start, Stop, or Restart services directly (requires Administrator for protected services).

## Getting Started

```powershell
git clone https://github.com/Emmaotiki5/servicepilot.git
cd servicepilot
npm install
npm start
```

> **Note:** Starting, stopping, or restarting Windows services typically requires running ServicePilot as **Administrator**.
