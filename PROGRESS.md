# Progress Log

## 2026-11-25 — Sync projek ke GitHub (private repo)

User decide nak backup/sync projek ni ke GitHub, bukan simpan local git je. Repo baru dibuat
di bawah akaun `brodyn-dev` (akaun GitHub yang dah authenticated kat mesin ni, sepadan dengan
branding "BRODYN" dalam dashboard):

- Nama repo: `malaysia-labour-market-intelligence`
- Visibility: **Private** (boleh tukar ke public nanti bila ready showcase)
- Remote `origin` → push dari commit sedia ada (`c4bc7c0` baseline)

Takde perubahan fail baru pada point ni — working tree clean sejak commit lepas.

## 2026-11-25 — Refresh data DOSM: Jul 2026 → Sep 2026

Data dalam `Malaysia_Labour_Market_Intelligence_v1.0.pbix` lapuk 2 bulan (dashboard tunjuk
"Latest Available Period: July 2026", padahal OpenDOSM dah ada data sampai September 2026).
Confirm via `open.dosm.gov.my/data-catalogue/lfs_month` — data OpenDOSM di-update ~11hb tiap
bulan (next update dijangka 11 Dec 2026).

User refresh terus dalam Power BI Desktop (buka `v1.0.pbix` → Home → Refresh → Save).
File berubah: 242,593 → 243,915 bytes, timestamp 25 Nov 2026 17:15. **Nota:** refresh kali ni
buat terus atas `v1.0.pbix`, bukan `WORKING.pbix` dulu macam workflow yang dicadangkan — takde
isu untuk portfolio project, tapi kalau nak lebih safe lain kali, edit WORKING dulu baru promote.

Expected value lepas refresh (dari OpenDOSM API, untuk cross-check manual — Claude Code tak
boleh baca angka terus dalam pbix sebab data model dia binary/VertiPaq):

| Period | Labour Force | Employed | Unemployed | Unemployment Rate |
|---|---|---|---|---|
| Jul 2026 (sebelum) | 17.37M | 16.85M | 520.3K | 3.0% |
| Sep 2026 (lepas refresh) | 17.40M | 16.89M | 513.2K | 2.9% |

**Belum settle:** screenshot/PDF/PPTX/JPG dalam folder ni (`Malaysia Labour Market Intelligence
Dashboard.png`, `*.pdf`, `*.pptx`, `ilovepdf_pages-to-jpg/`, `Malaysia_Labour_Market_Intelligence_v1.0/Slide*.PNG`)
**masih data lama (Jul 2026)** — kalau nak portfolio assets current, kena re-export manual dari
Power BI (Claude Code takde cara automate export ni juga, sama limitation macam refresh).

## 2026-11-25 — Baseline: analysis folder sedia ada + setup CLAUDE.md/PROGRESS.md/git

Folder ni sebelum ni **belum ada git**, tapi dah ada kerja sebenar siap (bukan projek kosong):

- **Deliverable utama**: `Malaysia_Labour_Market_Intelligence_v1.0.pbix` (30 Sep 2026) — Power BI
  dashboard "Malaysia Labour Market Intelligence", 2 page: Executive Overview (Labour Force,
  Employed, Unemployed, Unemployment Rate + trend charts dari 2010–2026) dan Unemployment Deep
  Dive (active vs inactive unemployment, duration breakdown, long-term share).
- Ada jugak `Malaysia_Labour_Market_Intelligence_WORKING.pbix` (24 Sep 2026) — nampak macam
  draft/working copy sebelum v1.0 di-finalize.
- Data source: Department of Statistics Malaysia (DOSM) / OpenDOSM. Note dalam dashboard:
  "Data prior to 2025 based on 2010 Census, data from 2025 onwards based on 2020 Census" — ada
  trend break kat situ, kena ingat bila interpret chart.
- Export/portfolio assets dah siap: PDF, PPTX, dan beberapa PNG/JPG screenshot (termasuk folder
  `ilovepdf_pages-to-jpg` dan `Malaysia_Labour_Market_Intelligence_v1.0/Slide1-3.PNG` — slide
  auto-generated dari Power BI "Export to PowerPoint").
- Branding: "BRODYN | Business Intelligence & Analytics", footer dashboard tulis "For learning
  and portfolio purposes only" — confirm ni portfolio project, bukan client deliverable.
- Struktur pbix (v1.0) dah guna format report baru (Report/definition/pages/*/visuals/*.json) —
  bermakna report layer sebenarnya JSON-based dalam pbix tu, data model dia tetap binary
  (`DataModel` part, ~190KB).

**Apa yang dibuat dalam session ni:**
- Create `CLAUDE.md` (overview projek + struktur fail + peraturan kerja pasal pbix binary).
- Create `PROGRESS.md` (fail ni).
- `git init` local (tak push/remote — tunggu user punya keputusan).

**Belum settle / kena tanya user bila relevant:**
- Tak confirm lagi sama ada WORKING.pbix tu still active development atau dah obsolete (boleh
  archive/delete lepas v1.0 stable).
- Tak tahu lagi plan seterusnya — nak tambah page baru, refresh data, atau publish ke Power BI
  Service untuk sharing.
