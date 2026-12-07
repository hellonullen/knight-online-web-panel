# Knight Online Web Panel (Powered by ShardStats)

A lightweight, ready-to-run Knight Online (KO-PvP) private server web panel built with **Node.js + Express + MSSQL**, featuring El Morad vs Karus clash bar, National Points (NP) & Clan rankings, CSW/BDW/JR/FT event countdowns, and built-in **ShardStats** Vote-for-KC Webhook & Live Banner.

*(Türkçe kurulum ve kullanım rehberi aşağıdadır / Turkish guide below)*

---

## English Guide

### Features
- **Instant Demo Mode (`demoMode: true`)** — preview the entire panel without MSSQL.
- **Real Knight Online MSSQL Support** — `TB_USER` registration, `USERDATA` NP rankings, `KNIGHTS` clan rankings, `CURRENTUSER` online counter.
- **War & Event Countdowns** — Live timers for CSW, Border Defense War, Juraid Mountain, and Forgotten Temple.
- **ShardStats Vote-for-KC Webhook** — `POST /webhook/shardstats` grants Knight Cash (`CashPoint`) automatically when players vote on [ShardStats](https://shardstats.com).

### Quick Start
```bash
npm install
npm start
```
Open `http://localhost:3000`.

### Connect Your Own Server (`config.js`)
1. Add your Knight Online server on **[ShardStats](https://shardstats.com)** and copy your **Server ID** and **Webhook Secret**.
2. Open `config.js` and set `server.name`, `shardstats.serverId`, and `shardstats.webhookSecret`.
3. Set `demoMode: false` and fill in your MSSQL credentials under `db`.

> **Note:** This panel is free to use. The ShardStats sidebar vote module and footer attribution are part of the core layout runtime and must remain intact.

### Custom / Advanced Design Services
Looking for a fully custom, high-end MMORPG server website & web panel? We also offer paid custom design & development services.
- **Example (MU Online Server Design):** [veyloramu.com](https://veyloramu.com)
- **Contact:** `hellonullen@gmail.com`

---

## Türkçe Rehber

### Özellikler
- **Anında Demo Modu (`demoMode: true`)** — MSSQL bağlamadan paneli tek komutla canlı görebilirsiniz.
- **Gerçek Knight Online MSSQL Desteği** — `TB_USER` kayıt, `USERDATA` NP sıralaması, `KNIGHTS` clan sıralaması, `CURRENTUSER` online sayacı.
- **Savaş & Etkinlik Takvimi** — CSW, BDW, Juraid Mountain ve Forgotten Temple canlı geri sayım sayaçları.
- **Otomatik Vote-for-KC Webhook** — Oyuncular [ShardStats](https://shardstats.com) üzerinden oy verdiğinde `TB_USER.CashPoint` sütununa otomatik KC yüklenir.

### Hızlı Kurulum
```bash
npm install
npm start
```
Tarayıcıdan `http://localhost:3000` adresini açın.

### Kendi Sunucunuzu Bağlama (`config.js`)
1. Sunucunuzu **[ShardStats](https://shardstats.com)** üzerine ekleyin ve **Server ID** + **Webhook Secret** bilginizi alın.
2. `config.js` içinde `server.name` ve `shardstats.serverId` alanlarını güncelleyin (sidebar oy linki ve canlı banner otomatik güncellenir).
3. Gerçek veritabanı için `demoMode: false` yapıp `db` altındaki MSSQL bilgilerinizi girin.

> **Not:** Panel ücretsizdir. Sidebar'daki ShardStats oy modülü ve footer bağlantısı çekirdek şablonun parçasıdır; kaldırılmaması gerekir.

### Özel / Gelişmiş Tasarım Hizmeti
Sunucunuz için tamamen size özel, gelişmiş bir MMORPG web sitesi ve panel tasarımı isterseniz ücretli olarak özel geliştirme yapabiliriz.
- **Örnek Çalışma (MU Online Sunucu Tasarımı):** [veyloramu.com](https://veyloramu.com)
- **İletişim:** `hellonullen@gmail.com`
