# Malaysia Labour Market Intelligence — Power BI Project

**Baca [PROGRESS.md](PROGRESS.md) dulu sebelum mula kerja, dan update dia lepas keputusan/pembetulan penting.**

## Apa projek ni

Dashboard Power BI (portfolio/learning project) yang analyze labour market Malaysia —
Labour Force, Employment, Unemployment, Participation Rate — guna data dari
Department of Statistics Malaysia (DOSM) / OpenDOSM.

Dibuat bawah brand **BRODYN | Business Intelligence & Analytics** (branding user dalam
dashboard footer). Tujuan: portfolio piece untuk tunjuk kerja BI/analytics, bukan
production system untuk client.

## Struktur fail

- `Malaysia_Labour_Market_Intelligence_v1.0.pbix` — fail Power BI utama (versi release/clean)
- `Malaysia_Labour_Market_Intelligence_WORKING.pbix` — fail kerja/draft (tempat edit sebelum promote ke v1.0)
- `*.pdf`, `*.pptx` — export dari Power BI Service untuk share/portfolio
- `*.png`, `ilovepdf_pages-to-jpg/` — screenshot & export imej fail-fail di atas (untuk LinkedIn/portfolio post)
- `Malaysia_Labour_Market_Intelligence_v1.0/Slide*.PNG` — slide auto-generated dari Power BI "Export to PowerPoint"

Dashboard ada 2 page: **Executive Overview** (KPI utama + trend) dan
**Unemployment Deep Dive** (breakdown active/inactive, duration, long-term share).

## Peraturan kerja

- `.pbix` adalah fail binary (zip + compressed data model). Git boleh track dia (versioning),
  tapi **jangan** cuba "baca" atau edit pbix macam source code — diff dia tak meaningful.
  Kalau perlu tengok struktur report (visual.json, page.json), boleh unzip dan inspect,
  tapi edit sebenar kena buat dalam Power BI Desktop sendiri.
- Fail besar (`.pbix`, `.pptx`, `.pdf`, screenshot) — jangan delete atau overwrite tanpa confirm
  dengan user dulu, sebab ni portfolio deliverable, bukan scratch file.
- Bila ada perubahan versi (v1.1, v2.0, dsb.) atau keputusan penting pasal design/data source,
  update PROGRESS.md.
