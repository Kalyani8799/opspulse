# OpsPulse

**OpsPulse** is a real-time, cross-platform system monitoring and operations dashboard built with **Node.js, Express, and React (Vite)**. It executes Bash scripts on Linux/Unix environments to gather live server metrics and manage processes, while providing a seamless native fallback on Windows.

## Features

* **Real-Time System Metrics (`GET /api/stats`):** Tracks live CPU load, RAM usage (used, total, percentage), disk usage, and system uptime.
* **Active Process Monitor (`GET /api/processes`):** Displays top running processes with User, PID, CPU%, Memory%, and Command details.
* **Safe Process Termination (`POST /api/terminate`):** Safely terminates processes by PID (`kill -15` on Unix / `taskkill` on Windows) with built-in protection against terminating critical system init processes (`PID <= 1`).
* **Automated Backups (`POST /api/actions/backup`):** Triggers automated archive/backup scripts (`backup.sh`) with a simulation fallback on Windows.
* **Cross-Platform Fallback:** Automatically detects if Bash scripts are unavailable and falls back to Node.js's native `os` module so the app runs smoothly on Windows.

## Tech Stack

* **Backend:** Node.js, Express.js, CORS, Child Process (`exec`), Native `os` module
* **Frontend:** React, Vite, CSS
* **Scripting:** Bash (`.sh` scripts for Unix/Linux metrics & backups)

## Project Structure

```text
opspulse/
├── client/          # React + Vite frontend dashboard
├── server.js        # Express API server & OS/Bash integration
├── package.json     # Backend dependencies
└── .gitignore
<img width="1872" height="892" alt="image" src="https://github.com/user-attachments/assets/2485b938-d021-4c1a-9921-53cf6d7f39c5" />
