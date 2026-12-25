
## [2026-12-25] — Interactive React Bits-inspired experience upgrade

### Added
- Native JavaScript experience layer with Magic Bento-style spotlight cards, neon glyph hero, scrambled headline, animated counters and responsive Activity Ribbon-style visitor graph.
- Grouped, searchable and keyboard-navigable command palette.
- Formspree-backed FoldSend-style pending/success/error/retry feedback.
- Lightweight topographic SVG asset and reduced-motion fallbacks.

### Preserved
- Static GitHub Pages delivery, existing APIs, Live Hub, visitor analytics worker, contact endpoint, service tracker, maps, themes, notification center and project discovery.

### Validation
- Added syntax and asset checks for the experience layer to the GitHub Actions validation workflow.

# Changelog

## 2026-11-15 — Live Hub integration

- Added a Live Hub section after About, keeping the hero and the original portfolio flow intact.
- Added live Shiraz weather, hourly and three-day outlook, day/night scenes, animated rain/snow/fog/storm effects, and a visual scene preview.
- Added ArzPulse market data for the USD/USDT market proxy, 18K gold and Bitcoin, with Rial-to-Toman conversion.
- Added read-only PySmartHome-PC node telemetry with online/offline/stale status, temperature, humidity and latency.
- Added local cache, lazy loading, visible-tab refresh scheduling, offline fallback and explicit stale/source labels.
- Added a 30-minute GitHub Actions snapshot collector that preserves last-good files when an upstream source fails.
- Preserved the original Matrix loader, galaxy background, GitHub project discovery, analytics, visitor statistics, journey maps, donate section and image assets.

## 2026-11-16 — Service tracker and activity center
- Replaced the basic service road widget with a live, responsive duty dashboard.
- Applied the recorded 3-month, 24-day reduction to the original Jalali end date.
- Added Tehran-time counters for elapsed calendar duration, days, hours, minutes, seconds, and remaining time.
- Added an in-page activity center, persisted local event log, accessible toast notifications, and online/offline status feedback.
- Preserved existing portfolio modules, Live Hub data integrations, analytics, and media assets.


## 2026-12-14 — Service calendar, portfolio SEO and social preview
- Corrected the service reduction to exactly 114 calendar days from the original end date; the computed date is 1405/11/09 (2027-01-29).
- Added complete official public-holiday date lists for Persian years 1404 and 1405, sourced from the University of Tehran Calendar Center calendar tables.
- Added a live attendance-day counter that excludes Fridays and official holidays, deduplicates overlaps, and shows completed/remaining duty days separately from calendar countdowns.
- Added the in-page list of official holidays inside the recorded service interval.
- Added Open Graph and Twitter large-image metadata, a custom 1200×630 social preview, canonical URL, JSON-LD, robots.txt, sitemap.xml, web manifest and icons.
- Refined the visual palette and added a responsive duty-day dashboard while retaining the rest of the portfolio and Live Hub.
- Added a GitHub Actions quality workflow for JavaScript, calendar JSON, exact deduction and SEO metadata validation.


## 2026-12-14 — Service tracker recovery and visual system

- Fixed the service tracker initialization guard: the calculator no longer exits because the legacy `#remaining-days` node is absent.
- Service dates render before the holiday JSON is requested; the dashboard remains usable if the calendar fetch fails.
- Added validated holiday data loading, an explicit fallback status and corrected pre-start remaining-duty-day boundaries.
- Added a locally optimized hero artwork, a refreshed social preview, an optimized brand mark and custom local SVG illustrations for skills, education, project categories and the service tracker.
- Added restrained CSS motion with full `prefers-reduced-motion` handling.

## 2026-12-23 — Verified discharge date and interactive Persian calendar

- Set the user-confirmed final discharge date to 1405/11/07 (2027-01-27).
- Derive the pre-deduction date by adding exactly 114 calendar days; the inverse calculation is asserted.
- Updated the end-date display, weekday, Gregorian date, total days and all service documentation.
- Added a navigable Jalali month calendar with Saturday-first layout, dynamic month lengths, today/Friday/official-holiday/start/discharge markers and selected-day details.
- Refreshed the holiday data verification metadata and canonical University of Tehran Calendar Center source links.
- Added React Bits-inspired spotlight surfaces and micro-interactions in vanilla CSS/JavaScript, without adding React or build-time dependencies.
- Expanded service tracker tests for exact date conversion, month lengths, attendance counts and holiday overlap behavior.
