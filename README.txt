Drilling C.B Management - Version 2

Features:
- Arabic / English interface
- Employee records and date-based daily attendance
- Inventory quantities, low-stock alerts, receiving and issuing movements
- Meal records and daily meal totals
- Laundry tracking
- Housekeeping task tracking
- Safety observations / Stop Cards
- JSON backup and restore, CSV summary, print view
- Local-first storage and PWA offline cache

Run locally:
Open index.html in a modern browser. Core records use browser localStorage.

Install for offline PWA use:
Serve the folder over HTTPS, open it in Chrome, then choose Add to Home screen. A service worker cannot be installed from a file:// URL.

Important:
Data is stored only in the current browser on the current device. It is not synchronized or encrypted. Export JSON backups regularly. This version is a single-user local tool, not a multi-user server system.
