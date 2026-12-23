# Hi there, I'm Mehrdad 👋

<p align="center">
  <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&size=28&pause=1000&color=00D4FF&center=true&vCenter=true&width=800&lines=Computer+Engineering+Student;IoT+Developer;Embedded+Systems+Enthusiast;Python+Developer;Always+Learning+New+Technologies" />
</p>

---

## 👨‍💻 About Me

I'm **Mehrdad**, a Computer Engineering student from **Shiraz, Iran 🇮🇷**.

I enjoy building modern software and hardware solutions by combining programming, embedded systems, networking, and automation.

I'm passionate about transforming ideas into real-world projects using technologies like **ESP32**, **Python**, **Arduino**, and modern web development.

---

## 🚀 Current Focus

- 🌐 IoT & Smart Home Systems
- 🤖 Embedded Systems Development
- 🐍 Python Applications
- 📡 ESP32 & Arduino Projects
- 🔗 Networking & Automation
- ☁️ Cloud Services
- 💻 Open Source Development

---

## 🛠 Tech Stack

### Languages

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![C++](https://img.shields.io/badge/C++-00599C?style=for-the-badge&logo=cplusplus&logoColor=white)
![C](https://img.shields.io/badge/C-A8B9CC?style=for-the-badge&logo=c&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

### Embedded & IoT

![ESP32](https://img.shields.io/badge/ESP32-E7352C?style=for-the-badge)
![Arduino](https://img.shields.io/badge/Arduino-00979D?style=for-the-badge&logo=arduino&logoColor=white)
![PlatformIO](https://img.shields.io/badge/PlatformIO-F5822A?style=for-the-badge&logo=platformio&logoColor=white)

---

### Software & Tools

![Visual Studio Code](https://img.shields.io/badge/VSCode-007ACC?style=for-the-badge&logo=visualstudiocode&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05033?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
![Windows](https://img.shields.io/badge/Windows-0078D6?style=for-the-badge&logo=windows)
![Blender](https://img.shields.io/badge/Blender-E87D0D?style=for-the-badge&logo=blender&logoColor=white)
![SolidWorks](https://img.shields.io/badge/SolidWorks-CC0000?style=for-the-badge)

---

## 📌 Featured Projects

🚪 Smart RFID Door Access System

🏠 Professional IoT Smart Home Platform

🌡 ESP32 Environmental Monitoring Dashboard

🐍 Python Desktop Applications

🌐 Networking Utilities

📡 ESP32 Web Dashboard

---

## 📊 GitHub Statistics

<p align="center">

<img height="170" src="https://github-readme-stats.vercel.app/api?username=mehrdadmb2&show_icons=true&theme=tokyonight"/>

<img height="170" src="https://github-readme-stats.vercel.app/api/top-langs/?username=mehrdadmb2&layout=compact&theme=tokyonight"/>

</p>

---

## 🔥 GitHub Streak

<p align="center">

<img src="https://streak-stats.demolab.com?user=mehrdadmb2&theme=tokyonight"/>

</p>

---

## 📈 Contribution Graph

<p align="center">

<img src="https://github-readme-activity-graph.vercel.app/graph?username=mehrdadmb2&theme=tokyo-night"/>

</p>

---

## 🌎 Connect With Me

<p>

<a href="https://github.com/mehrdadmb2">
<img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github">
</a>

</p>

---

## 💡 Quote

> "The best way to predict the future is to build it."

---

<p align="center">

<img src="https://komarev.com/ghpvc/?username=mehrdadmb2&label=Profile+Views&color=0e75b6&style=flat"/>

</p>

---

⭐ If you like my work, consider following me and checking out my repositories!


---

## ⚡ Live Hub

The portfolio includes a lightweight, lazy-loaded Live Hub below the About section:

- **Shiraz weather:** current conditions, feels-like temperature, humidity, wind, rain probability, sunrise/sunset and a 3-day outlook. The weather artwork adapts to clear, cloudy, foggy, rainy, snowy, stormy, day and night conditions.
- **Market Pulse:** USD/USDT market proxy, 18K gold and Bitcoin values sourced from [ArzPulse](https://mehrdadmb2.github.io/ArzPulse/). Rial values are converted to Toman by dividing by 10.
- **Smart Home:** public temperature/humidity telemetry and online status from [PySmartHome-PC](https://mehrdadmb2.github.io/PySmartHome-PC/).

The browser first tries the live public sources and falls back to snapshots in `/data`. A GitHub Actions workflow refreshes those snapshots every 30 minutes; unavailable upstream sources do not erase the last good snapshot. The Live Hub starts fetching only when the visitor scrolls near it, pauses its weather scene off-screen, respects reduced-motion settings, and shows stale/offline states instead of inventing values.

### Live data files

- `live-hub.js` — client-side rendering, refresh, caching and source fallbacks.
- `live-hub.css` — isolated glassmorphism and weather-scene styles.
- `scripts/update-live-data.mjs` — scheduled snapshot collector (Node.js 20, no dependencies).
- `.github/workflows/update-live-data.yml` — 30-minute scheduled refresh and manual workflow dispatch.
- `data/` — public, read-only fallback snapshots.

**Privacy note:** only the public sensor status file is consumed. Do not add Wi-Fi credentials, API keys, private tokens, internal LAN addresses or device-control endpoints to these snapshots.


## 🛡️ Persian Service Tracker

The expandable service dashboard includes a live Tehran-time countdown, a separate attendance-day counter and an interactive Saturday-first Jalali calendar.

- **Confirmed discharge date:** `1405/11/07` (`2027-01-27`, Wednesday).
- **Service credit:** exactly `114` calendar days.
- **Pre-credit date:** derived automatically as `1406/02/31` (`2027-05-21`), then checked by subtracting the same 114 days.
- **Attendance rules:** Fridays and verified Iranian public holidays are excluded from attendance-day totals; overlapping dates are counted only once.
- **Holiday data:** local JSON for Persian years 1404 and 1405, cross-checked against the University of Tehran Calendar Center calendar tables.
- **Calendar UI:** month navigation, dynamic month lengths, today/Friday/holiday/start/discharge markers and selected-day details.

See [SERVICE-TRACKER.fa.md](SERVICE-TRACKER.fa.md) for calculation rules, sources and test fixtures. The final date is a personal estimate and should be checked against the official discharge order from the unit.

The site remains a static HTML/CSS/JavaScript project. React Bits-inspired spotlight surfaces and micro-interactions are implemented without adding React, a bundler or runtime package dependencies.
