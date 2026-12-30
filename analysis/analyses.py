"""Cross-dataset analyses (phase 3). Pure functions over the parsed tables.

run(t, add) -> (tables, insights)
  tables   : {name: [row dict, ...]}  written to data/derived/ and site/data.js
  insights : [{key, theme, value, label, unit, period, source, note}]  headline facts the
             report quotes. The report must read numbers from here, never type them.

Every number is computed here. Analytical choices (cut-offs, base years) are named
constants below so they are visible and can be challenged.
"""
import math

MIN_LF_K = 20.0          # do not rank districts/constituencies with fewer than 20k in labour force (cautious choice; see an_area_stability for how much small areas actually move)
BASE_YEAR = "2015-01-01"  # base for productivity/wage indices (first productivity year)
PRECOVID_END = "2020-02-01"
COVID_END = "2021-12-01"

MSIC = {}  # section letter -> name, loaded from the official DOSM dictionary at the start of run()
DIVISION = {}  # CPI division code -> name, from the official COICOP dictionary
DIVISION_MS = {}  # the same in Malay, also from that dictionary


# ----------------------------------------------------------------------------- small maths
def mean(xs):
    xs = list(xs)
    return sum(xs) / len(xs)


def sd(xs):
    xs = list(xs)
    m = mean(xs)
    return math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))


def pearson(a, b):
    ma, mb = mean(a), mean(b)
    num = sum((x - ma) * (y - mb) for x, y in zip(a, b))
    den = math.sqrt(sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b))
    return num / den if den else float("nan")


def ranks(xs):
    order = sorted(range(len(xs)), key=lambda i: xs[i])
    r = [0.0] * len(xs)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and xs[order[j + 1]] == xs[order[i]]:
            j += 1
        for k in range(i, j + 1):
            r[order[k]] = (i + j) / 2 + 1
        i = j + 1
    return r


def spearman(a, b):
    return pearson(ranks(a), ranks(b))


def fisher_range(rho, n, factor=1.0):
    """Approximate 95% range of a correlation (Fisher z), treating the n points as independent. factor 1.06 is used for ranks."""
    if n < 5 or abs(rho) >= 1:
        return None, None
    z, w = math.atanh(rho), 1.96 * math.sqrt(factor / (n - 3))
    return math.tanh(z - w), math.tanh(z + w)


def corr_row(labels, xs, ys):
    """Correlation, its range, and what is left of it when the single point that supports it most is taken out."""
    rho, n = pearson(xs, ys), len(xs)
    lo, hi = fisher_range(rho, n)
    side = 1 if rho >= 0 else -1
    left = min(((pearson(xs[:i] + xs[i + 1:], ys[:i] + ys[i + 1:]), labels[i]) for i in range(n)), key=lambda z: (side * z[0], z[1]))
    return {"n": n, "pearson": r(rho, 3), "spearman": r(spearman(xs, ys), 3), "range_low": r(lo, 3), "range_high": r(hi, 3),
            "pearson_without_one": r(left[0], 3), "left_out": left[1]}


def split_gap(a, b):
    """Split the difference between two weighted averages (Kitagawa). a, b: {group: (weight, value)}.
    mix: the groups have different sizes. within: the same group has a different value. Midpoint weights, so the two add up exactly."""
    wa, wb = sum(x[0] for x in a.values()), sum(x[0] for x in b.values())
    ma, mb = sum(x[0] * x[1] for x in a.values()) / wa, sum(x[0] * x[1] for x in b.values()) / wb
    parts = {}
    for k in sorted(set(a) | set(b)):
        (na, va), (nb, vb) = a.get(k, (0, b.get(k, (0, 0))[1])), b.get(k, (0, a.get(k, (0, 0))[1]))
        sa, sb = na / wa, nb / wb
        # Mix is measured against the average level, so a below-average group that grows counts as negative; the sum is unchanged.
        parts[k] = {"share_a": sa, "share_b": sb, "value_a": va, "value_b": vb,
                    "mix": (sb - sa) * ((va + vb) / 2 - (ma + mb) / 2), "within": (vb - va) * (sa + sb) / 2}
    return {"a": ma, "b": mb, "gap": mb - ma, "mix": sum(x["mix"] for x in parts.values()), "within": sum(x["within"] for x in parts.values()), "parts": parts}


# DOSM, technical notes "Poverty in Malaysia 2022": 2016 recalculated with the 2019 poverty line. Not in the open data file.
POVERTY_2016_NEW_LINE = 7.6
# DOSM, "Poverty in Malaysia, 2024" (released 8 October 2025), table 1.1: average poverty line income a month, RM. Not in the open data files.
# https://www.dosm.gov.my/portal-main/release-content/poverty-in-malaysia-2024 (update by hand with each new survey).
POVERTY_LINE_YEAR, POVERTY_LINE, FOOD_LINE = "2024", 2705, 1236
POVERTY_LINE_STATE = {"Johor": 2775, "Kedah": 2362, "Kelantan": 2374, "Melaka": 2751, "Negeri Sembilan": 2493, "Pahang": 2560, "Pulau Pinang": 2399, "Perak": 2364,
                      "Perlis": 2217, "Selangor": 2949, "Terengganu": 2841, "Sabah": 2843, "Sarawak": 2718, "W.P. Kuala Lumpur": 3011, "W.P. Labuan": 2723, "W.P. Putrajaya": 2628}


def cagr(a, b, years):
    return 100 * ((b / a) ** (1 / years) - 1) if a and b and years else None


def pct(a, b):
    return 100 * (b / a - 1) if a else None


def r(x, n=2):
    return None if x is None else round(x, n)


def yr(d):
    return int(d[:4])


def ym(d):
    return d[:7]


def add_year(date, n):
    return f"{int(date[:4]) + n:04d}{date[4:]}"


def add_months(date, n):
    t = int(date[:4]) * 12 + int(date[5:7]) - 1 + n
    return f"{t // 12:04d}-{t % 12 + 1:02d}-01"


# ----------------------------------------------------------------------------- main entry
def run(t, add):
    tables, ins = {}, []
    seen = set()
    MSIC.clear()
    MSIC.update({x["section"]: x["desc_en"] for x in t["msic"] if x["digits"] == "1" and x["canonical"] == "True"})
    DIVISION.clear()
    DIVISION.update({x["division"]: x["desc_en"] for x in t["mcoicop"] if x["digits"] in ("1", "2")})
    DIVISION_MS.clear()
    DIVISION_MS.update({x["division"]: x["desc_bm"] for x in t["mcoicop"] if x["digits"] in ("1", "2")})

    # Official Malay names of the industries and sectors, looked up by their English name. DOSM capitalises some of them differently, so all use sentence case.
    names_ms = {}
    for x in [x for x in t["msic"] if x["digits"] == "1" and x["canonical"] == "True" and x["section"] <= "S"] + list(t["productivity_lookup"]):
        en, ms = x["desc_en"], x["desc_bm"]
        if x.get("section"):
            ms = ms[0] + ms[1:].lower()
        assert names_ms.setdefault(en, ms) == ms, f"two Malay names for {en}"
    tables["an_industry_names"] = [{"name": k, "name_ms": names_ms[k]} for k in sorted(names_ms)]

    def I(key, theme, value=None, unit="", period="", source="", label="", note=""):
        assert key not in seen, f"duplicate insight key {key}"
        seen.add(key)
        if value is not None and (isinstance(value, float) and (math.isnan(value) or math.isinf(value))):
            raise ValueError(f"non-finite insight {key}")
        ins.append({"key": key, "theme": theme, "value": value if value is None else round(value, 4),
                    "label": label, "unit": unit, "period": period, "source": source, "note": note})

    headline(t, tables, I)
    employment_status(t, tables, I)
    unemployment_detail(t, tables, I)
    underemployment(t, tables, I)
    gender(t, tables, I, add)
    geography(t, tables, I, add)
    constituencies(t, tables, I, add)
    area_totals(t, tables, I, add)
    me_profile(t, tables, I, add)
    sectors_and_productivity(t, tables, I, add)
    wages(t, tables, I, add)
    real_wages(t, tables, I, add)
    mean_median(t, tables, I, add)
    formal_wages(t, tables, I, add)
    productivity_identities(t, add)
    productivity_vs_wages(t, tables, I, add)
    cost_of_living(t, tables, I, add)
    food_drivers(t, tables, I, add)
    households(t, tables, I, add)
    area_income_trends(t, tables, I, add)
    macro_links(t, tables, I, add)
    labour_supply(t, tables, I, add)
    activity_links(t, tables, I, add)
    drivers(t, tables, I, add)
    grocery_prices(t, tables, I, add)
    women_by_state(t, tables, I, add)
    noncitizen_pay(t, tables, I, add)

    bad = [i["key"] for i in ins if isinstance(i["value"], float) and not math.isfinite(i["value"])]
    add("A06", "analysis", "error" if bad else "info", "fail" if bad else "pass",
        "All insight values are finite numbers", ", ".join(bad) if bad else f"{len(ins)} insights.")
    return tables, ins


# ----------------------------------------------------------------------------- 1. headline + COVID + seasonality
def headline(t, tables, I):
    m, S = t["lfs_month"], "lfs_month"
    last, prev_y = m[-1], m[-13]
    p = ym(last["date"])
    for k, unit in (("lf", "k"), ("lf_employed", "k"), ("lf_unemployed", "k"), ("lf_outside", "k"),
                    ("u_rate", "%"), ("p_rate", "%"), ("ep_ratio", "%")):
        I(f"headline.{k}.latest", "headline", last[k], unit, p, S)
    I("headline.employed.yoy_abs", "headline", last["lf_employed"] - prev_y["lf_employed"], "k", p, S)
    I("headline.employed.yoy_pct", "headline", pct(prev_y["lf_employed"], last["lf_employed"]), "%", p, S)
    I("headline.unemployed.yoy_abs", "headline", last["lf_unemployed"] - prev_y["lf_unemployed"], "k", p, S)
    I("headline.u_rate.yoy_pp", "headline", last["u_rate"] - prev_y["u_rate"], "pp", p, S)
    I("headline.wap.latest", "headline", last["lf"] + last["lf_outside"], "k", p, S,
      note="Working-age population = labour force + outside labour force.")

    lo = min(x["u_rate"] for x in m)
    lo_m = [x["date"] for x in m if x["u_rate"] == lo]
    I("headline.u_rate.min", "headline", lo, "%", ym(lo_m[-1]), S, note=f"Reached in {len(lo_m)} month(s); period = latest.")
    hi = max(x["u_rate"] for x in m)
    hi_m = [x["date"] for x in m if x["u_rate"] == hi][0]
    I("headline.u_rate.max", "headline", hi, "%", ym(hi_m), S)

    # COVID shock and recovery (within-series comparisons only, see check D07)
    pre = [x for x in m if x["date"].startswith("2019")]
    pre_u = mean(x["u_rate"] for x in pre)
    I("covid.u_rate.avg_2019", "covid", pre_u, "%", "2019", S)
    after_peak = [x for x in m if x["date"] > hi_m and x["u_rate"] <= pre_u]
    if after_peak:
        gap = (int(after_peak[0]["date"][:4]) - int(hi_m[:4])) * 12 + int(after_peak[0]["date"][5:7]) - int(hi_m[5:7])
        I("covid.u_rate.months_to_pre_covid", "covid", gap, "months", ym(after_peak[0]["date"]), S,
          label=ym(hi_m), note="Months from the peak month (label) until the rate first returned to the 2019 average.")
    pre_rows = [x for x in m if x["date"] <= PRECOVID_END]
    peak_emp = max(pre_rows, key=lambda x: x["lf_employed"])
    trough = min([x for x in m if PRECOVID_END < x["date"] <= COVID_END], key=lambda x: x["lf_employed"])
    I("covid.employed.drop_k", "covid", peak_emp["lf_employed"] - trough["lf_employed"], "k", ym(trough["date"]), S,
      label=ym(peak_emp["date"]), note="Pre-COVID employed peak (label) to the trough (period).")
    rec = [x for x in m if x["date"] > trough["date"] and x["lf_employed"] >= peak_emp["lf_employed"]]
    if rec:
        I("covid.employed.recovered", "covid", 1, "", ym(rec[0]["date"]), S, note="First month employed regained the pre-COVID peak.")

    sa = {x["date"]: x for x in t["lfs_month_sa"]}
    by_month = {}
    for x in m:
        if x["date"] in sa:
            by_month.setdefault(int(x["date"][5:7]), []).append(x["u_rate"] - sa[x["date"]]["u_rate"])
    seas = [{"month": k, "avg_nsa_minus_sa_pp": r(mean(v), 3), "n": len(v)} for k, v in sorted(by_month.items())]
    tables["an_seasonality"] = seas
    top = max(seas, key=lambda x: x["avg_nsa_minus_sa_pp"])
    I("seasonality.u_rate.max_gap", "headline", top["avg_nsa_minus_sa_pp"], "pp", f"month {top['month']}", "lfs_month,lfs_month_sa",
      note="Average raw-minus-seasonally-adjusted unemployment rate in the calendar month with the largest gap.")


# ----------------------------------------------------------------------------- 2. employment status
def employment_status(t, tables, I):
    S = "lfs_month_status"
    sh = [x for x in t[S] if x["variable"] == "share"]
    pe = {x["date"]: x for x in t[S] if x["variable"] == "persons"}
    rows = []
    for x in sh:
        rows.append({"date": x["date"], "employer": x["employed_employer"], "employee": x["employed_employee"],
                     "own_account": x["employed_own_account"], "unpaid_family": x["employed_unpaid_family"],
                     "own_account_persons": pe[x["date"]]["employed_own_account"]})
    for i, x in enumerate(rows):
        j = i - 12
        x["own_account_yoy_pct"] = r(pct(rows[j]["own_account_persons"], x["own_account_persons"]), 2) if j >= 0 else None
    tables["an_status_shares"] = rows
    a, b = rows[0], rows[-1]
    for k in ("employer", "employee", "own_account", "unpaid_family"):
        I(f"status.{k}.latest", "status", b[k], "%", ym(b["date"]), S)
        I(f"status.{k}.change_since_start", "status", b[k] - a[k], "pp", f"{ym(a['date'])}..{ym(b['date'])}", S)
    hi = max(rows, key=lambda x: x["own_account"])
    I("status.own_account.max", "status", hi["own_account"], "%", ym(hi["date"]), S)
    I("status.own_account.persons_latest", "status", b["own_account_persons"], "k", ym(b["date"]), S,
      note="Own-account workers are a rough proxy for gig/informal work, not a measure of it.")


# ----------------------------------------------------------------------------- 3+4. duration and youth
def unemployment_detail(t, tables, I):
    S = "lfs_month_duration"
    du = t[S]
    rows = []
    for x in du:
        act = x["unemployed_active"]
        rows.append({"date": x["date"],
                     "short_3mo": r(100 * x["unemployed_active_3mo"] / act, 2),
                     "mid_4_6mo": r(100 * x["unemployed_active_6mo"] / act, 2),
                     "mid_7_12mo": r(100 * x["unemployed_active_12mo"] / act, 2),
                     "long_term": r(100 * x["unemployed_active_long"] / act, 2),
                     "inactive_share_of_unemployed": r(100 * x["unemployed_inactive"] / x["unemployed"], 2),
                     "long_term_persons": x["unemployed_active_long"]})
    tables["an_duration_mix"] = rows
    b = rows[-1]
    I("duration.long_term.latest", "duration", b["long_term"], "%", ym(b["date"]), S,
      note="Share of ACTIVE unemployed looking for work for more than 12 months (DOSM catalogue groups: under 3, 3 to 6, 6 to 12 and over 12 months).")
    I("duration.long_term.persons_latest", "duration", b["long_term_persons"], "k", ym(b["date"]), S)
    I("duration.inactive.latest", "duration", b["inactive_share_of_unemployed"], "%", ym(b["date"]), S)
    # Monthly survey samples are small (one month can spike, e.g. 2019-11), so the peak uses a 3-month average.
    ma = [(rows[i]["date"], mean(x["long_term_persons"] for x in rows[i - 2:i + 1])) for i in range(2, len(rows))]
    pk = max(ma, key=lambda x: x[1])
    I("duration.long_term.persons_peak_3mo_avg", "duration", pk[1], "k", ym(pk[0]), S,
      note="Peak of the trailing 3-month average of long-term active unemployed persons.")
    pre = [x["long_term"] for x in rows if x["date"].startswith("2019")]
    I("duration.long_term.avg_2019", "duration", mean(pre), "%", "2019", S)

    S = "lfs_month_youth"
    yo, md = t[S], {x["date"]: x for x in t["lfs_month"]}
    rows = []
    for x in yo:
        tot = md[x["date"]]
        rows.append({"date": x["date"], "u_rate_15_24": x["u_rate_15_24"], "u_rate_15_30": x["u_rate_15_30"],
                     "u_rate_total": tot["u_rate"], "ratio_15_24": r(x["u_rate_15_24"] / tot["u_rate"], 2),
                     "share_of_unemployed_15_24": r(100 * x["unemployed_15_24"] / tot["lf_unemployed"], 2)})
    tables["an_youth"] = rows
    b = rows[-1]
    I("youth.u_rate_15_24.latest", "youth", b["u_rate_15_24"], "%", ym(b["date"]), S)
    I("youth.ratio.latest", "youth", b["ratio_15_24"], "x", ym(b["date"]), S, note="Youth 15-24 rate divided by the overall rate.")
    I("youth.share_of_unemployed.latest", "youth", b["share_of_unemployed_15_24"], "%", ym(b["date"]), S)
    pre = [x["ratio_15_24"] for x in rows if "2016" <= x["date"][:4] <= "2019"]
    I("youth.ratio.avg_2016_2019", "youth", mean(pre), "x", "2016-2019", S)
    hi = max(rows, key=lambda x: x["u_rate_15_24"])
    I("youth.u_rate_15_24.max", "youth", hi["u_rate_15_24"], "%", ym(hi["date"]), S)


# ----------------------------------------------------------------------------- 5. hidden slack (SRU / TRU)
def underemployment(t, tables, I):
    qd = {x["date"]: x for x in t["lfs_qtr"]}
    piv = {}
    for name, col, tag in (("lfs_qtr_sru_sex", "sru", "sru"), ("lfs_qtr_tru_sex", "tru", "tru")):
        for x in t[name]:
            piv.setdefault(x["date"], {})[f"{tag}_{x['variable']}_{x['sex']}"] = x[col]
    rows = []
    for d in sorted(piv):
        row = {"date": d}
        row.update({k: piv[d].get(k) for k in sorted(piv[d])})
        q = qd.get(d)
        if q and row.get("tru_persons_overall") is not None:
            row["tru_persons_pct_of_lf"] = r(100 * row["tru_persons_overall"] / q["lf"], 2)
            row["slack_proxy_u_plus_tru_pct_of_lf"] = r(100 * (q["lf_unemployed"] + row["tru_persons_overall"]) / q["lf"], 2)
            row["u_rate"] = q["u_rate"]
        rows.append(row)
    tables["an_underemployment_qtr"] = rows
    b = rows[-1]
    p = ym(b["date"])
    S = "lfs_qtr_sru_sex,lfs_qtr_tru_sex"
    I("underemp.sru.rate_latest", "underemployment", b["sru_rate_overall"], "%", p, S,
      note="Share of workers with tertiary education who are in semi-skilled or low-skilled jobs (DOSM catalogue definition).")
    I("underemp.sru.persons_latest", "underemployment", b["sru_persons_overall"], "k", p, S)
    I("underemp.sru.rate_male", "underemployment", b["sru_rate_male"], "%", p, S)
    I("underemp.sru.rate_female", "underemployment", b["sru_rate_female"], "%", p, S)
    I("underemp.tru.rate_latest", "underemployment", b["tru_rate_overall"], "%", p, S,
      note="Share of workers who worked under 30 hours a week but were willing to work more (DOSM catalogue definition).")
    I("underemp.tru.persons_latest", "underemployment", b["tru_persons_overall"], "k", p, S)
    I("underemp.slack_proxy.latest", "underemployment", b["slack_proxy_u_plus_tru_pct_of_lf"], "%", p, S,
      note="Own proxy, NOT an official measure: (unemployed + time-related underemployed persons) / labour force.")
    first = rows[0]
    I("underemp.sru.rate_first", "underemployment", first["sru_rate_overall"], "%", ym(first["date"]), S)
    hi = max(rows, key=lambda x: x["sru_rate_overall"])
    I("underemp.sru.rate_max", "underemployment", hi["sru_rate_overall"], "%", ym(hi["date"]), S)

    age = []
    for tag, name in (("sru", "lfs_qtr_sru_age"), ("tru", "lfs_qtr_tru_age")):
        d = max(x["date"] for x in t[name])
        for x in t[name]:
            if x["date"] == d and x["variable"] == "rate":
                age.append({"age": x["age"], "metric": tag, "rate": x[tag], "date": d})
    tables["an_underemployment_age_latest"] = age
    sru_age = {a["age"]: a["rate"] for a in age if a["metric"] == "sru" and a["age"] != "overall"}
    hi_age = max(sru_age, key=sru_age.get)
    I("underemp.sru.highest_age_group", "underemployment", sru_age[hi_age], "%", p, "lfs_qtr_sru_age", label=hi_age)


# ----------------------------------------------------------------------------- 6. gender
def gender(t, tables, I, add):
    g = {}
    for x in t["lfs_year_sex"]:
        g.setdefault(x["date"], {})[x["sex"]] = x
    wage = {}
    for x in t["wages_state"]:
        if x["state"] == "Malaysia" and x["sex"] in ("male", "female"):
            wage.setdefault(x["date"], {})[x["sex"]] = x
    rows = []
    for d in sorted(g):
        s = g[d]
        row = {"date": d, "p_rate_male": s["male"]["p_rate"], "p_rate_female": s["female"]["p_rate"],
               "p_rate_gap": r(s["male"]["p_rate"] - s["female"]["p_rate"], 2),
               "u_rate_male": s["male"]["u_rate"], "u_rate_female": s["female"]["u_rate"],
               "u_rate_gap_f_minus_m": r(s["female"]["u_rate"] - s["male"]["u_rate"], 2),
               "female_share_of_employed": r(100 * s["female"]["lf_employed"] / s["both"]["lf_employed"], 2)}
        w = wage.get(d)
        row["wage_median_ratio_f_over_m"] = r(w["female"]["wages_median"] / w["male"]["wages_median"], 3) if w else None
        row["wage_mean_ratio_f_over_m"] = r(w["female"]["wages_mean"] / w["male"]["wages_mean"], 3) if w else None
        rows.append(row)
    tables["an_gender_year"] = rows
    a, b = rows[0], rows[-1]
    S, p = "lfs_year_sex", ym(b["date"])
    I("gender.p_gap.first", "gender", a["p_rate_gap"], "pp", ym(a["date"]), S)
    I("gender.p_gap.latest", "gender", b["p_rate_gap"], "pp", p, S)
    I("gender.p_rate_female.latest", "gender", b["p_rate_female"], "%", p, S)
    I("gender.p_rate_female.first", "gender", a["p_rate_female"], "%", ym(a["date"]), S)
    mn = min(rows, key=lambda x: x["p_rate_gap"])
    I("gender.p_gap.min", "gender", mn["p_rate_gap"], "pp", ym(mn["date"]), S)
    I("gender.u_gap.latest", "gender", b["u_rate_gap_f_minus_m"], "pp", p, S, note="Female minus male unemployment rate.")
    I("gender.female_share_employed.latest", "gender", b["female_share_of_employed"], "%", p, S)
    wr = [x for x in rows if x["wage_median_ratio_f_over_m"] is not None]
    I("gender.wage_ratio.latest", "gender", wr[-1]["wage_median_ratio_f_over_m"], "ratio", ym(wr[-1]["date"]), "wages_state",
      note="Female median monthly wage divided by male median (Malaysian citizens, all states).")
    I("gender.wage_ratio.first", "gender", wr[0]["wage_median_ratio_f_over_m"], "ratio", ym(wr[0]["date"]), "wages_state")

    dims = (("age", "wages_age"), ("education", "wages_education"), ("certificate", "wages_certificate"),
            ("industry", "wages_industry"), ("occupation", "wages_occupation"), ("sector", "wages_sector"),
            ("skill", "wages_skill"), ("strata", "wages_strata"), ("ethnicity", "wages_ethnicity"))
    pay = []
    for dim, name in dims:
        col = {"industry": "section"}.get(dim, dim)
        d = max(x["date"] for x in t[name])
        cell = {}
        for x in t[name]:
            if x["date"] == d and x[col] != "overall" and x["sex"] in ("male", "female"):
                cell.setdefault(x[col], {})[x["sex"]] = x
        for cat in sorted(cell):
            c = cell[cat]
            if "male" in c and "female" in c and c["male"]["wages_median"] and c["female"]["wages_median"]:
                pay.append({"dimension": dim, "category": MSIC.get(cat, cat) if dim == "industry" else cat, "date": d,
                            "male_median": c["male"]["wages_median"], "female_median": c["female"]["wages_median"],
                            "ratio_f_over_m": r(c["female"]["wages_median"] / c["male"]["wages_median"], 3),
                            "female_recipients_k": c["female"]["recipients"], "male_recipients_k": c["male"]["recipients"]})
    tables["an_gender_pay_latest"] = pay
    below = [x for x in pay if x["ratio_f_over_m"] < 1]
    I("gender.pay.share_cells_female_lower", "gender", 100 * len(below) / len(pay), "%", "latest year", "wages_*",
      note=f"{len(below)} of {len(pay)} category cells (age, education, industry, occupation, ...) have female median below male.")
    lo = min(pay, key=lambda x: x["ratio_f_over_m"])
    I("gender.pay.min_ratio", "gender", lo["ratio_f_over_m"], "ratio", lo["date"][:4], "wages_*", label=f"{lo['dimension']}: {lo['category']}")
    hi = max(pay, key=lambda x: x["ratio_f_over_m"])
    I("gender.pay.max_ratio", "gender", hi["ratio_f_over_m"], "ratio", hi["date"][:4], "wages_*", label=f"{hi['dimension']}: {hi['category']}")


# ----------------------------------------------------------------------------- 7. geography
def geography(t, tables, I, add):
    qs = t["lfs_qtr_state"]
    last = max(x["date"] for x in qs)
    same_q = "2019" + last[4:]  # the same quarter before COVID, so the season does not enter the comparison (as in drivers())
    states = sorted({x["state"] for x in qs if x["date"] == last})
    wl = max(x["date"] for x in t["wages_state"])
    fl = max(x["date"] for x in t["formal_wages_state"])
    fprev = add_months(fl, -12)
    pl = max(x["date"] for x in t["productivity_state"])
    ws = {x["state"]: x for x in t["wages_state"] if x["date"] == wl and x["sex"] == "both"}
    fw = {x["state"]: x for x in t["formal_wages_state"] if x["date"] == fl}
    fwp = {x["state"]: x for x in t["formal_wages_state"] if x["date"] == fprev}
    pr = {x["state"]: x for x in t["productivity_state"] if x["date"] == pl and x["sector"] == "p0" and x["series"] == "abs"}
    miss = [s for s in states if s not in ws or s not in fw or s not in pr]
    add("A03", "analysis", "error" if miss else "info", "fail" if miss else "pass",
        "State names join across LFS, wages, formal wages and productivity",
        f"Missing in some table: {miss}" if miss else f"{len(states)} states matched in all four tables.")
    rows = []
    for s in states:
        cur = next(x for x in qs if x["date"] == last and x["state"] == s)
        old = next((x for x in qs if x["date"] == same_q and x["state"] == s), None)
        row = {"state": s, "date": last, "lf_k": cur["lf"], "u_rate": cur["u_rate"], "p_rate": cur["p_rate"],
               "u_rate_same_qtr_2019": old["u_rate"] if old else None,
               "p_rate_same_qtr_2019": old["p_rate"] if old else None}
        row["u_rate_change_vs_2019_pp"] = r(row["u_rate"] - row["u_rate_same_qtr_2019"], 2) if old else None
        row["p_rate_change_vs_2019_pp"] = r(row["p_rate"] - row["p_rate_same_qtr_2019"], 2) if old else None
        row["survey_wage_median"] = ws[s]["wages_median"] if s in ws else None
        row["survey_recipients_k"] = ws[s]["recipients"] if s in ws else None
        row["formal_wage_median"] = fw[s]["wages_median"] if s in fw else None
        row["formal_wage_yoy_pct"] = r(pct(fwp[s]["wages_median"], fw[s]["wages_median"]), 2) if s in fw and s in fwp else None
        row["formal_employees"] = fw[s]["employees"] if s in fw else None
        row["output_per_worker_rm"] = pr[s]["output_employment"] if s in pr else None
        rows.append(row)
    tables["an_state_latest"] = rows
    p = ym(last)
    S = "lfs_qtr_state"
    hi = max(rows, key=lambda x: x["u_rate"])
    lo = min(rows, key=lambda x: x["u_rate"])
    I("state.u_rate.highest", "geography", hi["u_rate"], "%", p, S, label=hi["state"])
    I("state.u_rate.lowest", "geography", lo["u_rate"], "%", p, S, label=lo["state"])
    I("state.u_rate.range_pp", "geography", hi["u_rate"] - lo["u_rate"], "pp", p, S)
    I("state.u_rate.sd", "geography", sd(x["u_rate"] for x in rows), "pp", p, S)
    old = [x for x in rows if x["u_rate_same_qtr_2019"] is not None]
    I("state.u_rate.sd_2019", "geography", sd(x["u_rate_same_qtr_2019"] for x in old), "pp", ym(same_q), S)
    wh = max(rows, key=lambda x: x["formal_wage_median"])
    wl_ = min(rows, key=lambda x: x["formal_wage_median"])
    I("state.formal_wage.highest", "geography", wh["formal_wage_median"], "RM", ym(fl), "formal_wages_state", label=wh["state"])
    I("state.formal_wage.lowest", "geography", wl_["formal_wage_median"], "RM", ym(fl), "formal_wages_state", label=wl_["state"])
    ph = max(rows, key=lambda x: x["output_per_worker_rm"])
    pl_ = min(rows, key=lambda x: x["output_per_worker_rm"])
    I("state.productivity.highest", "geography", ph["output_per_worker_rm"], "RM", pl[:4], "productivity_state", label=ph["state"])
    I("state.productivity.lowest", "geography", pl_["output_per_worker_rm"], "RM", pl[:4], "productivity_state", label=pl_["state"])
    worst = max([x for x in rows if x["u_rate_change_vs_2019_pp"] is not None], key=lambda x: x["u_rate_change_vs_2019_pp"])
    I("state.u_rate.biggest_rise_vs_2019", "geography", worst["u_rate_change_vs_2019_pp"], "pp", p, S, label=worst["state"])

    vars_ = (("u_rate", "Unemployment rate"), ("p_rate", "Participation rate"), ("survey_wage_median", "Survey median wage"),
             ("formal_wage_median", "Formal median wage"), ("output_per_worker_rm", "Output per worker"))
    cor = []
    for i, (a, an) in enumerate(vars_):
        for b, bn in vars_[i + 1:]:
            xs = [x[a] for x in rows]
            ys = [x[b] for x in rows]
            cor.append({"var_a": a, "var_b": b, **corr_row([x["state"] for x in rows], xs, ys)})
    tables["an_state_correlations"] = cor
    c = next(x for x in cor if x["var_a"] == "formal_wage_median" and x["var_b"] == "output_per_worker_rm")
    I("state.corr.wage_vs_productivity", "geography", c["spearman"], "rho", p, "state tables",
      note=f"Spearman rank correlation across {c['n']} states (Pearson {c['pearson']}). Small sample, correlation is not causation; WP Kuala Lumpur and Labuan can dominate.")
    c = next(x for x in cor if x["var_a"] == "survey_wage_median" and x["var_b"] == "output_per_worker_rm")
    I("state.corr.pay_vs_output", "geography", c["pearson"], "r", p, "wages_state,productivity_state", note=f"Pearson across {c['n']} states; approximate 95% range {c['range_low']} to {c['range_high']}.")
    I("state.corr.pay_vs_output.without_one", "geography", c["pearson_without_one"], "r", p, "wages_state,productivity_state", label=c["left_out"],
      note="The same correlation without the one state that supports it most.")
    c = next(x for x in cor if x["var_a"] == "u_rate" and x["var_b"] == "formal_wage_median")
    I("state.corr.u_rate_vs_wage", "geography", c["spearman"], "rho", p, "state tables",
      note=f"Spearman across {c['n']} states (Pearson {c['pearson']}). Small sample.")

    ext = []
    for level, name, area_col in (("district", "lfs_district", "district"), ("parliament", "lfs_parlimen", "parlimen")):
        d = max(x["date"] for x in t[name])
        pool = [x for x in t[name] if x["date"] == d and x["u_rate"] is not None and x["lf"] is not None]
        ok = [x for x in pool if x["lf"] >= MIN_LF_K]
        ok.sort(key=lambda x: (x["u_rate"], x[area_col]))
        n_total = sum(1 for x in t[name] if x["date"] == d)
        for kind, sel in (("lowest", ok[:10]), ("highest", ok[::-1][:10])):
            for i, x in enumerate(sel, 1):
                ext.append({"level": level, "kind": kind, "rank": i, "state": x["state"], "area": x[area_col],
                            "u_rate": x["u_rate"], "lf_k": x["lf"], "date": d})
        I(f"geo.{level}.count_used", "geography", len(ok), "areas", d[:4], name,
          note=f"{n_total} areas published, {n_total - len(pool)} with suppressed values, {len(pool) - len(ok)} below the {MIN_LF_K:.0f}k labour-force cut-off (analyst choice).")
        I(f"geo.{level}.u_rate_highest", "geography", ok[-1]["u_rate"], "%", d[:4], name, label=f"{ok[-1][area_col]} ({ok[-1]['state']})")
        I(f"geo.{level}.u_rate_lowest", "geography", ok[0]["u_rate"], "%", d[:4], name, label=f"{ok[0][area_col]} ({ok[0]['state']})")
    tables["an_geo_extremes"] = ext


# ----------------------------------------------------------------------------- 8c. parliamentary constituencies and state seats (DUN)
ANNUAL_BASE_YEAR, SHORT_BASE_YEAR = 2020, 2024  # first year on the newer population base: annual files, then monthly and quarterly files (tested by check A35)
SIZE_BANDS = ((0.0, MIN_LF_K), (MIN_LF_K, 50.0), (50.0, 100.0), (100.0, None))  # labour force, thousands; the first band is below the analysis cut-off
COPY_MIN = 3  # identical level rows in one state and year: three or more is treated as copied values, not coincidence


def _median(xs):
    xs = sorted(xs)
    n = len(xs)
    return xs[n // 2] if n % 2 else (xs[n // 2 - 1] + xs[n // 2]) / 2


def _copied(rows, area_col):
    """{(year, state, area)} for rows whose four level figures are identical to at least COPY_MIN-1 other rows of the same state and year,
    or that belong to a block of COPY_MIN or more rows found again under other areas in a later year (the later year is taken as the source)."""
    groups = {}
    for x in rows:
        groups.setdefault((x["date"][:4], x["state"], x["lf"], x["lf_employed"], x["lf_unemployed"], x["lf_outside"]), []).append(x)
    out = {(k[0], k[1], x[area_col]) for k, g in groups.items() if len(g) >= COPY_MIN for x in g}
    same = {}
    for k, g in groups.items():
        same.setdefault(k[2:], []).extend((k[0], k[1], x[area_col]) for x in g)
    blocks = {}
    for g in same.values():
        for a in g:
            for b in g:
                if a[0] < b[0] and a[1:] != b[1:]:
                    blocks.setdefault((a[:2], b[:2]), set()).add(a)
    return out | {a for g in blocks.values() if len(g) >= COPY_MIN for a in g}


TOP_SEATS = 20  # how many of the highest unemployment rates are checked for coming from one state


def _band(lf):
    for i, (lo, hi) in enumerate(SIZE_BANDS):
        if lf >= lo and (hi is None or lf < hi):
            return i
    return None


def constituencies(t, tables, I, add):
    """Unemployment, participation and labour force for 222 parliamentary seats and 600 state seats (DUN in 13 states), 2021 to 2023.
    Seats under the analysis cut-off are shown but not ranked (a cautious choice; the stability table tests whether small areas move more). Copied rows are kept visible and left out of trends."""
    levels = (("parliament", "lfs_parlimen", "parlimen"), ("dun", "lfs_dun", "dun"))
    years = sorted({x["date"][:4] for x in t["lfs_parlimen"]})
    y0, y1 = years[0], years[-1]
    st_lf = {(x["date"][:4], x["state"]): x for x in t["lfs_state_sex"] if x["sex"] == "both"}
    copies = {name: _copied(t[name], col) for _, name, col in levels}
    out, per = {}, {}
    for level, name, col in levels:
        rows = [x for x in t[name]]
        by = {}
        for x in rows:
            by.setdefault((x["state"], x["parlimen"] if level == "dun" else "", x[col]), {})[x["date"][:4]] = x
        table = []
        for key, ys in sorted(by.items()):
            cur = ys.get(y1)
            if not cur:
                continue
            first = ys.get(y0)
            cp1 = (y1, key[0], key[2]) in copies[name]
            cp0 = (y0, key[0], key[2]) in copies[name]
            sl = st_lf.get((y1, key[0]))
            row = {"state": key[0], "area": key[2], "date": cur["date"], "lf_k": cur["lf"], "employed_k": cur["lf_employed"], "unemployed_k": cur["lf_unemployed"],
                   "u_rate": cur["u_rate"], "p_rate": cur["p_rate"], "ep_ratio": cur["ep_ratio"], "size_band": _band(cur["lf"]),
                   "ranked": cur["lf"] >= MIN_LF_K, "copied_latest": cp1,
                   "state_u_rate": sl["u_rate"] if sl else None,
                   "gap_vs_state_pp": r(cur["u_rate"] - sl["u_rate"], 2) if sl else None,
                   "first_year": int(y0), "u_rate_first": first["u_rate"] if first and not cp0 else None, "copied_first": cp0}
            if level == "dun":
                row["parliament"] = key[1]
            row["change_pp"] = r(cur["u_rate"] - first["u_rate"], 2) if first and not cp0 and not cp1 else None
            table.append(row)
        out[level] = table
        tables["an_con_" + ("parlimen" if level == "parliament" else "dun")] = table
        per[level] = {"rows": rows, "copied_rows": sum(1 for x in rows if (x["date"][:4], x["state"], x[col]) in copies[name]),
                      "copied_states": sorted({k[1] for k in copies[name]})}
    P, D = out["parliament"], out["dun"]
    rk = [x for x in P if x["ranked"]]
    rkd = [x for x in D if x["ranked"]]

    # --- distribution of rates among ranked seats
    edges = (2.0, 3.0, 4.0, 5.0, 6.0)
    bands = []
    for i in range(len(edges) + 1):
        lo = edges[i - 1] if i else None
        hi = edges[i] if i < len(edges) else None
        pick = lambda xs: sum(1 for x in xs if (lo is None or x["u_rate"] >= lo) and (hi is None or x["u_rate"] < hi))
        bands.append({"lo": lo, "hi": hi, "parliament": pick(rk), "dun": pick(rkd)})
    tables["an_con_u_bands"] = bands

    # --- spread inside each state (parliamentary seats)
    spread = []
    for s in sorted({x["state"] for x in P}):
        xs = [x for x in rk if x["state"] == s]
        if len(xs) >= 3:
            us = [x["u_rate"] for x in xs]
            hi_, lo_ = max(xs, key=lambda x: x["u_rate"]), min(xs, key=lambda x: x["u_rate"])
            spread.append({"state": s, "seats_ranked": len(xs), "seats_total": sum(1 for x in P if x["state"] == s), "u_min": min(us), "u_max": max(us),
                           "range_pp": r(max(us) - min(us), 2), "u_median": r(_median(us), 2), "state_u_rate": xs[0]["state_u_rate"],
                           "highest_seat": hi_["area"], "lowest_seat": lo_["area"],
                           # one odd seat can make a gap by itself: the gap left when the most extreme seat is taken out, and which seat that is
                           "range_without_one_pp": r(min(sorted(us)[-2] - min(us), max(us) - sorted(us)[1]), 2),
                           "extreme_seat": (hi_ if sorted(us)[-2] - min(us) <= max(us) - sorted(us)[1] else lo_)["area"]})
    spread.sort(key=lambda x: -x["range_pp"])
    tables["an_con_state_spread"] = spread

    # --- noise by size, and how persistent rates are from the first to the latest year
    sizes = []
    for level, rows_ in (("parliament", P), ("dun", D)):
        for i, (lo, hi) in enumerate(SIZE_BANDS):
            xs = [x for x in rows_ if x["size_band"] == i]
            both = [x for x in xs if x["u_rate_first"] is not None]
            sizes.append({"level": level, "band": i, "lf_lo_k": lo, "lf_hi_k": hi, "seats": len(xs),
                          "u_sd": r(sd([x["u_rate"] for x in xs]), 2) if len(xs) > 2 else None,
                          "u_min": min((x["u_rate"] for x in xs), default=None), "u_max": max((x["u_rate"] for x in xs), default=None),
                          "seats_with_first_year": len(both),
                          "persistence_r": r(pearson([x["u_rate_first"] for x in both], [x["u_rate"] for x in both]), 3) if len(both) > 4 else None})
    tables["an_con_size_bands"] = sizes

    # --- insights
    S = "lfs_parlimen,lfs_dun,lfs_state_sex"
    I("con.year", "constituencies", int(y1), "year", y1, S)
    I("con.first_year", "constituencies", int(y0), "year", y0, S)
    I("con.parliament.n", "constituencies", len(P), "seats", y1, "lfs_parlimen")
    I("con.parliament.n_ranked", "constituencies", len(rk), "seats", y1, "lfs_parlimen", note=f"Seats with at least {MIN_LF_K:.0f} thousand in the labour force (analyst cut-off).")
    I("con.dun.n", "constituencies", len(D), "seats", y1, "lfs_dun")
    I("con.dun.n_ranked", "constituencies", len(rkd), "seats", y1, "lfs_dun")
    I("con.dun.n_states", "constituencies", len({x["state"] for x in D}), "states", y1, "lfs_dun")
    I("con.parliament.n_states", "constituencies", len({x["state"] for x in P}), "states", y1, "lfs_parlimen")
    I("con.parliament.small_share", "constituencies", 100 * (len(P) - len(rk)) / len(P), "%", y1, "lfs_parlimen")
    I("con.dun.small_share", "constituencies", 100 * (len(D) - len(rkd)) / len(D), "%", y1, "lfs_dun")
    for key, rows_, tab in (("parliament", rk, "lfs_parlimen"), ("dun", rkd, "lfs_dun")):
        hi_, lo_ = max(rows_, key=lambda x: (x["u_rate"], x["area"])), min(rows_, key=lambda x: (x["u_rate"], x["area"]))
        I(f"con.{key}.u_highest", "constituencies", hi_["u_rate"], "%", y1, tab, label=f"{hi_['area']} ({hi_['state']})")
        I(f"con.{key}.u_lowest", "constituencies", lo_["u_rate"], "%", y1, tab, label=f"{lo_['area']} ({lo_['state']})")
        I(f"con.{key}.u_median", "constituencies", _median([x["u_rate"] for x in rows_]), "%", y1, tab)
        I(f"con.{key}.above_state_share", "constituencies", 100 * sum(1 for x in rows_ if x["gap_vs_state_pp"] is not None and x["gap_vs_state_pp"] > 0) / len(rows_), "%", y1, tab,
          note="Share of ranked seats whose unemployment rate is above their state's rate.")
    top = sorted(rk, key=lambda x: (-x["u_rate"], x["area"]))[:TOP_SEATS]
    lead = max(sorted({x["state"] for x in top}), key=lambda s: sum(1 for x in top if x["state"] == s))
    I("con.parliament.top_n", "constituencies", len(top), "seats", y1, "lfs_parlimen", note="How many of the highest unemployment rates are looked at together (analyst choice).")
    I("con.parliament.top_from_one_state", "constituencies", sum(1 for x in top if x["state"] == lead), "seats", y1, "lfs_parlimen", label=lead, note="Seats among those highest rates that are in the state with the most of them.")
    centre = mean([x["u_rate"] for x in rk])
    within = sum((x["u_rate"] - mean([z["u_rate"] for z in rk if z["state"] == x["state"]])) ** 2 for x in rk)
    I("con.parliament.between_state_share", "constituencies", 100 * (1 - within / sum((x["u_rate"] - centre) ** 2 for x in rk)), "%", y1, "lfs_parlimen", note="Share of the variation in seat rates that is differences between state averages; each ranked seat counts once.")
    natl = {x["date"][:4]: x["u_rate"] for x in t["lfs_year"]}
    I("con.national.u_rate", "constituencies", natl[y1], "%", y1, "lfs_year", note="Same year as the seat figures.")
    I("con.national.u_rate_first", "constituencies", natl[y0], "%", y0, "lfs_year")
    I("con.parliament.u_sd", "constituencies", sd([x["u_rate"] for x in rk]), "pp", y1, "lfs_parlimen")
    w = spread[0]
    I("con.spread.widest", "constituencies", w["range_pp"], "pp", y1, "lfs_parlimen", label=w["state"], note="Highest minus lowest unemployment rate among ranked seats in the state.")
    n_ = min(spread, key=lambda x: x["range_pp"])
    I("con.spread.narrowest", "constituencies", n_["range_pp"], "pp", y1, "lfs_parlimen", label=n_["state"])
    I("con.spread.states", "constituencies", len(spread), "states", y1, "lfs_parlimen")
    sz = {(x["level"], x["band"]): x for x in sizes}
    I("con.noise.sd_small", "constituencies", sz[("parliament", 0)]["u_sd"], "pp", y1, "lfs_parlimen", note="Standard deviation of the rate among seats under the cut-off.")
    I("con.noise.sd_large", "constituencies", sz[("parliament", 3)]["u_sd"], "pp", y1, "lfs_parlimen", note="Standard deviation among the largest seats.")
    both = [x for x in rk if x["u_rate_first"] is not None]
    I("con.persistence.ranked", "constituencies", pearson([x["u_rate_first"] for x in both], [x["u_rate"] for x in both]), "r", f"{y0}..{y1}", "lfs_parlimen",
      note="Correlation of each ranked seat's rate between the first and latest year, copied rows excluded. A weak link would mean the rate mostly reflects survey noise.")
    I("con.persistence.n", "constituencies", len(both), "seats", f"{y0}..{y1}", "lfs_parlimen")
    ch = [x["change_pp"] for x in both if x["change_pp"] is not None]
    I("con.change.median_pp", "constituencies", _median(ch), "pp", f"{y0}..{y1}", "lfs_parlimen", note="Median change in the unemployment rate of ranked seats, copied rows excluded.")
    I("con.change.share_lower", "constituencies", 100 * sum(1 for c in ch if c < 0) / len(ch), "%", f"{y0}..{y1}", "lfs_parlimen")
    I("con.copies.parliament_rows", "constituencies", per["parliament"]["copied_rows"], "rows", f"{y0}..{y1}", "lfs_parlimen")
    I("con.copies.dun_rows", "constituencies", per["dun"]["copied_rows"], "rows", f"{y0}..{y1}", "lfs_dun")
    I("con.copies.states", "constituencies", len(set(per["parliament"]["copied_states"]) | set(per["dun"]["copied_states"])), "states", f"{y0}..{y1}", S,
      label=", ".join(sorted(set(per["parliament"]["copied_states"]) | set(per["dun"]["copied_states"]))))

    # --- do small areas move more from year to year? Districts, parliamentary seats and state seats, size = the smaller labour force of the two years
    stab = []
    for level, name, col in (("district", "lfs_district", "district"), ("parliament", "lfs_parlimen", "parlimen"), ("dun", "lfs_dun", "dun")):
        cp_ = copies.get(name) or _copied(t[name], col)
        ser_ = {}
        for x in t[name]:
            if x["u_rate"] is None or x["lf"] is None or (x["date"][:4], x["state"], x[col]) in cp_:
                continue
            if level == "district" and abs(x["lf"] - x["lf_employed"] - x["lf_unemployed"]) > 0.2 * x["lf"]:
                continue  # the published labour force contradicts its own parts (Sabah 2020), so its size band would be wrong
            ser_.setdefault((x["state"], x.get("parlimen", ""), x[col]), {})[int(x["date"][:4])] = (x["u_rate"], x["lf"])
        steps_ = {i: ([], [], []) for i in range(len(SIZE_BANDS))}
        for ys in ser_.values():
            for y, (u0, l0) in ys.items():
                if y + 1 in ys:
                    u1, l1 = ys[y + 1]
                    s_ = steps_[_band(min(l0, l1))]
                    s_[0].append(abs(u1 - u0)); s_[1].append(u0); s_[2].append(u1)
        yrs = sorted({x["date"][:4] for x in t[name]})
        for i, (lo, hi) in enumerate(SIZE_BANDS):
            a_, b_, c_ = steps_[i]
            stab.append({"level": level, "band": i, "lf_lo_k": lo, "lf_hi_k": hi, "steps": len(a_), "first_year": int(yrs[0]), "last_year": int(yrs[-1]),
                         "mean_abs_change_pp": r(mean(a_), 2) if a_ else None, "median_abs_change_pp": r(_median(a_), 2) if a_ else None,
                         "year_to_year_r": r(pearson(b_, c_), 3) if len(a_) > 4 else None})
    tables["an_area_stability"] = stab
    stb = {(x["level"], x["band"]): x for x in stab}
    for level in ("district", "parliament", "dun"):
        lo_b, hi_b = stb[(level, 0)], stb[(level, len(SIZE_BANDS) - 1)]
        per_ = f"{lo_b['first_year']}..{lo_b['last_year']}"
        for tag, b_ in (("small", lo_b), ("large", hi_b)):
            I(f"geo.stability.{level}.{tag}_change", "constituencies", b_["mean_abs_change_pp"], "pp", per_, f"lfs_{'parlimen' if level == 'parliament' else level}",
              note="Mean absolute year-to-year change in the unemployment rate, copied rows excluded; size = the smaller labour force of the two years.")
            I(f"geo.stability.{level}.{tag}_r", "constituencies", b_["year_to_year_r"], "r", per_, f"lfs_{'parlimen' if level == 'parliament' else level}")
            I(f"geo.stability.{level}.{tag}_steps", "constituencies", b_["steps"], "steps", per_, f"lfs_{'parlimen' if level == 'parliament' else level}")

    # --- checks
    tol_state, tol_dun = 0.02, 0.05
    bad_years, worst = [], {}
    for y in years:
        ps = {}
        for x in t["lfs_parlimen"]:
            if x["date"][:4] == y:
                ps[x["state"]] = ps.get(x["state"], 0) + x["lf"]
        diffs = {s: ps[s] / st_lf[(y, s)]["lf"] - 1 for s in ps if (y, s) in st_lf}
        off = [s for s, d in diffs.items() if abs(d) > tol_state]
        if off:
            wst = max(off, key=lambda s: abs(diffs[s]))
            bad_years.append(f"{y}: {len(off)} of {len(diffs)} states off by more than {tol_state * 100:.0f}% (worst {wst}, {diffs[wst] * 100:+.0f}%)")
    add("A25", "analysis", "warning" if bad_years else "info", "warn" if bad_years else "pass",
        "Parliamentary seats added up against the state labour force",
        ("; ".join(bad_years) + ". In most states the earlier years are much closer to the older population base still used by the quarterly state file (A35); Kedah and Kelantan also have copied rows (A27). Only years that add up are used for levels and rankings.") if bad_years
        else f"All years within {tol_state * 100:.0f}% for every state.")
    msgs = []
    for y in years:
        dn = {}
        for x in t["lfs_dun"]:
            if x["date"][:4] == y:
                dn[(x["state"], x["parlimen"])] = dn.get((x["state"], x["parlimen"]), 0) + x["lf"]
        pp = {(x["state"], x["parlimen"]): x["lf"] for x in t["lfs_parlimen"] if x["date"][:4] == y}
        d = {k: dn[k] / pp[k] - 1 for k in dn if k in pp and pp[k]}
        off = [k for k, v in d.items() if abs(v) > tol_dun]
        if off:
            wk = max(off, key=lambda k: abs(d[k]))
            msgs.append(f"{y}: {len(off)} of {len(d)} seats off by more than {tol_dun * 100:.0f}% (worst {wk[1]}, {d[wk] * 100:+.0f}%)")
    add("A26", "analysis", "warning" if msgs else "info", "warn" if msgs else "pass",
        "State seats (DUN) added up against their parliamentary seat",
        ("; ".join(msgs) + ". The cause is not established.") if msgs else f"All years within {tol_dun * 100:.0f}% for every seat.")
    cp = [f"{name}: {per[lv]['copied_rows']} rows in {', '.join(per[lv]['copied_states'])}" for lv, name, _ in (("parliament", "lfs_parlimen", 0), ("dun", "lfs_dun", 0)) if per[lv]["copied_rows"]]
    add("A27", "analysis", "warning" if cp else "info", "warn" if cp else "pass",
        "Constituency rows with repeated values (likely copied, not estimated)",
        (f"{COPY_MIN} or more rows of one state and year with the same labour force, employed, unemployed and outside-labour-force figures, or a block of rows found again under other seats in a later year: " + "; ".join(cp)
         + ". These rows are shown but left out of trends and rankings. The cause is not established.") if cp else "No state-year has identical rows.")


# ----------------------------------------------------------------------------- 8c-2. do the area files add up, and which population base do they use?
def area_totals(t, tables, I, add):
    """Districts and seats against the state files, and the annual against the quarterly state file (working-age people = labour force + outside)."""
    wap = lambda x: x["lf"] + x["lf_outside"]
    ann = {(x["state"], x["date"][:4]): x for x in t["lfs_state_sex"] if x["sex"] == "both"}
    q = {}
    for x in t["lfs_qtr_state"]:
        q.setdefault((x["state"], x["date"][:4]), []).append(wap(x))
    qa = {k: mean(v) for k, v in q.items() if len(v) == 4}
    seats = {}
    for x in t["lfs_parlimen"]:
        k = (x["state"], x["date"][:4])
        seats[k] = seats.get(k, 0) + wap(x)
    rows = [{"state": s, "year": int(y), "annual_wap_k": r(wap(ann[(s, y)]), 1), "quarterly_wap_k": r(v, 1), "gap_pct": r(100 * (v / wap(ann[(s, y)]) - 1), 2),
             "seats_wap_k": r(seats[(s, y)], 1) if (s, y) in seats else None} for (s, y), v in sorted(qa.items()) if (s, y) in ann]
    tables["an_state_base_gap"] = rows
    size = {}
    for x in rows:
        size.setdefault(x["year"], []).append(abs(x["gap_pct"]))
    apart = [y for y, g in sorted(size.items()) if mean(g) > 2]
    expected = list(range(ANNUAL_BASE_YEAR, SHORT_BASE_YEAR))
    S = "lfs_state_sex,lfs_qtr_state"
    calm = max((max(g) for y, g in size.items() if y not in apart), default=0)
    worst = sorted((x for x in rows if x["year"] in apart or not apart), key=lambda x: (x["gap_pct"], x["state"]))
    per = f"{apart[0]}..{apart[-1]}" if apart else "none"
    I("base.gap.highest", "demography", worst[-1]["gap_pct"], "%", str(worst[-1]["year"]), S, label=worst[-1]["state"], note="Quarterly working-age population of a state above the annual file.")
    I("base.gap.lowest", "demography", worst[0]["gap_pct"], "%", str(worst[0]["year"]), S, label=worst[0]["state"], note="Quarterly working-age population of a state below the annual file.")
    I("base.gap.years", "demography", len(apart), "years", per, S, note="Years in which the two state files differ by more than 2% on average.")
    I("base.gap.other_years_max", "demography", calm, "%", f"outside {per}", S, note="Largest gap of any state in the other years.")
    add("A35", "analysis", "warning", "warn",
        "Annual and quarterly state files move to a new population base in different years",
        f"Working-age people by state: the two files agree within {calm:.1f}% except in {', '.join(map(str, apart)) or 'no year'}, when they differ by {worst[0]['gap_pct']:+.0f}% ({worst[0]['state']}) to {worst[-1]['gap_pct']:+.0f}% ({worst[-1]['state']}). "
        f"The annual file steps to new state sizes in {ANNUAL_BASE_YEAR}; the quarterly file follows in {SHORT_BASE_YEAR}. Consistent with the 2020 Census base being applied to the annual file first (inferred from the data). DOSM's catalogue page for lfs_month says its 2020 Census base starts in 2025, but the state sizes move in {SHORT_BASE_YEAR}. "
        f"Growth in head counts across those steps is not a labour market change."
        + ("" if apart == expected else f" Expected years {expected}: DOSM may have revised a file, so review ANNUAL_BASE_YEAR and SHORT_BASE_YEAR."))

    # ---------- districts against the annual state file
    tot, gone = {}, {}
    for x in t["lfs_district"]:
        k = (x["state"], x["date"][:4])
        if x["lf_employed"] is None:
            continue
        tot[k] = tot.get(k, 0) + x["lf_employed"] + x["lf_unemployed"]
        if x["lf"] is None or abs(x["lf"] - x["lf_employed"] - x["lf_unemployed"]) > 0.2 * x["lf"]:
            gone[k] = gone.get(k, 0) + 1
    diff = {k: 100 * (v / ann[k]["lf"] - 1) for k, v in tot.items() if k in ann}
    far = max(diff, key=lambda k: (abs(diff[k]), k))
    bad = [k for k, d in diff.items() if abs(d) > 2]
    note = "; ".join(f"{k[0]} {k[1]}: {n} districts have a blank or contradictory labour force" for k, n in sorted(gone.items()))
    I("geo.district.vs_state.max_gap", "geography", abs(diff[far]), "%", far[1], "lfs_district,lfs_state_sex", label=far[0], note="Largest gap between the sum of a state's districts and the state's labour force.")
    I("geo.district.vs_state.states", "geography", len({k[0] for k in diff}), "states", "", "lfs_district,lfs_state_sex")
    add("A36", "analysis", "warning" if bad or gone else "info", "warn" if bad or gone else "pass", "Districts add up to the state labour force",
        f"{len(diff)} state-years, employed plus unemployed: largest gap {abs(diff[far]):.1f}% ({far[0]} {far[1]})." + (f" {note}." if note else ""))

    # ---------- figures inside each row of the area files
    msgs = []
    for name in ("lfs_district", "lfs_parlimen", "lfs_dun"):
        parts, outside = {}, {}
        for x in t[name]:
            if None in (x["lf"], x["lf_employed"], x["lf_unemployed"], x["lf_outside"], x["p_rate"]):
                continue
            k = f"{x['state']} {x['date'][:4]}"
            if abs(x["lf"] - x["lf_employed"] - x["lf_unemployed"]) > max(0.5, 0.05 * x["lf"]):
                parts[k] = parts.get(k, 0) + 1
            if abs(100 * x["lf"] / wap(x) - x["p_rate"]) > 5:
                outside[k] = outside.get(k, 0) + 1
        for what, g in (("employed plus unemployed is not the labour force", parts), ("the outside-labour-force figure contradicts the participation rate", outside)):
            if g:
                msgs.append(f"{name}, {what}: " + ", ".join(f"{k} ({n})" for k, n in sorted(g.items())))
    add("A37", "analysis", "warning" if msgs else "info", "warn" if msgs else "pass", "Figures inside each district and seat row agree with each other",
        ("; ".join(msgs) + ". The seat pages use the rates and the labour force, not the employed or outside-labour-force columns.") if msgs else "All rows consistent.")


# ----------------------------------------------------------------------------- 8d. "where do I stand": lookup tables for the personal comparison page
BAND_ORDER = ("below_2000", "2000-2999", "3000-3999", "4000-4999", "5000-5999", "6000-6999", "7000-7999", "8000-8999", "9000-9999",
              "10000-10999", "11000-11999", "12000-12999", "13000-13999", "14000-14999", "15000_above")
KNOT_TOL_PP = 2.5  # the two ways of locating a wage in the distribution should agree within this many points


def _interp(knots, x):
    """Linear interpolation of cumulative share at wage x between (wage, cum) knots; None outside the knots."""
    for (x0, y0), (x1, y1) in zip(knots, knots[1:]):
        if x0 <= x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0) if x1 > x0 else y1
    return None


def me_profile(t, tables, I, add):
    """Tables the browser uses to place a person's pay or household income in DOSM's published distributions.
    Nothing here is personal data; the visitor's own figures never leave the browser."""
    d = max(x["date"] for x in t["formal_wages_band"])
    by = {x["band"]: x["employees"] for x in t["formal_wages_band"] if x["date"] == d}
    pc = next(x for x in t["formal_wages_percentile"] if x["date"] == d)
    total = sum(by[b] for b in BAND_ORDER)
    band_knots, cum = [], 0.0
    for i, b in enumerate(BAND_ORDER[:-1]):
        cum += by[b]
        band_knots.append((2000.0 + 1000.0 * i, 100.0 * cum / total))
    pct_knots = [(float(pc[f"p{k}"]), float(k)) for k in range(10, 100, 10)]
    knots = sorted([(w, c, "percentile") for w, c in pct_knots] + [(w, c, "band") for w, c in band_knots])  # ties keep both; the page interpolates between neighbours
    tables["an_me_wage_knots"] = [{"wage": w, "cum_pct": r(c, 2), "kind": k} for w, c, k in knots]
    diffs = [(abs(_interp(band_knots, w) - c), w) for w, c in pct_knots if _interp(band_knots, w) is not None]
    worst = max(diffs)
    mono = all(b[1] >= a[1] for a, b in zip(knots, knots[1:]))
    S = "formal_wages_band,formal_wages_percentile"
    I("me.wage.employees", "personal", total, "employees", ym(d), S)
    I("me.wage.median", "personal", pc["p50"], "RM", ym(d), S)
    I("me.wage.knot_error", "personal", worst[0], "pp", ym(d), S, note="Largest gap between the share below a decile wage and the share found from the RM1,000 bands alone; used as the uncertainty of the estimated position.")
    ok = mono and worst[0] <= KNOT_TOL_PP
    add("A28", "analysis", "info" if ok else "warning", "pass" if ok else "warn", "Pay position lookup is consistent",
        (f"Band counts and decile wages agree: the largest gap is {worst[0]:.1f} points (at RM{worst[1]:.0f}); the cumulative share never decreases." if ok
         else f"Band counts and decile wages differ by up to {worst[0]:.1f} points (at RM{worst[1]:.0f}) or the cumulative share decreases; the position estimate on the personal page is less reliable."))

    st = [x for x in t["formal_wages_state"] if x["date"] == d]
    tables["an_me_state_wage"] = [{"state": x["state"], "employees": x["employees"], "median": x["wages_median"], "date": d} for x in sorted(st, key=lambda x: x["state"])]

    hy = max(x["date"] for x in t["hies_state_percentile"])
    hh = []
    for x in t["hies_state_percentile"]:
        if x["date"] == hy and x["variable"] == "median" and x["income"] is not None:
            hh.append({"state": x["state"], "percentile": int(x["percentile"]), "income": x["income"]})
    for x in t["hies_malaysia_percentile"]:
        if x["date"] == hy and x["variable"] == "median" and x["income"] is not None:
            hh.append({"state": "Malaysia", "percentile": int(x["percentile"]), "income": x["income"]})
    hh.sort(key=lambda x: (x["state"], x["percentile"]))
    tables["an_me_hh_percentile"] = hh
    bad = []
    for s in sorted({x["state"] for x in hh}):
        v = [x["income"] for x in hh if x["state"] == s]
        if len(v) < 99 or any(b < a for a, b in zip(v, v[1:])):
            bad.append(s)
    I("me.hh.year", "personal", int(hy[:4]), "year", hy[:4], "hies_state_percentile,hies_malaysia_percentile")
    I("me.hh.median", "personal", next(x["income"] for x in hh if x["state"] == "Malaysia" and x["percentile"] == 50), "RM", hy[:4], "hies_malaysia_percentile")
    add("A29", "analysis", "info" if not bad else "warning", "pass" if not bad else "warn", "Household income percentile lookup is complete and ordered",
        "Every state and Malaysia has about a hundred percentile points and income never falls from one percentile to the next." if not bad
        else "Missing or decreasing percentile incomes for: " + ", ".join(bad) + ". The household position on the personal page is hidden or less reliable for these.")

    # --- looking for work: how long people have searched (average of the latest 12 months, a single month of a small sample can swing)
    du = sorted(t["lfs_month_duration"], key=lambda x: x["date"])[-12:]
    cols = (("3mo", "unemployed_active_3mo"), ("6mo", "unemployed_active_6mo"), ("12mo", "unemployed_active_12mo"), ("long", "unemployed_active_long"))
    act = sum(x["unemployed_active"] for x in du)
    tables["an_me_duration"] = [{"bucket": b, "order": i, "share_pct": r(100.0 * sum(x[c] for x in du) / act, 2)} for i, (b, c) in enumerate(cols)]
    gap = max(abs(sum(x[c] for _, c in cols) / x["unemployed_active"] - 1) for x in du)
    Sd = "lfs_month_duration"
    last = du[-1]
    I("me.seek.months", "personal", len(du), "months", f"{ym(du[0]['date'])}..{ym(last['date'])}", Sd)
    I("me.seek.active_persons", "personal", last["unemployed_active"], "k", ym(last["date"]), Sd)
    I("me.seek.inactive_share", "personal", 100.0 * last["unemployed_inactive"] / last["unemployed"], "%", ym(last["date"]), Sd,
      note="Unemployed who are not actively looking: DOSM lists waiting for application results, illness and believing no work was available among the reasons.")
    add("A30", "analysis", "info" if gap <= 0.01 else "warning", "pass" if gap <= 0.01 else "warn", "Job-search duration groups add up to the active unemployed",
        (f"In each of the latest {len(du)} months the four duration groups equal the active unemployed within {gap * 100:.1f}%." if gap <= 0.01
         else f"The four duration groups differ from the active unemployed by up to {gap * 100:.1f}% in one of the latest {len(du)} months; the shares on the personal page are less reliable."))

    # --- unemployment where you live: latest quarter by state, with the national rate beside it
    qd = max(x["date"] for x in t["lfs_qtr_state"])
    st = [{"state": x["state"], "u_rate": x["u_rate"], "lf_k": x["lf"], "date": qd} for x in sorted(t["lfs_qtr_state"], key=lambda x: x["state"]) if x["date"] == qd]
    nat = next(x for x in t["lfs_qtr"] if x["date"] == qd)
    st.append({"state": "Malaysia", "u_rate": nat["u_rate"], "lf_k": nat["lf"], "date": qd})
    tables["an_me_state_unemp"] = st
    I("me.unemp.national", "personal", nat["u_rate"], "%", ym(qd), "lfs_qtr,lfs_qtr_state")
    cw = [x for x in t["wages_certificate"] if x["certificate"] == "overall" and x["sex"] == "both"]
    cl = max(cw, key=lambda x: x["date"])
    I("me.survey.median", "personal", cl["wages_median"], "RM", cl["date"][:4], "wages_certificate", note="Median monthly pay of all employees in DOSM's Salaries and Wages Survey.")

    # --- self-employed: employment status of the employed (national only; no pay, state or age split exists in these tables)
    sh = sorted((x for x in t["lfs_month_status"] if x["variable"] == "share"), key=lambda x: x["date"])
    pe = {x["date"]: x for x in t["lfs_month_status"] if x["variable"] == "persons"}
    grp = (("employer", "employed_employer"), ("employee", "employed_employee"), ("own_account", "employed_own_account"), ("unpaid_family", "employed_unpaid_family"))
    last12, Ss = sh[-12:], "lfs_month_status"
    tables["an_me_status"] = [{"group": g, "order": i, "share_pct": r(sum(x[c] for x in last12) / len(last12), 2), "persons_k": pe[last12[-1]["date"]][c]} for i, (g, c) in enumerate(grp)]
    years = sorted({x["date"][:4] for x in sh})
    byyear = []
    for yv in years:
        ms = [x for x in sh if x["date"][:4] == yv]
        if len(ms) == 12:
            byyear.append({"year": yv, **{g: r(sum(x[c] for x in ms) / 12, 2) for g, c in grp}})
    tables["an_me_status_year"] = byyear
    I("me.status.months", "personal", len(last12), "months", f"{ym(last12[0]['date'])}..{ym(last12[-1]['date'])}", Ss)
    I("me.status.employed_persons", "personal", pe[last12[-1]["date"]]["employed"], "k", ym(last12[-1]["date"]), Ss)
    sgap = max(max(abs(sum(x[c] for _, c in grp) - 100.0) for x in last12), max(abs(sum(pe[x["date"]][c] for _, c in grp) / pe[x["date"]]["employed"] * 100.0 - 100.0) for x in last12))
    add("A31", "analysis", "info" if sgap <= 0.2 else "warning", "pass" if sgap <= 0.2 else "warn", "Employment status groups add up to all employed",
        (f"In each of the latest {len(last12)} months the four status shares, and the four counts, add up to the total employed within {sgap:.2f} points." if sgap <= 0.2
         else f"The four employment status groups differ from the total by up to {sgap:.2f} points in one of the latest {len(last12)} months; the shares on the personal page are less reliable."))


# ----------------------------------------------------------------------------- 8. sectors, shift-share, productivity
def sectors_and_productivity(t, tables, I, add):
    es = [x for x in t["employment_sector"] if x["sex"] == "both"]
    piv = {}
    for x in es:
        piv.setdefault(x["date"], {})[x["sector"]] = x["proportion"]
    rows = [{"date": d, "agriculture": v["agriculture"], "industry": v["industry"], "services": v["services"]} for d, v in sorted(piv.items())]
    tables["an_sector_share"] = rows
    a, b = rows[0], rows[-1]
    for k in ("agriculture", "industry", "services"):
        I(f"sector.{k}.latest", "sectors", b[k], "%", b["date"][:4], "employment_sector")
        I(f"sector.{k}.change", "sectors", b[k] - a[k], "pp", f"{a['date'][:4]}..{b['date'][:4]}", "employment_sector")
    fem = [x for x in t["employment_sector"] if x["sex"] == "female" and x["date"] == b["date"]]
    mal = [x for x in t["employment_sector"] if x["sex"] == "male" and x["date"] == b["date"]]
    I("sector.female.services_share", "sectors", next(x["proportion"] for x in fem if x["sector"] == "services"), "%", b["date"][:4], "employment_sector")
    I("sector.male.services_share", "sectors", next(x["proportion"] for x in mal if x["sector"] == "services"), "%", b["date"][:4], "employment_sector")

    pa = [x for x in t["productivity_annual"] if x["series"] == "abs"]
    names = {x["code"]: x["desc_en"] for x in t["productivity_lookup"]}
    d0 = BASE_YEAR
    d1 = max(x["date"] for x in pa)
    n_years = yr(d1) - yr(d0)
    cell = {(x["sector"], x["date"]): x for x in pa}
    main = ["p1", "p2", "p3", "p4", "p5"]
    emp0 = sum(cell[(c, d0)]["employment"] for c in main)
    emp1 = sum(cell[(c, d1)]["employment"] for c in main)
    P0 = sum(cell[(c, d0)]["gdp"] for c in main) / emp0 * 1000
    P1 = sum(cell[(c, d1)]["gdp"] for c in main) / emp1 * 1000
    within = between = 0.0
    ss = []
    for c in main:
        a0, a1 = cell[(c, d0)], cell[(c, d1)]
        s0, s1 = a0["employment"] / emp0, a1["employment"] / emp1
        p0_, p1_ = a0["gdp"] / a0["employment"] * 1000, a1["gdp"] / a1["employment"] * 1000
        w = (s0 + s1) / 2 * (p1_ - p0_)
        # Between-sector effect measured against the economy-wide average level, so a sector with above-average output that gains
        # job share counts as positive and one with below-average output that gains share counts as negative. The sum is unchanged
        # because the job-share changes add to zero.
        bt = ((p0_ + p1_) / 2 - (P0 + P1) / 2) * (s1 - s0)
        within += w
        between += bt
        ss.append({"code": c, "sector": names[c], "employment_k_start": a0["employment"], "employment_k_end": a1["employment"],
                   "employment_share_start": r(100 * s0, 2), "employment_share_end": r(100 * s1, 2),
                   "output_per_worker_start": r(p0_, 0), "output_per_worker_end": r(p1_, 0),
                   "output_per_worker_cagr_pct": r(cagr(p0_, p1_, n_years), 2),
                   "within_contrib_rm": r(w, 0), "between_contrib_rm": r(bt, 0)})
    tables["an_productivity_shiftshare"] = ss
    # Output per worker by main sector, each indexed to the base year = 100 (same years as the shift-share).
    key = {"p1": "agriculture", "p2": "mining", "p3": "manufacturing", "p4": "construction", "p5": "services", "p0": "overall"}
    path = []
    for d in sorted({x["date"] for x in pa}):
        row = {"date": d}
        for c, k in key.items():
            cur, base = cell.get((c, d)), cell[(c, d0)]
            row[k] = r(100 * (cur["gdp"] / cur["employment"]) / (base["gdp"] / base["employment"]), 2) if cur and cur["employment"] else None
        path.append(row)
    tables["an_sector_productivity_path"] = path
    resid = (P1 - P0) - (within + between)
    p0row = cell[("p0", d1)]
    gap = abs(P1 - p0row["output_employment"]) / p0row["output_employment"] * 100
    add("A01", "analysis", "error" if abs(resid) > 1 else "info", "fail" if abs(resid) > 1 else "pass",
        "Productivity shift-share adds up exactly (within + between = total change)",
        f"Residual {resid:.4f} RM per worker over {yr(d0)}-{yr(d1)}.")
    gp = {x["sector"]: x["value"] for x in t["gdp_annual_real_supply"] if x["series"] == "abs" and x["date"] == d1}
    p6share = 100 * gp["p6"] / gp["p0"]
    explained = abs(gap - p6share) < 0.15
    add("A02", "analysis", "info" if explained else "warning", "pass" if explained else "warn",
        "Sum of 5 main sectors reproduces published overall output per worker, apart from import duties",
        f"Computed {P1:,.0f} vs published {p0row['output_employment']:,.0f} RM ({gap:.2f}% apart). Import duties (GDP production table sector p6) are "
        f"{p6share:.2f}% of GDP and belong to no sector, which {'explains' if explained else 'does NOT fully explain'} the gap.")
    period = f"{yr(d0)}..{yr(d1)}"
    S = "productivity_annual"
    I("prod.output_per_worker.end", "productivity", p0row["output_employment"], "RM", d1[:4], S)
    I("prod.output_per_worker.cagr", "productivity", cagr(cell[("p0", d0)]["output_employment"], p0row["output_employment"], n_years), "%/yr", period, S)
    pre = "2019-01-01"  # the last year before the pandemic
    for k, a, b in (("before_2020", d0, pre), ("since_2019", pre, d1)):
        I(f"prod.output_per_worker.cagr_{k}", "productivity", cagr(cell[("p0", a)]["output_employment"], cell[("p0", b)]["output_employment"], yr(b) - yr(a)), "%/yr", f"{yr(a)}..{yr(b)}", S)
    tables["an_output_hour_path"] = [{"date": d, "output_per_worker_index": r(100 * cell[("p0", d)]["output_employment"] / cell[("p0", d0)]["output_employment"], 1),
                                      "output_per_hour_index": r(100 * (cell[("p0", d)]["gdp"] / cell[("p0", d)]["hours"]) / (cell[("p0", d0)]["gdp"] / cell[("p0", d0)]["hours"]), 1),
                                      "hours_per_worker_index": r(100 * (cell[("p0", d)]["hours"] / cell[("p0", d)]["employment"]) / (cell[("p0", d0)]["hours"] / cell[("p0", d0)]["employment"]), 1)}
                                     for d in sorted({x["date"] for x in pa})]
    I("prod.output_per_hour.cagr", "productivity", cagr(cell[("p0", d0)]["output_hour"], p0row["output_hour"], n_years), "%/yr", period, S)
    I("prod.hours_per_worker.change_pct", "productivity",
      pct(cell[("p0", d0)]["hours"] / cell[("p0", d0)]["employment"], p0row["hours"] / p0row["employment"]), "%", period, S,
      note="Total hours divided by employment; hours unit as published.")
    I("prod.shiftshare.within_pct", "productivity", 100 * within / (within + between), "%", period, S,
      note="Share of the gain in output per worker that came from productivity gains inside sectors (rest = workers moving between sectors).")
    I("prod.shiftshare.between_pct", "productivity", 100 * between / (within + between), "%", period, S)
    top = max(ss, key=lambda x: x["output_per_worker_end"])
    I("prod.sector.highest_level", "productivity", top["output_per_worker_end"], "RM", d1[:4], S, label=top["sector"])
    low = min(ss, key=lambda x: x["output_per_worker_end"])
    I("prod.sector.lowest_level", "productivity", low["output_per_worker_end"], "RM", d1[:4], S, label=low["sector"])
    fast = max(ss, key=lambda x: x["output_per_worker_cagr_pct"])
    I("prod.sector.fastest_cagr", "productivity", fast["output_per_worker_cagr_pct"], "%/yr", period, S, label=fast["sector"])
    big = max(ss, key=lambda x: x["employment_share_end"])
    I("prod.sector.largest_employment_share", "productivity", big["employment_share_end"], "%", d1[:4], S, label=big["sector"])

    sub = []
    for c in sorted(names):
        if (c.startswith("p3.") or c.startswith("p5.")) and (c, d1) in cell and (c, d0) in cell:
            a0, a1 = cell[(c, d0)], cell[(c, d1)]
            sub.append({"code": c, "subsector": names[c], "employment_k": a1["employment"],
                        "output_per_worker": a1["output_employment"],
                        "output_per_worker_cagr_pct": r(cagr(a0["output_employment"], a1["output_employment"], n_years), 2)})
    tables["an_subsector_productivity"] = sub
    hi = max(sub, key=lambda x: x["output_per_worker"])
    I("prod.subsector.highest_level", "productivity", hi["output_per_worker"], "RM", d1[:4], S, label=hi["subsector"])
    big = max(sub, key=lambda x: x["employment_k"])
    I("prod.subsector.largest_employment", "productivity", big["employment_k"], "k", d1[:4], S, label=big["subsector"])

    p14 = [x for x in t["productivity_annual_p14"] if x["series"] == "abs" and x["output_employment"] is not None]
    pd1 = max(x["date"] for x in p14)
    pri = []
    for c in sorted({x["subsector"] for x in p14}):
        cur = next((x for x in p14 if x["subsector"] == c and x["date"] == pd1), None)
        old = next((x for x in p14 if x["subsector"] == c and x["date"] == d0), None)
        if cur:
            pri.append({"code": c, "sector": names.get(c, c), "date": pd1, "output_per_worker": cur["output_employment"],
                        "output_per_worker_cagr_pct": r(cagr(old["output_employment"], cur["output_employment"], yr(pd1) - yr(d0)), 2) if old else None})
    tables["an_priority_sectors"] = pri

    q = [x for x in t["productivity_qtr"] if x["sector"] == "p0" and x["series"] == "growth_yoy"]
    ql = q[-1]
    I("prod.qtr.output_per_worker_yoy", "productivity", ql["output_employment"], "%", ym(ql["date"]), "productivity_qtr")
    I("prod.qtr.output_per_hour_yoy", "productivity", ql["output_hour"], "%", ym(ql["date"]), "productivity_qtr")
    I("prod.qtr.gdp_yoy", "productivity", ql["gdp"], "%", ym(ql["date"]), "productivity_qtr")
    I("prod.qtr.employment_yoy", "productivity", ql["employment"], "%", ym(ql["date"]), "productivity_qtr")
    qn = {"p1": "agriculture", "p2": "mining", "p3": "manufacturing", "p4": "construction", "p5": "services"}
    qrows = []
    for c, k in qn.items():
        z = [x for x in t["productivity_qtr"] if x["sector"] == c and x["series"] == "growth_yoy" and x["date"] == ql["date"]]
        if z:
            qrows.append({"code": c, "sector": names[c], "date": ql["date"], "gdp_yoy_pct": z[0]["gdp"], "employment_yoy_pct": z[0]["employment"],
                          "output_per_worker_yoy_pct": z[0]["output_employment"], "output_per_hour_yoy_pct": z[0]["output_hour"]})
    tables["an_sector_productivity_qtr"] = qrows


# ----------------------------------------------------------------------------- 9. survey wages
def wages(t, tables, I, add):
    ws = {x["date"]: x for x in t["wages_state"] if x["state"] == "Malaysia" and x["sex"] == "both"}
    rl = {x["date"]: x for x in t["wages_real_state_citizen"] if x["state"] == "Malaysia"}
    dates = sorted(ws)
    rows = []
    for d in dates:
        w = ws[d]
        row = {"date": d, "median_nominal": w["wages_median"], "mean_nominal": w["wages_mean"],
               "mean_over_median": r(w["wages_mean"] / w["wages_median"], 3),
               "median_real": rl[d]["wages_median_real"] if d in rl else None,
               "mean_real": rl[d]["wages_mean_real"] if d in rl else None}
        rows.append(row)
    tables["an_wage_trend"] = rows
    a, b = rows[0], rows[-1]
    n = yr(b["date"]) - yr(a["date"])
    S, pr = "wages_state,wages_real_state_citizen", f"{yr(a['date'])}..{yr(b['date'])}"
    I("wage.median.latest", "wages", b["median_nominal"], "RM", b["date"][:4], S)
    I("wage.mean.latest", "wages", b["mean_nominal"], "RM", b["date"][:4], S)
    I("wage.median.cagr_nominal", "wages", cagr(a["median_nominal"], b["median_nominal"], n), "%/yr", pr, S)
    I("wage.median.cagr_real", "wages", cagr(a["median_real"], b["median_real"], n), "%/yr", pr, S,
      note="Real series for Malaysian citizens as DOSM publishes it; the same as deflating with the CPI (check A04).")
    I("wage.mean_over_median.latest", "wages", b["mean_over_median"], "x", b["date"][:4], S, note="Higher means more right-skewed pay (a few high earners lift the mean).")
    I("wage.mean_over_median.first", "wages", a["mean_over_median"], "x", a["date"][:4], S)
    # growth by year for the pandemic dip
    yoy = [(rows[i]["date"], pct(rows[i - 1]["median_nominal"], rows[i]["median_nominal"])) for i in range(1, len(rows))]
    lo = min(yoy, key=lambda x: x[1])
    I("wage.median.weakest_yoy", "wages", lo[1], "%", lo[0][:4], "wages_state", note="Weakest year-on-year change in the nominal median.")

    edu = {}
    for x in t["wages_education"]:
        if x["sex"] == "both" and x["education"] != "overall":
            edu.setdefault(x["date"], {})[x["education"]] = x
    prem = []
    for d in sorted(edu):
        e = edu[d]
        prem.append({"date": d, "none": e["none"]["wages_median"], "primary": e["primary"]["wages_median"],
                     "secondary": e["secondary"]["wages_median"], "tertiary": e["tertiary"]["wages_median"],
                     "tertiary_over_secondary": r(e["tertiary"]["wages_median"] / e["secondary"]["wages_median"], 3),
                     "tertiary_over_none": r(e["tertiary"]["wages_median"] / e["none"]["wages_median"], 3)})
    tables["an_education_premium"] = prem
    a, b = prem[0], prem[-1]
    I("wage.premium.tertiary_secondary.latest", "wages", b["tertiary_over_secondary"], "x", b["date"][:4], "wages_education")
    I("wage.premium.tertiary_secondary.first", "wages", a["tertiary_over_secondary"], "x", a["date"][:4], "wages_education")
    I("wage.premium.tertiary_none.latest", "wages", b["tertiary_over_none"], "x", b["date"][:4], "wages_education")
    I("wage.tertiary.median_latest", "wages", b["tertiary"], "RM", b["date"][:4], "wages_education")
    I("wage.secondary.median_latest", "wages", b["secondary"], "RM", b["date"][:4], "wages_education")

    dims = (("age", "wages_age", "age"), ("education", "wages_education", "education"), ("certificate", "wages_certificate", "certificate"),
            ("ethnicity", "wages_ethnicity", "ethnicity"), ("industry", "wages_industry", "section"),
            ("occupation", "wages_occupation", "occupation"), ("sector", "wages_sector", "sector"),
            ("skill", "wages_skill", "skill"), ("strata", "wages_strata", "strata"))
    out = []
    for dim, name, col in dims:
        d1 = max(x["date"] for x in t[name])
        d0 = min(x["date"] for x in t[name])
        cur = {x[col]: x for x in t[name] if x["date"] == d1 and x["sex"] == "both"}
        old = {x[col]: x for x in t[name] if x["date"] == d0 and x["sex"] == "both"}
        for cat in sorted(cur):
            if cat == "overall":
                continue
            c = cur[cat]
            o = old.get(cat)
            out.append({"dimension": dim, "category": MSIC.get(cat, cat) if dim == "industry" else cat, "date": d1,
                        "recipients_k": c["recipients"], "median": c["wages_median"], "mean": c["wages_mean"],
                        "median_cagr_pct": r(cagr(o["wages_median"], c["wages_median"], yr(d1) - yr(d0)), 2) if o and o["wages_median"] else None})
    tables["an_wage_dimensions_latest"] = out
    for dim in ("industry", "occupation"):
        sel = [x for x in out if x["dimension"] == dim]
        hi, lo = max(sel, key=lambda x: x["median"]), min(sel, key=lambda x: x["median"])
        I(f"wage.{dim}.highest", "wages", hi["median"], "RM", hi["date"][:4], f"wages_{dim}", label=hi["category"])
        I(f"wage.{dim}.lowest", "wages", lo["median"], "RM", lo["date"][:4], f"wages_{dim}", label=lo["category"])
    sk = {x["category"]: x for x in out if x["dimension"] == "skill"}
    I("wage.skill.skilled_over_low", "wages", sk["skilled"]["median"] / sk["low_skilled"]["median"], "x", sk["skilled"]["date"][:4], "wages_skill")
    st = {x["category"]: x for x in out if x["dimension"] == "strata"}
    I("wage.strata.urban_over_rural", "wages", st["urban"]["median"] / st["rural"]["median"], "x", st["urban"]["date"][:4], "wages_strata")
    nc = [x for x in t["wages_noncitizen"] if x["sex"] == "both" and x["strata"] == "overall"]
    ncl = nc[-1]
    I("wage.noncitizen.median_latest", "wages", ncl["wages_median"], "RM", ncl["date"][:4], "wages_noncitizen")
    I("wage.noncitizen.over_overall", "wages", ncl["wages_median"] / ws[ncl["date"]]["wages_median"], "x", ncl["date"][:4], "wages_noncitizen,wages_state",
      note="Non-citizen median divided by the median of Malaysian citizens.")


# ----------------------------------------------------------------------------- 9b. real wages from CPI
def real_wages(t, tables, I, add):
    cpi = {x["date"][:4]: x["index"] for x in t["cpi_2d_annual"] if x["division"] == "overall"}
    ws = {x["date"]: x for x in t["wages_state"] if x["state"] == "Malaysia" and x["sex"] == "both"}
    rl = {x["date"]: x for x in t["wages_real_state_citizen"] if x["state"] == "Malaysia"}
    rows = []
    for d in sorted(ws):
        y = d[:4]
        if y not in cpi or d not in rl:
            continue
        defl = cpi[y] / cpi["2010"]  # CPI base year 2010 = 100
        w = ws[d]
        rows.append({"date": d, "cpi_index": cpi[y], "nominal_median": w["wages_median"], "nominal_mean": w["wages_mean"],
                     "real_median_cpi_2010rm": r(w["wages_median"] / defl, 1), "real_mean_cpi_2010rm": r(w["wages_mean"] / defl, 1),
                     "real_median_dosm": rl[d]["wages_median_real"], "real_mean_dosm": rl[d]["wages_mean_real"],
                     "cpi_deflator": r(defl, 4)})
    tables["an_real_wage_compare"] = rows
    a, b = rows[0], rows[-1]
    s15 = next(x for x in rows if x["date"] == BASE_YEAR)
    n, n15 = yr(b["date"]) - yr(a["date"]), yr(b["date"]) - yr(BASE_YEAR)
    S = "wages_state,wages_real_state_citizen,cpi_2d_annual"
    per, per15 = f"{yr(a['date'])}..{yr(b['date'])}", f"{yr(BASE_YEAR)}..{yr(b['date'])}"
    I("cpi.cagr", "real_wages", cagr(a["cpi_index"], b["cpi_index"], n), "%/yr", per, "cpi_2d_annual")
    I("cpi.cagr_2015", "real_wages", cagr(s15["cpi_index"], b["cpi_index"], n15), "%/yr", per15, "cpi_2d_annual")
    I("wage.real_median.cagr_cpi", "real_wages", cagr(a["real_median_cpi_2010rm"], b["real_median_cpi_2010rm"], n), "%/yr", per, S,
      note="Nominal median wage deflated with the overall CPI (2010 = 100). Our own calculation.")
    I("wage.real_median.cagr_cpi_2015", "real_wages", cagr(s15["real_median_cpi_2010rm"], b["real_median_cpi_2010rm"], n15), "%/yr", per15, S)
    I("wage.real_mean.cagr_cpi", "real_wages", cagr(a["real_mean_cpi_2010rm"], b["real_mean_cpi_2010rm"], n), "%/yr", per, S)
    I("wage.real_median.latest_cpi", "real_wages", b["real_median_cpi_2010rm"], "RM (2010 prices)", b["date"][:4], S)
    I("wage.real_median.cagr_dosm_2015", "real_wages", cagr(s15["real_median_dosm"], b["real_median_dosm"], n15), "%/yr", per15, S,
      note="Published DOSM real series for Malaysian citizens; agrees with our own CPI deflation (check A04).")
    # DOSM publishes two real series: citizens (matches wages_state) and all employees (matches the ethnicity table's overall row).
    # Each must be compared with the nominal series of the SAME people.
    every = {x["date"]: x for x in t["wages_ethnicity"] if x["sex"] == "both" and x["ethnicity"] == "overall"}
    rall = {x["date"]: x for x in t["wages_real_state"] if x["state"] == "Malaysia"}
    far = []
    for who, nominal, real in (("citizens", ws, rl), ("all employees", every, rall)):
        for d in sorted(real):
            for m in ("median", "mean"):
                if d in nominal and d[:4] in cpi and real[d][f"wages_{m}_real"]:
                    own = nominal[d][f"wages_{m}"] / (cpi[d[:4]] / cpi["2010"])
                    far.append((abs(100 * (own / real[d][f"wages_{m}_real"] - 1)), who, d[:4], m))
    top = max(far)
    bad = top[0] > 0.25
    add("A04", "analysis", "warning" if bad else "info", "warn" if bad else "pass",
        "DOSM's real wages equal nominal wages divided by the CPI",
        f"{len(far)} comparisons, for citizens and for all employees: largest gap {top[0]:.2f}% ({top[1]}, {top[3]}, {top[2]}), "
        + ("more than rounding explains." if bad else "within rounding. Each real series is compared with the nominal pay of the same people."))

    # Monthly formal wages deflated by monthly CPI (year-on-year)
    cm = {x["date"]: x["index"] for x in t["cpi_2d"] if x["division"] == "overall"}
    fd = {x["date"]: x for x in t["formal_wages_percentile"]}
    out = []
    for d in sorted(fd):
        d12 = add_months(d, -12)
        if d12 in fd and d in cm and d12 in cm:
            infl = 100 * (cm[d] / cm[d12] - 1)
            row = {"date": d, "cpi_yoy_pct": r(infl, 2)}
            for k in ("p10", "p50", "p90"):
                g = 100 * (fd[d][k] / fd[d12][k] - 1)
                row[f"{k}_nominal_yoy_pct"] = r(g, 2)
                row[f"{k}_real_yoy_pct"] = r(100 * ((1 + g / 100) / (1 + infl / 100) - 1), 2)
            out.append(row)
    tables["an_formal_real_yoy"] = out
    l = out[-1]
    S2, p = "formal_wages_percentile,cpi_2d", ym(l["date"])
    I("formal.cpi_yoy.latest", "real_wages", l["cpi_yoy_pct"], "%", p, S2)
    for k in ("p10", "p50", "p90"):
        I(f"formal.real_{k}_yoy.latest", "real_wages", l[f"{k}_real_yoy_pct"], "%", p, S2,
          note="Nominal year-on-year change deflated by overall CPI year-on-year.")
    last12 = out[-12:]
    I("formal.real_median_negative_months", "real_wages", sum(1 for x in last12 if x["p50_real_yoy_pct"] < 0), "of 12 months",
      f"{ym(last12[0]['date'])}..{p}", S2, note="Months in the latest 12 where the formal median fell in real terms year-on-year.")
    cl = max(x["date"] for x in t["cpi_2d"] if x["division"] == "overall")
    I("cpi.index.latest", "real_wages", cm[cl], "index (2010=100)", ym(cl), "cpi_2d")
    I("cpi.yoy.latest_month", "real_wages", 100 * (cm[cl] / cm[add_months(cl, -12)] - 1), "%", ym(cl), "cpi_2d")

    # ---- by state. Each state CPI is rebased to its own 2010 = 100, so levels are NOT comparable
    # between states; only growth within a state (and growth compared across states) is meaningful.
    sc, sm = {}, {}
    for x in t["cpi_2d_state"]:
        if x["division"] == "overall":
            sc.setdefault((x["state"], x["date"][:4]), []).append(x["index"])
            sm[(x["state"], x["date"])] = x["index"]
    cpa = {k: mean(v) for k, v in sc.items() if len(v) == 12}
    wst = {(x["state"], x["date"]): x for x in t["wages_state"] if x["sex"] == "both" and x["state"] != "Malaysia"}
    lost = sorted({k[0] for k in wst if (k[0], k[1][:4]) not in cpa})
    add("A07", "analysis", "error" if lost else "info", "fail" if lost else "pass",
        "Every state wage observation has a matching state CPI year",
        f"States without CPI: {lost}" if lost else f"{len(wst)} state-year wage observations matched.")
    rs = []
    for (st, d), w in sorted(wst.items()):
        c = cpa.get((st, d[:4]))
        if c:
            rs.append({"state": st, "date": d, "nominal_median": w["wages_median"], "nominal_mean": w["wages_mean"],
                       "cpi_state_avg": r(c, 2), "real_median_2010rm": r(w["wages_median"] / (c / 100), 1),
                       "real_mean_2010rm": r(w["wages_mean"] / (c / 100), 1)})
    tables["an_real_wage_state"] = rs
    d1 = max(x["date"] for x in rs)
    grow = []
    for st in sorted({x["state"] for x in rs}):
        z = {x["date"]: x for x in rs if x["state"] == st}
        a15, e = z[BASE_YEAR], z[d1]
        # Robustness: survey medians are rounded and jumpy, so also use 3-year averages at both ends
        # (2014-2016 vs 2023-2025, centred on 2015 and 2024).
        lo3 = mean(z[f"{y}-01-01"]["real_median_2010rm"] for y in (yr(BASE_YEAR) - 1, yr(BASE_YEAR), yr(BASE_YEAR) + 1))
        hi3 = mean(z[f"{y}-01-01"]["real_median_2010rm"] for y in (yr(d1) - 2, yr(d1) - 1, yr(d1)))
        grow.append({"state": st, "date": d1,
                     "real_median_cagr_robust_pct": r(cagr(lo3, hi3, n15 - 1), 2),
                     "nominal_median_cagr_pct": r(cagr(a15["nominal_median"], e["nominal_median"], n15), 2),
                     "cpi_cagr_pct": r(cagr(a15["cpi_state_avg"], e["cpi_state_avg"], n15), 2),
                     "real_median_cagr_pct": r(cagr(a15["real_median_2010rm"], e["real_median_2010rm"], n15), 2),
                     "real_median_total_change_pct": r(pct(a15["real_median_2010rm"], e["real_median_2010rm"]), 1)})
    # formal monthly wages vs state CPI (year-on-year)
    fl = max(x["date"] for x in t["formal_wages_state"])
    f0 = add_months(fl, -12)
    fcur = {x["state"]: x for x in t["formal_wages_state"] if x["date"] == fl}
    fold = {x["state"]: x for x in t["formal_wages_state"] if x["date"] == f0}
    for g in grow:
        st = g["state"]
        pi = 100 * (sm[(st, fl)] / sm[(st, f0)] - 1)
        nom = 100 * (fcur[st]["wages_median"] / fold[st]["wages_median"] - 1)
        g["formal_cpi_yoy_pct"] = r(pi, 2)
        g["formal_nominal_yoy_pct"] = r(nom, 2)
        g["formal_real_yoy_pct"] = r(100 * ((1 + nom / 100) / (1 + pi / 100) - 1), 2)
        g["formal_date"] = fl
    tables["an_state_real_growth"] = grow
    by_state = {g["state"]: g for g in grow}
    for row in tables.get("an_state_latest", []):
        g = by_state.get(row["state"])
        if g:
            for k in ("real_median_cagr_pct", "real_median_cagr_robust_pct", "cpi_cagr_pct", "formal_cpi_yoy_pct", "formal_real_yoy_pct"):
                row["state_" + k] = g[k]
    S3, per3 = "wages_state,cpi_2d_state", f"{yr(BASE_YEAR)}..{yr(d1)}"
    for key, col, unit, src in (("real_wage.cagr", "real_median_cagr_pct", "%/yr", S3), ("cpi.cagr", "cpi_cagr_pct", "%/yr", "cpi_2d_state")):
        hi, lo = max(grow, key=lambda g: g[col]), min(grow, key=lambda g: g[col])
        I(f"state.{key}.highest", "real_wages", hi[col], unit, per3, src, label=hi["state"])
        I(f"state.{key}.lowest", "real_wages", lo[col], unit, per3, src, label=lo["state"],
          note="State CPI indices are each 2010=100: compare growth rates, never index levels, across states.")
    hi, lo = max(grow, key=lambda g: g["real_median_cagr_robust_pct"]), min(grow, key=lambda g: g["real_median_cagr_robust_pct"])
    I("state.real_wage.cagr_robust.highest", "real_wages", hi["real_median_cagr_robust_pct"], "%/yr", f"{yr(BASE_YEAR)-1}-{yr(BASE_YEAR)+1} vs {yr(d1)-2}-{yr(d1)}", S3, label=hi["state"],
      note="3-year-average endpoints; less sensitive to one jumpy survey year.")
    I("state.real_wage.cagr_robust.lowest", "real_wages", lo["real_median_cagr_robust_pct"], "%/yr", f"{yr(BASE_YEAR)-1}-{yr(BASE_YEAR)+1} vs {yr(d1)-2}-{yr(d1)}", S3, label=lo["state"])
    cy = {x["date"][:4]: x["index"] for x in t["cpi_2d_annual"] if x["division"] == "overall"}
    my = {yr(x["date"]): x["wages_median"] / (cy[x["date"][:4]] / 100) for x in t["wages_state"] if x["state"] == "Malaysia" and x["sex"] == "both" and x["date"][:4] in cy}
    ends = [mean(my[y + k] for k in (-1, 0, 1)) for y in (yr(BASE_YEAR), yr(d1) - 1)]
    I("state.real_wage.cagr_robust.national", "real_wages", cagr(ends[0], ends[1], n15 - 1), "%/yr", f"{yr(BASE_YEAR)-1}-{yr(BASE_YEAR)+1} vs {yr(d1)-2}-{yr(d1)}", "wages_state,cpi_2d_annual", label="Malaysia",
      note="The national figure on the same 3-year-average basis as the states, with the national CPI.")
    rho = spearman([g["real_median_cagr_pct"] for g in grow], [g["real_median_cagr_robust_pct"] for g in grow])
    I("state.real_wage.rank_agreement", "real_wages", rho, "rho", per3, S3,
      note="Spearman agreement between single-year-endpoint and 3-year-average real wage growth across states; low values mean state rankings are fragile.")
    add("A08", "analysis", "info" if rho >= 0.8 else "warning", "pass" if rho >= 0.8 else "warn",
        "State real-wage growth ranking is stable to the choice of endpoints",
        f"Spearman {rho:.2f} between 2015->2025 endpoints and 3-year-average endpoints. "
        + ("" if rho >= 0.8 else "Rankings are fragile: quote ranges and the robust measure, not single-state rank claims."))
    hi = max(grow, key=lambda g: g["formal_real_yoy_pct"])
    lo = min(grow, key=lambda g: g["formal_real_yoy_pct"])
    fp = ym(fl)
    I("state.formal_real_yoy.highest", "real_wages", hi["formal_real_yoy_pct"], "%", fp, "formal_wages_state,cpi_2d_state", label=hi["state"])
    I("state.formal_real_yoy.lowest", "real_wages", lo["formal_real_yoy_pct"], "%", fp, "formal_wages_state,cpi_2d_state", label=lo["state"])
    I("state.formal_real_negative_count", "real_wages", sum(1 for g in grow if g["formal_real_yoy_pct"] < 0), "of 16 states", fp,
      "formal_wages_state,cpi_2d_state", note="States whose formal median wage fell in real terms year-on-year (single month, can be noisy).")
    hi_p = max(grow, key=lambda g: g["formal_cpi_yoy_pct"])
    lo_p = min(grow, key=lambda g: g["formal_cpi_yoy_pct"])
    I("state.cpi_yoy.highest", "real_wages", hi_p["formal_cpi_yoy_pct"], "%", fp, "cpi_2d_state", label=hi_p["state"])
    I("state.cpi_yoy.lowest", "real_wages", lo_p["formal_cpi_yoy_pct"], "%", fp, "cpi_2d_state", label=lo_p["state"])


# ----------------------------------------------------------------------------- 10. formal wages (monthly)
def formal_wages(t, tables, I, add):
    pc = t["formal_wages_percentile"]
    bands = {}
    for x in t["formal_wages_band"]:
        bands.setdefault(x["date"], {})[x["band"]] = x["employees"]
    groups = (("below_2000", ["below_2000"]), ("2000_3999", ["2000-2999", "3000-3999"]),
              ("4000_5999", ["4000-4999", "5000-5999"]), ("6000_9999", ["6000-6999", "7000-7999", "8000-8999", "9000-9999"]),
              ("10000_plus", ["10000-10999", "11000-11999", "12000-12999", "13000-13999", "14000-14999", "15000_above"]))
    rows = []
    for x in pc:
        b = bands[x["date"]]
        tot = sum(b.values())
        row = {"date": x["date"], "p10": x["p10"], "p50": x["p50"], "p90": x["p90"],
               "p90_over_p10": r(x["p90"] / x["p10"], 2), "p90_over_p50": r(x["p90"] / x["p50"], 2),
               "p50_over_p10": r(x["p50"] / x["p10"], 2), "employees": tot}
        for g, members in groups:
            row[f"share_{g}"] = r(100 * sum(b[m] for m in members) / tot, 2)
        rows.append(row)
    for i, row in enumerate(rows):
        row["p50_yoy_pct"] = r(pct(rows[i - 12]["p50"], row["p50"]), 2) if i >= 12 else None
        row["p10_yoy_pct"] = r(pct(rows[i - 12]["p10"], row["p10"]), 2) if i >= 12 else None
        row["p90_yoy_pct"] = r(pct(rows[i - 12]["p90"], row["p90"]), 2) if i >= 12 else None
        row["employees_yoy_pct"] = r(pct(rows[i - 12]["employees"], row["employees"]), 2) if i >= 12 else None
    tables["an_formal_distribution"] = rows
    b, a = rows[-1], rows[0]
    p, S = ym(b["date"]), "formal_wages_percentile,formal_wages_band"
    I("formal.median.latest", "formal_wages", b["p50"], "RM", p, S)
    I("formal.p10.latest", "formal_wages", b["p10"], "RM", p, S)
    I("formal.p90.latest", "formal_wages", b["p90"], "RM", p, S)
    I("formal.p90_over_p10.latest", "formal_wages", b["p90_over_p10"], "x", p, S)
    I("formal.p90_over_p10.first", "formal_wages", a["p90_over_p10"], "x", ym(a["date"]), S)
    I("formal.median.yoy_pct", "formal_wages", b["p50_yoy_pct"], "%", p, S)
    I("formal.p10.yoy_pct", "formal_wages", b["p10_yoy_pct"], "%", p, S)
    I("formal.p90.yoy_pct", "formal_wages", b["p90_yoy_pct"], "%", p, S)
    I("formal.employees.latest", "formal_wages", b["employees"], "persons", p, S)
    I("formal.employees.yoy_pct", "formal_wages", b["employees_yoy_pct"], "%", p, S)
    I("formal.share_below_2000.latest", "formal_wages", b["share_below_2000"], "%", p, S)
    I("formal.share_below_2000.first", "formal_wages", a["share_below_2000"], "%", ym(a["date"]), S)
    I("formal.share_10000_plus.latest", "formal_wages", b["share_10000_plus"], "%", p, S)

    fl = max(x["date"] for x in t["formal_wages_msic"])
    fprev = add_months(fl, -12)
    cur = {(x["sector"], x["industry"]): x for x in t["formal_wages_msic"] if x["date"] == fl}
    old = {(x["sector"], x["industry"]): x for x in t["formal_wages_msic"] if x["date"] == fprev}
    ind = []
    for (sec, name), x in sorted(cur.items()):
        if name == "overall" or x["wages_median"] is None:
            continue
        o = old.get((sec, name))
        ind.append({"sector": sec, "industry": name, "date": fl, "employees": x["employees"], "median": x["wages_median"],
                    "median_yoy_pct": r(pct(o["wages_median"], x["wages_median"]), 2) if o and o["wages_median"] else None})
    tables["an_formal_industry"] = ind

    # What a ringgit of an earlier year buys now: latest monthly price index over that year's average, for all items, food, and food's three groups.
    def price_factors(rows, col, code):
        by_year = {}
        for x in rows:
            if x[col] == code and x["index"] is not None and x["date"][:4] >= "2000":
                by_year.setdefault(x["date"][:4], []).append((x["date"], x["index"]))
        end, last = max(max(v) for v in by_year.values())
        return end, {int(y): last * len(v) / sum(i for _, i in v) for y, v in by_year.items() if len(v) == 12}

    latest_date, all_items = price_factors(t["cpi_2d"], "division", "overall")
    food_date, food = price_factors(t["cpi_2d"], "division", "01")
    (away_date, away), *others = [price_factors(t["cpi_3d"], "group", g) for g in ("001", "011", "012")]
    tables["an_me_price_index"] = [{"year": y, "latest": latest_date, "factor": r(f, 4), "food_factor": r(food[y], 4), "away_factor": r(away[y], 4) if y in away else None}
                                   for y, f in sorted(all_items.items())]
    dates = {latest_date, food_date, away_date, *(d for d, _ in others)}
    odd = [str(y) for y in away if not min(away[y], *(o[y] for _, o in others)) - 0.002 <= food[y] <= max(away[y], *(o[y] for _, o in others)) + 0.002]
    fine = len(dates) == 1 and not odd
    add("A46", "analysis", "info" if fine else "error", "pass" if fine else "fail", "Food price factors on the personal page are consistent",
        f"All items, food and the three food groups end in the same month ({ym(latest_date)}), and the food factor lies between its groups in every year from {min(away)} to {max(away)}."
        if fine else f"End months: {', '.join(sorted(dates))}. Years where food lies outside its groups: {', '.join(odd) or 'none'}.")

    # Sector by age (the file has five broad sectors plus "unclassified", which carries head counts but no median).
    S3 = "formal_wages_msic_age"
    sl = max(x["date"] for x in t[S3])
    sprev = add_months(sl, -12)
    old3 = {(x["sector"], x["age"]): x for x in t[S3] if x["date"] == sprev}
    cells = [x for x in t[S3] if x["date"] == sl]
    grid = []
    for x in sorted(cells, key=lambda x: (x["sector"], x["age"])):
        if x["sector"] == "unclassified" or x["wages_median"] is None:
            continue
        o = old3.get((x["sector"], x["age"]))
        grid.append({"sector": x["sector"], "age": x["age"], "date": sl, "employees": x["employees"], "median": x["wages_median"],
                     "median_yoy_pct": r(pct(o["wages_median"], x["wages_median"]), 2) if o and o["wages_median"] else None})
    tables["an_formal_sector_age"] = grid
    start = [x for x in grid if x["age"] == "25-29"]
    for kind, fn in (("highest", max), ("lowest", min)):
        z = fn(start, key=lambda x: x["median"])
        I(f"formal.sector_age.start_{kind}", "formal_wages", z["median"], "RM", ym(sl), S3, label=z["sector"], note="Age 25-29.")
    total = next(x["employees"] for x in t["formal_wages"] if x["date"] == sl and x["sex"] == "both" and x["ethnicity"] == "overall" and x["age"] == "overall")
    summed = sum(x["employees"] for x in cells)
    loose = sum(x["employees"] for x in cells if x["sector"] == "unclassified")
    I("formal.sector_age.unclassified_share", "formal_wages", 100 * loose / total, "%", ym(sl), S3 + ",formal_wages")
    mine = sum(x["employees"] for x in cells if x["sector"] == "mining")
    I("formal.sector_age.mining_share", "formal_wages", 100 * mine / total, "%", ym(sl), S3 + ",formal_wages")
    off = abs(summed / total - 1) > 0.005
    add("A32", "analysis", "warning" if off else "info", "warn" if off else "pass", "Sector-by-age head counts add up to all formal employees",
        f"Latest month: the sector and age cells sum to {summed:,.0f} against {total:,.0f} formal employees ({100 * loose / total:.1f}% are in an unclassified sector with no median).")
    hi, lo = max(ind, key=lambda x: x["median"]), min(ind, key=lambda x: x["median"])
    I("formal.industry.highest", "formal_wages", hi["median"], "RM", ym(fl), "formal_wages_msic", label=hi["industry"])
    I("formal.industry.lowest", "formal_wages", lo["median"], "RM", ym(fl), "formal_wages_msic", label=lo["industry"])
    big = max(ind, key=lambda x: x["employees"])
    I("formal.industry.largest", "formal_wages", big["employees"], "persons", ym(fl), "formal_wages_msic", label=big["industry"])
    gr = max([x for x in ind if x["median_yoy_pct"] is not None], key=lambda x: x["median_yoy_pct"])
    I("formal.industry.fastest_yoy", "formal_wages", gr["median_yoy_pct"], "%", ym(fl), "formal_wages_msic", label=gr["industry"])

    fw = t["formal_wages"]
    dm = []
    for dim, cond in (("sex", lambda x: x["ethnicity"] == "overall" and x["age"] == "overall" and x["sex"] != "both"),
                      ("ethnicity", lambda x: x["sex"] == "both" and x["age"] == "overall" and x["ethnicity"] != "overall"),
                      ("age", lambda x: x["sex"] == "both" and x["ethnicity"] == "overall" and x["age"] != "overall")):
        d1 = max(x["date"] for x in fw)
        d0 = add_months(d1, -12)
        for x in fw:
            if x["date"] == d1 and cond(x):
                o = next((y for y in fw if y["date"] == d0 and cond(y) and y[dim] == x[dim]), None)
                dm.append({"dimension": dim, "category": x[dim], "date": d1, "employees": x["employees"], "median": x["wages_median"],
                           "median_yoy_pct": r(pct(o["wages_median"], x["wages_median"]), 2) if o else None})
    tables["an_formal_demographics"] = dm
    sx = {x["category"]: x for x in dm if x["dimension"] == "sex"}
    I("formal.gender_ratio.latest", "formal_wages", sx["female"]["median"] / sx["male"]["median"], "ratio", p, "formal_wages",
      note="Female median / male median among formal employees.")
    et = [x for x in dm if x["dimension"] == "ethnicity"]
    hi, lo = max(et, key=lambda x: x["median"]), min(et, key=lambda x: x["median"])
    I("formal.ethnicity.highest", "formal_wages", hi["median"], "RM", p, "formal_wages", label=hi["category"])
    I("formal.ethnicity.lowest", "formal_wages", lo["median"], "RM", p, "formal_wages", label=lo["category"])
    ag = [x for x in dm if x["dimension"] == "age"]
    hi = max(ag, key=lambda x: x["median"])
    I("formal.age.highest", "formal_wages", hi["median"], "RM", p, "formal_wages", label=hi["category"])

    # survey vs administrative wage levels (populations differ)
    sv = {x["date"][:4]: x for x in t["wages_state"] if x["state"] == "Malaysia" and x["sex"] == "both"}
    yearly = {}
    for x in fw:
        if x["sex"] == "both" and x["ethnicity"] == "overall" and x["age"] == "overall":
            yearly.setdefault(x["date"][:4], []).append(x)
    cmp_rows = []
    for y, xs in sorted(yearly.items()):
        if y in sv and len(xs) == 12:
            cmp_rows.append({"year": y, "survey_median": sv[y]["wages_median"], "formal_avg_of_monthly_medians": r(mean(z["wages_median"] for z in xs), 0),
                             "survey_recipients_k": sv[y]["recipients"], "formal_avg_employees_k": r(mean(z["employees"] for z in xs) / 1000, 1)})
    tables["an_wage_sources_compare"] = cmp_rows
    if cmp_rows:
        c = cmp_rows[-1]
        I("formal.vs_survey.median_ratio", "formal_wages", c["formal_avg_of_monthly_medians"] / c["survey_median"], "x", c["year"], "formal_wages,wages_state",
          note="Admin-based formal-sector median vs the labour-force-survey median. Different populations and methods; do not treat as a revision.")
        I("formal.vs_survey.coverage", "formal_wages", 100 * c["formal_avg_employees_k"] / c["survey_recipients_k"], "%", c["year"], "formal_wages,wages_state",
          note="Formal employees as a share of survey wage recipients.")
        a = cmp_rows[0]
        n = int(c["year"]) - int(a["year"])
        per = f"{a['year']}..{c['year']}"
        gs, gf = cagr(a["survey_median"], c["survey_median"], n), cagr(a["formal_avg_of_monthly_medians"], c["formal_avg_of_monthly_medians"], n)
        I("formal.vs_survey.growth_survey", "formal_wages", gs, "%/yr", per, "wages_state", note="Survey median, Malaysian citizens, nominal.")
        I("formal.vs_survey.growth_formal", "formal_wages", gf, "%/yr", per, "formal_wages", note="Average of the monthly formal medians, nominal.")

        # same year, same group: sex, age and state
        def yearly_formal(rows, key):
            out = {}
            for x in rows:
                if x["date"][:4] == c["year"] and x["wages_median"] and x["employees"]:
                    out.setdefault(x[key], []).append(x)
            return {k: (mean(z["wages_median"] for z in xs), mean(z["employees"] for z in xs) / 1000) for k, xs in out.items() if len(xs) == 12}

        flat = [x for x in fw if x["ethnicity"] == "overall"]
        yd = f"{c['year']}-01-01"
        dims = (("sex", yearly_formal([x for x in flat if x["age"] == "overall" and x["sex"] != "both"], "sex"),
                 {x["sex"]: x for x in t["wages_state"] if x["date"] == yd and x["state"] == "Malaysia" and x["sex"] != "both"}),
                ("age", yearly_formal([x for x in flat if x["sex"] == "both" and x["age"] != "overall"], "age"),
                 {x["age"]: x for x in t["wages_age"] if x["date"] == yd and x["sex"] == "both" and x["age"] != "overall"}),
                ("state", yearly_formal([x for x in t["formal_wages_state"] if x["state"] != "Malaysia"], "state"),
                 {x["state"]: x for x in t["wages_state"] if x["date"] == yd and x["sex"] == "both" and x["state"] != "Malaysia"}))
        groups = []
        for dim, f, s in dims:
            for k in sorted(set(f) & set(s)):
                groups.append({"dimension": dim, "category": k, "year": c["year"], "survey_median": s[k]["wages_median"], "formal_median": r(f[k][0], 0),
                               "formal_over_survey": r(f[k][0] / s[k]["wages_median"], 3), "survey_recipients_k": s[k]["recipients"], "formal_employees_k": r(f[k][1], 1),
                               "coverage_pct": r(100 * f[k][1] / s[k]["recipients"], 1)})
        tables["an_wage_sources_groups"] = groups
        ages = [x for x in groups if x["dimension"] == "age"]
        lo, hi = min(ages, key=lambda x: x["formal_over_survey"]), max(ages, key=lambda x: x["formal_over_survey"])
        I("formal.vs_survey.age_lowest", "formal_wages", 100 * lo["formal_over_survey"] - 100, "%", c["year"], "formal_wages,wages_age", label=lo["category"], note="Formal median against the survey median of the same age.")
        I("formal.vs_survey.age_highest", "formal_wages", 100 * hi["formal_over_survey"] - 100, "%", c["year"], "formal_wages,wages_age", label=hi["category"], note="Formal median against the survey median of the same age.")
        sts = sorted((x for x in groups if x["dimension"] == "state"), key=lambda x: x["coverage_pct"])
        I("formal.vs_survey.state_most", "formal_wages", sts[-1]["coverage_pct"] / 100, "x", c["year"], "formal_wages_state,wages_state", label=sts[-1]["category"],
          note="Formal employees counted where the employer is, per survey employee counted where the household is.")
        add("A05", "analysis", "info", "warn", "Formal-sector and survey wages measure different groups and different pay",
            f"{c['year']}, both for Malaysian citizens: formal median {c['formal_avg_of_monthly_medians']:,.0f} vs survey {c['survey_median']:,.0f} RM, "
            f"formal employees are {100 * c['formal_avg_employees_k'] / c['survey_recipients_k']:.0f}% of survey recipients. By age the formal median is {100 * lo['formal_over_survey'] - 100:+.0f}% to {100 * hi['formal_over_survey'] - 100:+.0f}% of the survey's. "
            f"Growth {per}: survey {gs:.1f}%/yr, formal {gf:.1f}%/yr. Formal pay counts bonuses and leaves out overtime; the survey does the opposite and covers ages 15 to 64 (DOSM metadata).")
        add("A41", "analysis", "info", "warn", "Formal pay by state follows the employer's address, not the worker's home",
            f"{c['year']}: {sts[-1]['category']} has {sts[-1]['coverage_pct'] / 100:.2f} formal employees for each survey employee, {sts[0]['category']} {sts[0]['coverage_pct'] / 100:.2f}. "
            "DOSM's metadata says the state is where the employer is located. Do not read it as pay of the people who live there.")

    # the formal tables against each other
    whole = {x["date"]: x for x in fw if x["sex"] == "both" and x["ethnicity"] == "overall" and x["age"] == "overall"}
    splits = (("sex", [x for x in fw if x["sex"] != "both"]), ("age", [x for x in fw if x["age"] != "overall"]), ("ethnic group", [x for x in fw if x["ethnicity"] != "overall"]),
              ("state", [x for x in t["formal_wages_state"] if x["state"] != "Malaysia"]), ("pay band", t["formal_wages_band"]))
    gaps = []
    for name, rows in splits:
        tot = {}
        for x in rows:
            tot[x["date"]] = tot.get(x["date"], 0) + (x["employees"] or 0)
        gaps += [(abs(100 * (v / whole[d]["employees"] - 1)), name, d[:7]) for d, v in tot.items()]
    mid = [x["date"][:7] for x in t["formal_wages_percentile"] if x["p50"] != whole[x["date"]]["wages_median"]]
    worst = max(gaps)
    bad = worst[0] > 0.1 or mid
    add("A42", "analysis", "warning" if bad else "info", "warn" if bad else "pass", "Formal wage tables agree with each other",
        f"Sex, age, ethnic group, state and pay band each add up to all formal employees in {len(whole)} months (largest gap {worst[0]:.3f}%, {worst[1]} {worst[2]})."
        + (f" The middle percentile differs from the median in: {', '.join(mid[:6])}." if mid else " The middle percentile equals the published median every month."))


# ----------------------------------------------------------------------------- 10b. productivity tables against their own parts
def productivity_identities(t, add):
    """Output per worker and per hour must follow from GDP, jobs and hours in the same row. Jobs and hours are published in whole thousands and millions."""
    off, n, short = [], 0, 0.0
    for name in ("productivity_annual", "productivity_qtr"):
        lvl = {(x["sector"], x["date"]): x for x in t[name] if x["series"] == "abs"}
        for (sec, d), x in lvl.items():
            n += 1
            jobs, hours = 1000 * x["gdp"] / x["output_employment"], x["gdp"] / x["output_hour"]
            if abs(jobs - x["employment"]) > 1 + 0.001 * x["employment"]:
                off.append(f"{name} {sec} {d[:7]} jobs")
            if abs(hours - x["hours"]) > 1 + 0.005 * x["hours"]:
                off.append(f"{name} {sec} {d[:7]} hours")
        for x in t[name]:
            prev = (x["sector"], f"{int(x['date'][:4]) - 1}{x['date'][4:]}")
            if x["series"] != "abs" and x["output_employment"] is not None and prev in lvl:
                n += 1
                if abs(pct(lvl[prev]["output_employment"], lvl[(x["sector"], x["date"])]["output_employment"]) - x["output_employment"]) > 0.11:
                    off.append(f"{name} {x['sector']} {x['date'][:7]} growth")
        for d in {k[1] for k in lvl}:
            jobs = sum(lvl[(f"p{i}", d)]["employment"] for i in range(1, 6))
            n += 1
            if abs(jobs - lvl[("p0", d)]["employment"]) > 3:
                off.append(f"{name} {d[:7]} jobs by sector")
            short = max(short, 100 * (1 - sum(lvl[(f"p{i}", d)]["gdp"] for i in range(1, 6)) / lvl[("p0", d)]["gdp"]))
    yearly = {x["date"][:4]: x["output_employment"] for x in t["productivity_annual"] if x["series"] == "abs" and x["sector"] == "p0"}
    for x in t["productivity_state"]:
        if x["series"] == "abs" and x["state"] == "Malaysia" and x["sector"] == "p0" and x["date"][:4] in yearly:
            n += 1
            if abs(x["output_employment"] - yearly[x["date"][:4]]) > 1:
                off.append(f"productivity_state {x['date'][:4]}")
    add("A43", "analysis", "warning" if off else "info", "warn" if off else "pass", "Productivity tables follow from their own GDP, jobs and hours",
        f"{n} comparisons (output per worker and per hour, growth, jobs by sector, state file against national)" + (f"; {len(off)} do not match: {', '.join(off[:6])}." if off else ", all within rounding.")
        + f" The five sectors together fall up to {short:.1f}% short of total GDP; import duties, which belong to no sector, are the usual reason.")


# ----------------------------------------------------------------------------- 11. productivity vs wages
def productivity_vs_wages(t, tables, I, add):
    pa = {x["date"]: x for x in t["productivity_annual"] if x["sector"] == "p0" and x["series"] == "abs"}
    ws = {x["date"]: x for x in t["wages_state"] if x["state"] == "Malaysia" and x["sex"] == "both"}
    rl = {x["date"]: x for x in t["wages_real_state_citizen"] if x["state"] == "Malaysia"}
    own = {x["date"]: x for x in tables["an_real_wage_compare"]}
    dates = [d for d in sorted(pa) if d in ws and d in rl and d in own and d >= BASE_YEAR]
    b = dates[0]
    rows = []
    for d in dates:
        row = {"date": d,
               "output_per_worker_idx": r(100 * pa[d]["output_employment"] / pa[b]["output_employment"], 2),
               "output_per_hour_idx": r(100 * pa[d]["output_hour"] / pa[b]["output_hour"], 2),
               "real_median_wage_idx": r(100 * own[d]["real_median_cpi_2010rm"] / own[b]["real_median_cpi_2010rm"], 2),
               "nominal_median_wage_idx": r(100 * ws[d]["wages_median"] / ws[b]["wages_median"], 2),
               "employment_idx": r(100 * pa[d]["employment"] / pa[b]["employment"], 2),
               "hours_per_worker_idx": r(100 * (pa[d]["hours"] / pa[d]["employment"]) / (pa[b]["hours"] / pa[b]["employment"]), 2)}
        row["gap_productivity_minus_real_wage_pts"] = r(row["output_per_worker_idx"] - row["real_median_wage_idx"], 2)
        rows.append(row)
    tables["an_productivity_vs_wages"] = rows
    e = rows[-1]
    n = yr(e["date"]) - yr(b)
    period = f"{yr(b)}..{yr(e['date'])}"
    S = "productivity_annual,wages_state,cpi_2d_annual"
    I("pvw.output_per_worker.cagr", "pvw", cagr(100, e["output_per_worker_idx"], n), "%/yr", period, S)
    I("pvw.real_median_wage.cagr", "pvw", cagr(100, e["real_median_wage_idx"], n), "%/yr", period, S,
      note="Median wage deflated by CPI (own calculation).")
    I("pvw.nominal_median_wage.cagr", "pvw", cagr(100, e["nominal_median_wage_idx"], n), "%/yr", period, S)
    I("pvw.gap_pts", "pvw", e["gap_productivity_minus_real_wage_pts"], "index pts", e["date"][:4], S,
      note="Output-per-worker index minus CPI-deflated median wage index (base year = 100). Negative means real wages outgrew productivity. "
           "Caveat: productivity is deflated with GDP prices and wages with CPI, so the two are not strictly like-for-like.")
    I("pvw.employment.cagr", "pvw", cagr(100, e["employment_idx"], n), "%/yr", period, S)


# ----------------------------------------------------------------------------- 12. cost of living (COICOP divisions)
# CPI weights are not published in these files, so everything here is about PRICE CHANGE of each division,
# never "contribution to inflation" (that would need expenditure weights).
def cost_of_living(t, tables, I, add):
    def series(rows, key=None):
        out = {}
        for x in rows:
            if x["index"] is not None:
                out.setdefault(key(x) if key else x["division"], {})[x["date"]] = x["index"]
        return out

    nat = series(t["cpi_2d"])
    low = series(t["cpi_2d_lowincome"])
    core = series(t["cpi_2d_core"])
    urb = series([x for x in t["cpi_2d_strata"] if x["strata"] == "urban"])
    rur = series([x for x in t["cpi_2d_strata"] if x["strata"] == "rural"])
    sts = series(t["cpi_2d_state"], key=lambda x: (x["state"], x["division"]))
    divs = sorted(k for k in nat if k != "overall")

    miss = [d for d in divs if d not in DIVISION]
    add("A09", "analysis", "error" if miss else "info", "fail" if miss else "pass",
        "Every CPI division has an official COICOP name", f"Missing: {miss}" if miss else f"{len(divs)} divisions named from the DOSM dictionary.")
    odd = [n for n, sr in (("lowincome", low), ("strata urban", urb), ("strata rural", rur)) if set(sr) != set(nat)]
    add("A10", "analysis", "warning" if odd else "info", "warn" if odd else "pass",
        "Low-income, urban and rural CPI cover the same divisions as national CPI", f"Different: {odd}" if odd else "Same 14 series each.")

    def avg_year(sr, y):
        xs = [sr.get(f"{y}-{m:02d}-01") for m in range(1, 13)]
        return mean(xs) if all(v is not None for v in xs) else None

    def yoy(sr, d):
        d0 = add_months(d, -12)
        return 100 * (sr[d] / sr[d0] - 1) if d in sr and d0 in sr else None

    latest = max(nat["overall"])
    y0, y1 = yr(BASE_YEAR), 2025
    last_full = max(y for y in range(2010, 2030) if avg_year(nat["overall"], y) is not None)
    y1 = last_full
    n = y1 - y0
    per = f"{y0}..{y1}"
    lp = ym(latest)
    pub = {}
    for x in t["cpi_2d_annual_inflation"]:
        pub[(x["division"], x["date"][:4])] = x["inflation"]

    # --- A. by division: levels of price change, relative price, volatility, published annual inflation
    rows = []
    ov_cum = avg_year(nat["overall"], y1) / avg_year(nat["overall"], y0)
    for dv in ["overall"] + divs:
        sr = nat[dv]
        a0, a1 = avg_year(sr, y0), avg_year(sr, y1)
        yoys = [v for v in (yoy(sr, d) for d in sorted(sr) if "2011-01-01" <= d) if v is not None]
        rows.append({"division": dv, "name": DIVISION[dv], "name_ms": DIVISION_MS[dv], "latest_month": latest, "index_latest": sr[latest],
                     "yoy_latest_pct": r(yoy(sr, latest), 2),
                     "avg_yoy_last12_pct": r(mean(yoy(sr, add_months(latest, -i)) for i in range(12)), 2),
                     "cum_change_pct": r(100 * (a1 / a0 - 1), 1) if a0 and a1 else None,
                     "cagr_pct": r(cagr(a0, a1, n), 2) if a0 and a1 else None,
                     "relative_price_vs_overall": r((a1 / a0) / ov_cum, 3) if a0 and a1 else None,
                     "volatility_sd_yoy_pp": r(sd(yoys), 2) if len(yoys) > 12 else None,
                     "published_inflation_2020_pct": pub.get((dv, "2020")),
                     "published_inflation_2022_pct": pub.get((dv, "2022")),
                     "published_inflation_last_year_pct": pub.get((dv, str(y1)))})
    tables["an_coicop_inflation"] = rows
    divrows = [x for x in rows if x["division"] != "overall" and x["cagr_pct"] is not None]
    S = "cpi_2d,cpi_2d_annual_inflation,mcoicop"
    ov = rows[0]
    I("cpi.overall.yoy_latest", "cost_of_living", ov["yoy_latest_pct"], "%", lp, "cpi_2d")
    I("cpi.overall.cagr_2015", "cost_of_living", ov["cagr_pct"], "%/yr", per, "cpi_2d")
    I("cpi.overall.cum_change_2015", "cost_of_living", ov["cum_change_pct"], "%", per, "cpi_2d")
    for kind, fn in (("highest", max), ("lowest", min)):
        x = fn(divrows, key=lambda z: z["cagr_pct"])
        I(f"coicop.cagr.{kind}", "cost_of_living", x["cagr_pct"], "%/yr", per, S, label=x["name"])
        x = fn([z for z in rows if z["division"] != "overall" and z["yoy_latest_pct"] is not None], key=lambda z: z["yoy_latest_pct"])
        I(f"coicop.yoy_latest.{kind}", "cost_of_living", x["yoy_latest_pct"], "%", lp, S, label=x["name"])
        x = fn(divrows, key=lambda z: z["relative_price_vs_overall"])
        I(f"coicop.relative_price.{kind}", "cost_of_living", x["relative_price_vs_overall"], "x overall", per, S, label=x["name"],
          note="Division price change divided by overall price change over the period. Above 1 = became relatively dearer.")
    x = max([z for z in rows if z["division"] != "overall" and z["volatility_sd_yoy_pp"] is not None], key=lambda z: z["volatility_sd_yoy_pp"])
    I("coicop.volatility.highest", "cost_of_living", x["volatility_sd_yoy_pp"], "pp", "2011..latest", "cpi_2d", label=x["name"],
      note="Standard deviation of monthly year-on-year inflation.")
    x = min([z for z in rows if z["division"] != "overall" and z["published_inflation_2020_pct"] is not None], key=lambda z: z["published_inflation_2020_pct"])
    I("coicop.deflation_2020.deepest", "cost_of_living", x["published_inflation_2020_pct"], "%", "2020", "cpi_2d_annual_inflation", label=x["name"])
    x = max([z for z in rows if z["division"] != "overall" and z["published_inflation_2022_pct"] is not None], key=lambda z: z["published_inflation_2022_pct"])
    I("coicop.inflation_2022.highest", "cost_of_living", x["published_inflation_2022_pct"], "%", "2022", "cpi_2d_annual_inflation", label=x["name"])
    I("coicop.count_dearer_than_overall", "cost_of_living", sum(1 for z in divrows if z["relative_price_vs_overall"] > 1), f"of {len(divrows)} divisions",
      per, S, note="Divisions whose prices rose faster than the overall index.")

    # --- B. relative price path (annual, 2015 = 100)
    path = []
    for y in range(y0, y1 + 1):
        base = {dv: avg_year(nat[dv], y0) for dv in nat}
        row = {"year": y}
        for dv in ["overall"] + divs:
            v = avg_year(nat[dv], y)
            row[f"idx_{dv}"] = r(100 * v / base[dv], 2) if v and base[dv] else None
        path.append(row)
    tables["an_coicop_index_path"] = path

    # --- C. wages vs the cost of necessities (survey median wage, nominal; index 2015 = 100)
    ws = {x["date"][:4]: x["wages_median"] for x in t["wages_state"] if x["state"] == "Malaysia" and x["sex"] == "both"}
    nec = (("01", "food"), ("04", "housing"), ("06", "health"), ("07", "transport"), ("10", "education"))
    wv = []
    for y in range(y0, min(y1, max(int(k) for k in ws)) + 1):
        row = {"year": y, "wage_median_idx": r(100 * ws[str(y)] / ws[str(y0)], 2), "cpi_overall_idx": path[y - y0]["idx_overall"]}
        for code, nm in nec:
            row[f"cpi_{nm}_idx"] = path[y - y0][f"idx_{code}"]
            row[f"wage_vs_{nm}"] = r(100 * row["wage_median_idx"] / row[f"cpi_{nm}_idx"], 2)
        wv.append(row)
    tables["an_wage_vs_necessities"] = wv
    e = wv[-1]
    pw = f"{y0}..{e['year']}"
    I("necessities.wage.cum_change", "cost_of_living", e["wage_median_idx"] - 100, "%", pw, "wages_state")
    for code, nm in nec:
        I(f"necessities.{nm}.cum_change", "cost_of_living", e[f"cpi_{nm}_idx"] - 100, "%", pw, "cpi_2d")
        I(f"necessities.wage_vs_{nm}", "cost_of_living", e[f"wage_vs_{nm}"], "index (2015=100)", pw, "wages_state,cpi_2d",
          note="Nominal median wage index divided by the division price index. Above 100 = wages outpaced these prices.")
    worst = min(nec, key=lambda c: e[f"wage_vs_{c[1]}"])
    I("necessities.hardest_to_keep_up", "cost_of_living", e[f"wage_vs_{worst[1]}"], "index (2015=100)", pw, "wages_state,cpi_2d", label=DIVISION[worst[0]])

    # --- D. low-income households (national)
    li = []
    for dv in ["overall"] + divs:
        a0, a1 = avg_year(low[dv], y0), avg_year(low[dv], y1)
        b0, b1 = avg_year(nat[dv], y0), avg_year(nat[dv], y1)
        yl, yn = yoy(low[dv], latest), yoy(nat[dv], latest)
        li.append({"division": dv, "name": DIVISION[dv], "name_ms": DIVISION_MS[dv],
                   "lowincome_cagr_pct": r(cagr(a0, a1, n), 2) if a0 and a1 else None, "all_cagr_pct": r(cagr(b0, b1, n), 2) if b0 and b1 else None,
                   "cagr_gap_pp": r(cagr(a0, a1, n) - cagr(b0, b1, n), 2) if a0 and a1 and b0 and b1 else None,
                   "lowincome_yoy_latest_pct": r(yl, 2), "all_yoy_latest_pct": r(yn, 2),
                   "yoy_gap_pp": r(yl - yn, 2) if yl is not None and yn is not None else None})
    tables["an_cpi_lowincome_gap"] = li
    o = li[0]
    I("lowincome.cagr", "cost_of_living", o["lowincome_cagr_pct"], "%/yr", per, "cpi_2d_lowincome")
    I("lowincome.cagr_gap_vs_all", "cost_of_living", o["cagr_gap_pp"], "pp/yr", per, "cpi_2d_lowincome,cpi_2d",
      note="Low-income household price growth minus all-household price growth (overall CPI).")
    I("lowincome.yoy_latest", "cost_of_living", o["lowincome_yoy_latest_pct"], "%", lp, "cpi_2d_lowincome")
    I("lowincome.yoy_gap_latest", "cost_of_living", o["yoy_gap_pp"], "pp", lp, "cpi_2d_lowincome,cpi_2d")
    x = max([z for z in li if z["division"] != "overall" and z["cagr_gap_pp"] is not None], key=lambda z: z["cagr_gap_pp"])
    I("lowincome.biggest_gap_division", "cost_of_living", x["cagr_gap_pp"], "pp/yr", per, "cpi_2d_lowincome,cpi_2d", label=x["name"],
      note="Division where low-income households faced the most extra price growth versus all households.")

    # --- E. urban vs rural
    ur = []
    for dv in ["overall"] + divs:
        a0, a1, b0, b1 = avg_year(urb[dv], y0), avg_year(urb[dv], y1), avg_year(rur[dv], y0), avg_year(rur[dv], y1)
        yu, yr_ = yoy(urb[dv], latest), yoy(rur[dv], latest)
        ur.append({"division": dv, "name": DIVISION[dv], "name_ms": DIVISION_MS[dv], "urban_cagr_pct": r(cagr(a0, a1, n), 2), "rural_cagr_pct": r(cagr(b0, b1, n), 2),
                   "rural_minus_urban_cagr_pp": r(cagr(b0, b1, n) - cagr(a0, a1, n), 2),
                   "urban_yoy_latest_pct": r(yu, 2), "rural_yoy_latest_pct": r(yr_, 2)})
    tables["an_cpi_urban_rural"] = ur
    o = ur[0]
    I("strata.urban.cagr", "cost_of_living", o["urban_cagr_pct"], "%/yr", per, "cpi_2d_strata")
    I("strata.rural.cagr", "cost_of_living", o["rural_cagr_pct"], "%/yr", per, "cpi_2d_strata")
    I("strata.rural.yoy_latest", "cost_of_living", o["rural_yoy_latest_pct"], "%", lp, "cpi_2d_strata")
    I("strata.urban.yoy_latest", "cost_of_living", o["urban_yoy_latest_pct"], "%", lp, "cpi_2d_strata")

    # --- F. headline vs core
    cm = []
    for d in sorted(core["overall"]):
        h, c = yoy(nat["overall"], d), yoy(core["overall"], d)
        if h is not None and c is not None:
            cm.append({"date": d, "headline_yoy_pct": r(h, 2), "core_yoy_pct": r(c, 2), "gap_pp": r(h - c, 2)})
    tables["an_cpi_core_monthly"] = cm
    l = cm[-1]
    I("core.yoy_latest", "cost_of_living", l["core_yoy_pct"], "%", ym(l["date"]), "cpi_2d_core",
      note="DOSM core CPI; exact exclusions not verified here (it contains no Alcoholic Beverages & Tobacco division at all).")
    I("core.headline_minus_core_latest", "cost_of_living", l["gap_pp"], "pp", ym(l["date"]), "cpi_2d_core,cpi_2d")
    mx = max(cm, key=lambda z: z["gap_pp"])
    I("core.headline_minus_core_max", "cost_of_living", mx["gap_pp"], "pp", ym(mx["date"]), "cpi_2d_core,cpi_2d")

    # --- G. low-end formal wages against low-income food prices (monthly)
    fd = {x["date"]: x for x in t["formal_wages_percentile"]}
    pv = []
    for d in sorted(fd):
        d0 = add_months(d, -12)
        fo, lo_ = yoy(low["01"], d), yoy(low["overall"], d)
        if d0 in fd and fo is not None and lo_ is not None:
            g10, g50 = 100 * (fd[d]["p10"] / fd[d0]["p10"] - 1), 100 * (fd[d]["p50"] / fd[d0]["p50"] - 1)
            pv.append({"date": d, "p10_yoy_pct": r(g10, 2), "p50_yoy_pct": r(g50, 2), "lowincome_food_yoy_pct": r(fo, 2),
                       "lowincome_cpi_yoy_pct": r(lo_, 2),
                       "p10_real_vs_lowincome_cpi_pct": r(100 * ((1 + g10 / 100) / (1 + lo_ / 100) - 1), 2),
                       "p10_real_vs_lowincome_food_pct": r(100 * ((1 + g10 / 100) / (1 + fo / 100) - 1), 2)})
    tables["an_formal_p10_vs_lowincome_prices"] = pv
    l, l12 = pv[-1], pv[-12:]
    pp = ym(l["date"])
    I("p10.real_vs_lowincome_cpi.latest", "cost_of_living", l["p10_real_vs_lowincome_cpi_pct"], "%", pp, "formal_wages_percentile,cpi_2d_lowincome",
      note="Formal 10th-percentile wage growth deflated by the low-income CPI, year-on-year.")
    I("p10.real_vs_lowincome_food.latest", "cost_of_living", l["p10_real_vs_lowincome_food_pct"], "%", pp, "formal_wages_percentile,cpi_2d_lowincome")
    I("p10.negative_months_vs_lowincome_cpi", "cost_of_living", sum(1 for z in l12 if z["p10_real_vs_lowincome_cpi_pct"] < 0), "of 12 months",
      f"{ym(l12[0]['date'])}..{pp}", "formal_wages_percentile,cpi_2d_lowincome", note="Months in the latest 12 where bottom-decile formal wages lost ground to low-income prices.")

    # --- H. state x division price growth
    sd_rows, spread = [], {}
    states = sorted({k[0] for k in sts})
    for dv in ["overall"] + divs:
        vals = []
        for st in states:
            sr = sts.get((st, dv))
            a0, a1 = avg_year(sr, y0) if sr else None, avg_year(sr, y1) if sr else None
            if a0 and a1:
                g = cagr(a0, a1, n)
                vals.append((g, st))
                sd_rows.append({"state": st, "division": dv, "name": DIVISION[dv], "name_ms": DIVISION_MS[dv], "cagr_pct": r(g, 2)})
        if vals:
            spread[dv] = (max(vals), min(vals))
    tables["an_state_division_cagr"] = sd_rows
    for dv, nm in (("overall", "overall"), ("01", "food"), ("04", "housing"), ("07", "transport")):
        (hg, hs), (lg, ls) = spread[dv]
        I(f"state.cpi.{nm}.highest", "cost_of_living", hg, "%/yr", per, "cpi_2d_state", label=hs)
        I(f"state.cpi.{nm}.lowest", "cost_of_living", lg, "%/yr", per, "cpi_2d_state", label=ls)
        I(f"state.cpi.{nm}.spread_pp", "cost_of_living", hg - lg, "pp/yr", per, "cpi_2d_state",
          note="Highest minus lowest state price growth. State indices are each 2010=100: growth is comparable, levels are not.")


# ----------------------------------------------------------------------------- 12b. what pushed food prices up
# DOSM publishes no spending weights in the open files. Its technical notes give the formula (a chained fixed-basket index), so the weights that
# turn the published parts into the published food index can be recovered by least squares. They are OUR estimate, not a DOSM figure.
# A basket starts at its link month. The last one is open; check A44 warns when it stops fitting (a sign that DOSM changed the basket).
FOOD_BASKETS = (("2015-12-01", "2017-12-01"), ("2017-12-01", "2023-12-01"), ("2023-12-01", None))
FOOD_AWAY, FOOD_HOME, FOOD_DRINKS = "001", "011", "012"
FOOD_PARTS = {  # code: (English, Malay); short names, wording follows the official dictionary
    "001": ("Eating out", "Makan di luar"), "0111": ("Rice, bread & cereals", "Beras, roti & bijirin"), "0112": ("Meat", "Daging"),
    "0113": ("Fish & seafood", "Ikan & makanan laut"), "0114": ("Milk & eggs", "Susu & telur"), "0115": ("Oils & fats", "Minyak & lemak"),
    "0116": ("Fruit & nuts", "Buah & kacang"), "0117": ("Vegetables", "Sayur"), "0118": ("Sugar & sweets", "Gula & manisan"),
    "0119": ("Ready meals, sauces & spices", "Makanan sedia, sos & rempah"), "012": ("Drinks", "Minuman")}


def _solve(a, b):
    """Gaussian elimination with pivoting for a small square system."""
    n = len(b)
    m = [row[:] + [b[i]] for i, row in enumerate(a)]
    for i in range(n):
        p = max(range(i, n), key=lambda k: abs(m[k][i]))
        m[i], m[p] = m[p], m[i]
        for k in range(i + 1, n):
            f = m[k][i] / m[i][i]
            for j in range(i, n + 1):
                m[k][j] -= f * m[i][j]
    x = [0.0] * n
    for i in reversed(range(n)):
        x[i] = (m[i][n] - sum(m[i][j] * x[j] for j in range(i + 1, n))) / m[i][i]
    return x


def basket_weights(parent, kids):
    """Weights (none negative, adding up to 1) that best rebuild the parent's change since the link month from the kids'. Lists start at the link month."""
    ys = [100 * (v / parent[0] - 1) for v in parent[1:]]
    xs = [[100 * (v / k[0] - 1) for v in k[1:]] for k in kids]
    use = list(range(len(kids)))
    while True:
        gram = [[sum(p * q for p, q in zip(xs[i], xs[j])) for j in use] + [1.0] for i in use] + [[1.0] * len(use) + [0.0]]
        w = _solve(gram, [sum(p * q for p, q in zip(xs[i], ys)) for i in use] + [1.0])[:-1]
        low = min(range(len(use)), key=lambda i: w[i])
        if w[low] >= 0 or len(use) == 1:
            break
        use.pop(low)
    full = [0.0] * len(kids)
    for i, v in zip(use, w):
        full[i] = v
    miss = max(abs(sum(full[i] * xs[i][m] for i in range(len(kids))) - ys[m]) for m in range(len(ys)))
    return full, miss


def food_drivers(t, tables, I, add):
    import random
    food = {x["date"]: x["index"] for x in t["cpi_2d"] if x["division"] == "01" and x["index"] is not None}
    every = {x["date"]: x["index"] for x in t["cpi_2d"] if x["division"] == "overall" and x["index"] is not None}
    part = {}
    for name, col in (("cpi_3d", "group"), ("cpi_4d", "class"), ("cpi_5d", "subclass")):
        for x in t[name]:
            if x[col][:2] in ("00", "01") and x["index"] is not None:
                part.setdefault(x[col], {})[x["date"]] = x["index"]
    top = [FOOD_AWAY, FOOD_HOME, FOOD_DRINKS]
    home = [k for k in FOOD_PARTS if k.startswith("011")]
    latest = max(food)
    last_full = int(latest[:4]) if latest[5:7] == "12" else int(latest[:4]) - 1
    baskets = [(a, b or latest) for a, b in FOOD_BASKETS]
    months = [[d for d in sorted(food) if a <= d <= b] for a, b in baskets]

    def weights(noise=lambda: 0.0):
        out, worst = [], 0.0
        for ds in months:
            pick = lambda sr: [sr[d] + noise() for d in ds]
            w3, m3 = basket_weights(pick(food), [pick(part[k]) for k in top])
            w4, m4 = basket_weights(pick(part[FOOD_HOME]), [pick(part[k]) for k in home])
            out.append((dict(zip(top, w3)), dict(zip(home, w4))))
            worst = max(worst, m3, m4)
        return out, worst

    def split(ws, start, end):
        """Points of the food price rise between two months that come from each part, before the small rounding remainder is shared out."""
        got = {k: 0.0 for k in FOOD_PARTS}
        for (w3, w4), ds in zip(ws, months):
            a, b = max(start, ds[0]), min(end, ds[-1])
            if a >= b:
                continue
            link = ds[0]
            for k in FOOD_PARTS:
                move = (part[k][b] - part[k][a]) / part[k][link]
                got[k] += 100 * food[link] / food[start] * (w3[k] if k in w3 else w3[FOOD_HOME] * w4[k]) * move
        return got

    ws, worst = weights()
    rng = random.Random(1)
    trials = [weights(lambda: rng.uniform(-0.05, 0.05))[0] for _ in range(200)]  # published indices are rounded to 0.1
    dec = lambda y: f"{y}-12-01"
    yearly = [(str(y), dec(y - 1), dec(y)) for y in range(int(FOOD_BASKETS[0][0][:4]) + 1, last_full + 1)]
    peak = max(yearly, key=lambda p: food[p[2]] / food[p[1]])
    periods = [("ten_years", FOOD_BASKETS[0][0], dec(last_full)), ("peak_year", peak[1], peak[2]), ("latest", add_months(latest, -12), latest)]
    rows, left = [], 0.0
    for key, a, b in periods:
        real = 100 * (food[b] / food[a] - 1)
        got = split(ws, a, b)
        rest = real - sum(got.values())
        left = max(left, abs(rest))
        size = sum(abs(v) for v in got.values())
        sims = [split(x, a, b) for x in trials]
        for k, (en, ms) in FOOD_PARTS.items():
            v = got[k] + rest * abs(got[k]) / size
            spread = sorted(s[k] for s in sims)
            rows.append({"period": key, "start": a, "end": b, "code": k, "name": en, "name_ms": ms, "price_change_pct": r(100 * (part[k][b] / part[k][a] - 1), 1),
                         "points": r(v, 3), "points_low": r(min(spread[5], v), 2), "points_high": r(max(spread[-6], v), 2), "share_of_rise_pct": r(100 * v / real, 1), "food_change_pct": r(real, 3)})
    tables["an_food_drivers"] = rows

    S = "cpi_2d,cpi_3d,cpi_4d"
    for key, a, b in periods:
        mine = [x for x in rows if x["period"] == key]
        per = f"{a[:7]}..{b[:7]}"
        I(f"food.{key}.change", "cost_of_living", mine[0]["food_change_pct"], "%", per, "cpi_2d", note="Food & beverages price index.")
        away = next(x for x in mine if x["code"] == FOOD_AWAY)
        I(f"food.{key}.away_points", "cost_of_living", away["points"], "points", per, S, note="Part of the food price rise that comes from eating out. Estimated weights (check A44).")
        I(f"food.{key}.away_share", "cost_of_living", away["share_of_rise_pct"], "%", per, S, note=f"Range {away['points_low']} to {away['points_high']} points from rounding in the published indices.")
        lead = max((x for x in mine if x["code"] != FOOD_AWAY), key=lambda x: x["points"])
        I(f"food.{key}.home_top", "cost_of_living", lead["points"], "points", per, S, label=lead["code"], note="Largest part other than eating out.")

    by_year = []
    for y, a, b in yearly:
        real, got = 100 * (food[b] / food[a] - 1), split(ws, a, b)
        rest = real - sum(got.values())
        left = max(left, abs(rest))
        size = sum(abs(v) for v in got.values())
        got = {k: v + rest * abs(v) / size for k, v in got.items()}
        by_year.append({"year": int(y), "food_change_pct": r(real, 2), "away_points": r(got[FOOD_AWAY], 2), "home_points": r(sum(got[k] for k in got if k != FOOD_AWAY), 2)})
    tables["an_food_by_year"] = by_year
    I("food.peak_year", "cost_of_living", 100 * (food[peak[2]] / food[peak[1]] - 1), "%", peak[0], "cpi_2d", note="Largest December to December rise in food prices since the first basket.")

    y0 = int(BASE_YEAR[:4])
    full = lambda sr, y: mean(sr[f"{y}-{m:02d}-01"] for m in range(1, 13)) if all(f"{y}-{m:02d}-01" in sr for m in range(1, 13)) else None
    path = {"away": part[FOOD_AWAY], "home": part[FOOD_HOME], "all_items": every}
    tables["an_food_index"] = [{"year": y, **{f"{k}_idx": r(100 * full(sr, y) / full(sr, y0), 2) for k, sr in path.items()}} for y in range(y0, last_full + 1)]
    end = tables["an_food_index"][-1]
    for k in path:
        I(f"food.{k}.cum_change", "cost_of_living", end[f"{k}_idx"] - 100, "%", f"{y0}..{last_full}", "cpi_3d" if k != "all_items" else "cpi_2d")

    names = {x["subclass"]: x for x in t["mcoicop"] if x["digits"] == "5"}
    items = []
    for k in sorted(k for k in part if len(k) == 5):
        a, b, was = full(part[k], y0), full(part[k], last_full), part[k].get(add_months(latest, -12))
        group = FOOD_PARTS.get(k[:4]) or FOOD_PARTS[k[:3]]
        items.append({"code": k, "name": names[k]["desc_en"], "name_ms": names[k]["desc_bm"], "group": group[0], "group_ms": group[1], "since": min(part[k])[:7],
                      "change_pct": r(100 * (b / a - 1), 1) if a and b else None, "yoy_latest_pct": r(100 * (part[k][latest] / was - 1), 1) if was and latest in part[k] else None})
    tables["an_food_items"] = items
    ranked = [x for x in items if x["change_pct"] is not None and x["code"] != "00111"]
    for kind, fn in (("highest", max), ("lowest", min)):
        x = fn(ranked, key=lambda z: z["change_pct"])
        I(f"food.item.{kind}", "cost_of_living", x["change_pct"], "%", f"{y0}..{last_full}", "cpi_5d,mcoicop", label=x["code"])
    now = max((x for x in items if x["yoy_latest_pct"] is not None), key=lambda z: z["yoy_latest_pct"])
    I("food.item.latest_highest", "cost_of_living", now["yoy_latest_pct"], "%", latest[:7], "cpi_5d,mcoicop", label=now["code"])
    I("food.weight.away", "cost_of_living", 100 * ws[-1][0][FOOD_AWAY], "%", f"{baskets[-1][0][:7]}..{latest[:7]}", S, note="Estimated share of eating out in the food basket; not published by DOSM in the open files.")

    ok = worst <= 0.12 and left <= 0.3
    add("A44", "analysis", "info" if ok else "warning", "pass" if ok else "warn", "The split of food prices rebuilds DOSM's food price index",
        f"Weights estimated from the published indices reproduce the food index and the food-at-home index in every month since {FOOD_BASKETS[0][0][:7]} within {worst:.3f}% (rounding alone gives about 0.1%). "
        f"The parts miss the total by at most {left:.2f} points, shared out in proportion. The weights are this project's estimate; DOSM does not publish them in the open files."
        + ("" if ok else " DOSM may have changed the basket: review FOOD_BASKETS before using the split."))
    off = [f"{a}/{b}" for a, b in [(FOOD_AWAY, "0011"), ("0011", "00111")] + [(k, k + "0") for k in part if len(k) == 4 and k.startswith("012")] if part.get(a) != part.get(b)]
    outside = 0
    for up, size in ((FOOD_HOME, 4), (FOOD_DRINKS, 4)):
        kids = [part[k] for k in part if len(k) == size and k.startswith(up)]
        for (a, _), ds in zip(baskets, months):
            for d in ds[1:]:
                rel = [k[d] / k[a] for k in kids if a in k and d in k]
                outside += not min(rel) - 0.0015 <= part[up][d] / part[up][a] <= max(rel) + 0.0015
    add("A45", "analysis", "warning" if off or outside else "info", "warn" if off or outside else "pass", "Detailed food price tables agree with each other",
        f"Series that exist at two levels of detail are identical{' except ' + ', '.join(off) if off else ''}; each group lies between its lowest and highest part since the link month in {'every month' if not outside else f'all but {outside} months'}.")


# ----------------------------------------------------------------------------- 13. households: income, poverty, inequality
# HIES is a household survey (income per HOUSEHOLD, RM/month). It is not comparable level-for-level with individual
# wages. Linked to labour through states, districts, CPI and wage distributions.
def households(t, tables, I, add):
    hi = {x["date"][:4]: x for x in t["hh_income"]}
    cpi = {x["date"][:4]: x["index"] for x in t["cpi_2d_annual"] if x["division"] == "overall"}
    gini = {x["date"][:4]: x["gini"] for x in t["hh_inequality"]}
    pov = {x["date"][:4]: x for x in t["hh_poverty"]}
    ys = sorted(hi)
    y_last, y_prev = ys[-1], "2019"

    # --- A. national household income, nominal and real
    rows = []
    for y in ys:
        row = {"year": int(y), "income_median": hi[y]["income_median"], "income_mean": hi[y]["income_mean"],
               "mean_over_median": r(hi[y]["income_mean"] / hi[y]["income_median"], 3), "gini": gini.get(y)}
        if y in cpi:
            row["income_median_real_2010rm"] = r(hi[y]["income_median"] / (cpi[y] / 100), 1)
            row["income_mean_real_2010rm"] = r(hi[y]["income_mean"] / (cpi[y] / 100), 1)
            row["income_median_latest_prices_rm"] = r(hi[y]["income_median"] * cpi[y_last] / cpi[y], 0)
        rows.append(row)
    tables["an_household_income_national"] = rows
    S = "hh_income,cpi_2d_annual"
    I("hh.income_median.latest", "households", hi[y_last]["income_median"], "RM/month", y_last, "hh_income")
    I("hh.income_mean.latest", "households", hi[y_last]["income_mean"], "RM/month", y_last, "hh_income")
    I("hh.income_median.cagr_long", "households", cagr(hi[ys[0]]["income_median"], hi[y_last]["income_median"], int(y_last) - int(ys[0])),
      "%/yr", f"{ys[0]}..{y_last}", "hh_income", note="Nominal; includes decades of inflation.")
    I("hh.income_median.change_2019_2020", "households", pct(hi["2019"]["income_median"], hi["2020"]["income_median"]), "%", "2019..2020", "hh_income",
      note="COVID-year change in median household income.")
    rec = next(y for y in ys if y > "2020" and hi[y]["income_median"] >= hi["2019"]["income_median"])
    I("hh.income_median.recovered_year", "households", int(rec), "year", rec, "hh_income", note="First survey year median household income was back above 2019 (nominal).")
    I("hh.income_median.real_change_2019_latest", "households", pct(rows_by(rows, 2019, "income_median_real_2010rm"), rows_by(rows, int(y_last), "income_median_real_2010rm")),
      "%", f"2019..{y_last}", S, note="Median household income deflated by overall CPI (2010 prices).")
    I("hh.income_median.real_cagr_2019_latest", "households",
      cagr(rows_by(rows, 2019, "income_median_real_2010rm"), rows_by(rows, int(y_last), "income_median_real_2010rm"), int(y_last) - 2019),
      "%/yr", f"2019..{y_last}", S)
    I("hh.income_median.real_cagr_2014_latest", "households",
      cagr(rows_by(rows, 2014, "income_median_real_2010rm"), rows_by(rows, int(y_last), "income_median_real_2010rm"), int(y_last) - 2014),
      "%/yr", f"2014..{y_last}", S)
    I("hh.gini.latest", "households", gini[y_last], "index", y_last, "hh_inequality")
    gmax = max(gini, key=gini.get)
    I("hh.gini.peak", "households", gini[gmax], "index", gmax, "hh_inequality")
    I("hh.gini.change_2019_latest", "households", gini[y_last] - gini["2019"], "index pts", f"2019..{y_last}", "hh_inequality")
    I("hh.mean_over_median.latest", "households", rows[-1]["mean_over_median"], "x", y_last, "hh_income", note="Higher = more right-skewed household income.")

    # --- B. household income vs individual wages (different units; ratio is NOT earners per household)
    wg = {x["date"][:4]: x for x in t["wages_state"] if x["state"] == "Malaysia" and x["sex"] == "both"}
    hw = [{"year": int(y), "household_median": hi[y]["income_median"], "wage_median": wg[y]["wages_median"],
           "ratio_household_over_wage": r(hi[y]["income_median"] / wg[y]["wages_median"], 3)} for y in ys if y in wg]
    tables["an_household_vs_wage"] = hw
    I("hh.household_over_wage.latest", "households", hw[-1]["ratio_household_over_wage"], "x", str(hw[-1]["year"]), "hh_income,wages_state",
      note="Median household income / median individual wage. Households include several earners and non-wage income, so this is not 'earners per household'.")
    I("hh.household_over_wage.first", "households", hw[0]["ratio_household_over_wage"], "x", str(hw[0]["year"]), "hh_income,wages_state")

    # --- C. who gained? income percentiles, nominal and real
    pc = {}
    for x in t["hies_malaysia_percentile"]:
        if x["variable"] == "median" and x["income"] is not None:
            pc.setdefault(int(x["percentile"]), {})[x["date"][:4]] = x["income"]
    d19, d22, d24 = "2019", "2022", y_last
    defl = cpi[y_last] / cpi[d19]
    prow = []
    for p in sorted(pc):
        v = pc[p]
        if d19 in v and d24 in v:
            prow.append({"percentile": p, "income_2019": v[d19], "income_2022": v.get(d22), "income_latest": v[d24],
                         "nominal_change_pct": r(pct(v[d19], v[d24]), 1), "real_change_pct": r(pct(v[d19], v[d24] / defl), 1)})
    tables["an_income_percentiles"] = prow
    pr = {x["percentile"]: x for x in prow}
    for p in (10, 25, 50, 75, 90):
        I(f"hh.pct{p}.income_latest", "households", pr[p]["income_latest"], "RM/month", y_last, "hies_malaysia_percentile")
        I(f"hh.pct{p}.real_change", "households", pr[p]["real_change_pct"], "%", f"2019..{y_last}", "hies_malaysia_percentile,cpi_2d_annual",
          note="Real change in income at this percentile of the household distribution (CPI-deflated).")
    I("hh.p90_over_p10.latest", "households", pr[90]["income_latest"] / pr[10]["income_latest"], "x", y_last, "hies_malaysia_percentile")
    I("hh.p90_over_p10.2019", "households", pr[90]["income_2019"] / pr[10]["income_2019"], "x", "2019", "hies_malaysia_percentile")
    I("hh.p50_over_p10.latest", "households", pr[50]["income_latest"] / pr[10]["income_latest"], "x", y_last, "hies_malaysia_percentile")
    # The top tenth is percentile groups 91 to 100, so it starts at the lowest income of group 91 (the 90th group's own figure lies below that).
    low = {int(x["percentile"]): x["income"] for x in t["hies_malaysia_percentile"] if x["variable"] == "minimum" and x["date"][:4] == y_last}
    I("hh.top10.start", "households", low[91], "RM/month", y_last, "hies_malaysia_percentile", note="Lowest income in the 91st of 100 equal groups of households.")
    # Each percentile holds the same number of households, so its mean is its share of all income.
    sums = {}
    for x in t["hies_malaysia_percentile"]:
        if x["variable"] == "mean" and x["income"] is not None:
            sums.setdefault(x["date"][:4], {})[int(x["percentile"])] = x["income"]
    for tag, y in (("latest", y_last), ("2019", d19)):
        g = sums[y]
        I(f"hh.share.top10.{tag}", "households", 100 * sum(g[p] for p in range(91, 101)) / sum(g.values()), "% of household income", y, "hies_malaysia_percentile", note="From the mean income of each percentile group.")
        I(f"hh.share.bottom50.{tag}", "households", 100 * sum(g[p] for p in range(1, 51)) / sum(g.values()), "% of household income", y, "hies_malaysia_percentile")
    off = max(abs(pct(hi[y]["income_mean"], sum(g.values()) / len(g))) for y, g in sums.items() if y in (y_last, d19) and len(g) == 100)
    add("A48", "analysis", "info" if off < 0.5 else "warning", "pass" if off < 0.5 else "warn", "Income groups add up to the national average",
        f"The mean of the 100 percentile groups is within {off:.2f}% of the published mean household income in 2019 and {y_last}, so shares of income can be worked out from them.")
    best = max((x for x in prow if 5 <= x["percentile"] <= 95), key=lambda x: x["real_change_pct"])
    worst = min((x for x in prow if 5 <= x["percentile"] <= 95), key=lambda x: x["real_change_pct"])
    I("hh.pct.best_real_change", "households", best["real_change_pct"], "%", f"2019..{y_last}", "hies_malaysia_percentile", label=f"percentile {best['percentile']}")
    I("hh.pct.worst_real_change", "households", worst["real_change_pct"], "%", f"2019..{y_last}", "hies_malaysia_percentile", label=f"percentile {worst['percentile']}")

    # --- D. poverty (national)
    prows = [{"year": int(y), "absolute": p["poverty_absolute"], "hardcore": p["poverty_hardcore"], "relative": p["poverty_relative"]} for y, p in sorted(pov.items())]
    tables["an_poverty_national"] = prows
    I("poverty.absolute.latest", "households", pov[y_last]["poverty_absolute"], "% households", y_last, "hh_poverty")
    I("poverty.hardcore.latest", "households", pov[y_last]["poverty_hardcore"], "% households", y_last, "hh_poverty")
    I("poverty.relative.latest", "households", pov[y_last]["poverty_relative"], "% households", y_last, "hh_poverty")
    I("poverty.absolute.2020", "households", pov["2020"]["poverty_absolute"], "% households", "2020", "hh_poverty")
    I("poverty.absolute.2019", "households", pov["2019"]["poverty_absolute"], "% households", "2019", "hh_poverty")
    I("poverty.absolute.2016", "households", pov["2016"]["poverty_absolute"], "% households", "2016", "hh_poverty")
    add("W06", "methodology", "warning", "warn", "Absolute poverty uses a new poverty line from 2019",
        f"Absolute poverty is {pov['2016']['poverty_absolute']}% in 2016 and {pov['2019']['poverty_absolute']}% in 2019 while median income rose; "
        f"DOSM revised the poverty line in 2019 and puts 2016 at {POVERTY_2016_NEW_LINE}% on the new line (technical notes, Poverty in Malaysia 2022). The open file still has the old 2016 figure, "
        "so its figures are comparable from 2019 onwards.")
    I("poverty.line.average", "households", POVERTY_LINE, "RM/month", POVERTY_LINE_YEAR, "hh_poverty", note="Average poverty line income, from DOSM's release 'Poverty in Malaysia, 2024' (table 1.1), not in the open data file. It differs by state.")
    I("poverty.line.food", "households", FOOD_LINE, "RM/month", POVERTY_LINE_YEAR, "hh_poverty", note="Average food poverty line income, from the same DOSM release.")
    I("poverty.absolute.2016_new_line", "households", POVERTY_2016_NEW_LINE, "% households", "2016", "hh_poverty",
      note="Published in DOSM's technical notes 'Poverty in Malaysia 2022', not in the open data file. 2016 recalculated with the 2019 poverty line.")

    # --- E. state household table with labour links
    hs = {(x["state"], x["date"][:4]): x for x in t["hies_state"]}
    states = sorted({k[0] for k in hs})
    ql = [x for x in t["lfs_qtr_state"] if x["date"].startswith(y_last)]
    cs = {}
    for x in t["cpi_2d_state"]:
        if x["division"] == "overall":
            cs.setdefault((x["state"], x["date"][:4]), []).append(x["index"])
    cpa = {k: mean(v) for k, v in cs.items() if len(v) == 12}
    w = {(x["state"], x["date"][:4]): x for x in t["wages_state"] if x["sex"] == "both"}
    srows = []
    sp = {(x["state"], int(x["percentile"])): x["income"] for x in t["hies_state_percentile"] if x["variable"] == "median" and x["date"][:4] == y_last}
    for st in states:
        cur, old = hs[(st, y_last)], hs.get((st, d22))
        u = [x["u_rate"] for x in ql if x["state"] == st]
        row = {"state": st, "year": int(y_last), "income_median": cur["income_median"], "income_mean": cur["income_mean"],
               "expenditure_mean": cur["expenditure_mean"], "spend_share_of_mean_income_pct": r(100 * cur["expenditure_mean"] / cur["income_mean"], 1),
               "monthly_surplus_rm": r(cur["income_mean"] - cur["expenditure_mean"], 0), "gini": cur["gini"], "p90_over_p10": r(sp[(st, 90)] / sp[(st, 10)], 2), "poverty_pct": cur["poverty"],
               "poverty_line_rm": POVERTY_LINE_STATE[st] if y_last == POVERTY_LINE_YEAR else None,
               "u_rate_avg_year": r(mean(u), 2) if u else None, "u_rate_annual": next((x["u_rate"] for x in t["lfs_state_sex"] if x["state"] == st and x["sex"] == "both" and x["date"][:4] == str(y_last)), None),  # same yearly survey file family as the districts
               "survey_wage_median": w[(st, y_last)]["wages_median"] if (st, y_last) in w else None}
        if old and (st, d22) in cpa and (st, y_last) in cpa:
            row["income_median_real_change_2022_latest_pct"] = r(pct(old["income_median"] / cpa[(st, d22)], cur["income_median"] / cpa[(st, y_last)]), 1)
            row["poverty_change_2022_latest_pp"] = r(cur["poverty"] - old["poverty"], 2)
        srows.append(row)
    tables["an_household_state"] = srows
    pl = y_last
    for key, col, unit, fn in (("income_median", "income_median", "RM/month", max), ("poverty", "poverty_pct", "% households", max),
                               ("gini", "gini", "index", max), ("spend_share", "spend_share_of_mean_income_pct", "% of mean income", max)):
        hi_, lo_ = fn(srows, key=lambda x: x[col]), min(srows, key=lambda x: x[col])
        I(f"state.hh.{key}.highest", "households", hi_[col], unit, pl, "hies_state", label=hi_["state"])
        I(f"state.hh.{key}.lowest", "households", lo_[col], unit, pl, "hies_state", label=lo_["state"])
    ok = [x for x in srows if x.get("income_median_real_change_2022_latest_pct") is not None]
    x = max(ok, key=lambda z: z["income_median_real_change_2022_latest_pct"])
    I("state.hh.real_income_change.highest", "households", x["income_median_real_change_2022_latest_pct"], "%", f"2022..{y_last}", "hies_state,cpi_2d_state", label=x["state"],
      note="Two survey points only; survey medians are noisy.")
    x = min(ok, key=lambda z: z["income_median_real_change_2022_latest_pct"])
    I("state.hh.real_income_change.lowest", "households", x["income_median_real_change_2022_latest_pct"], "%", f"2022..{y_last}", "hies_state,cpi_2d_state", label=x["state"])
    I("state.hh.real_income_falling_count", "households", sum(1 for z in ok if z["income_median_real_change_2022_latest_pct"] < 0), "of 16 states",
      f"2022..{y_last}", "hies_state,cpi_2d_state", note="States whose real median household income fell between survey rounds.")

    vars_ = (("poverty_pct", "Poverty"), ("income_median", "Household income (median)"), ("gini", "Gini"), ("u_rate_avg_year", "Unemployment rate"),
             ("survey_wage_median", "Survey median wage"), ("spend_share_of_mean_income_pct", "Spend share"))
    cor = []
    for i, (a, _) in enumerate(vars_):
        for b, _ in vars_[i + 1:]:
            xs = [x[a] for x in srows]
            ys_ = [x[b] for x in srows]
            cor.append({"var_a": a, "var_b": b, **corr_row([x["state"] for x in srows], xs, ys_)})
    tables["an_household_state_correlations"] = cor
    for a, b, key in (("poverty_pct", "u_rate_avg_year", "poverty_vs_unemployment"), ("poverty_pct", "survey_wage_median", "poverty_vs_wage"),
                      ("poverty_pct", "income_median", "poverty_vs_income")):
        c = next(z for z in cor if z["var_a"] == a and z["var_b"] == b)
        I(f"state.corr.{key}", "households", c["spearman"], "rho", y_last, "hies_state,lfs_qtr_state,wages_state",
          note=f"Spearman across {c['n']} states (Pearson {c['pearson']}). Small sample; correlation is not causation.")

    # --- F. districts: poverty and income vs local unemployment
    d_hies = [x for x in t["hies_district"] if x["date"].startswith(y_last)]
    d_lfs = {(x["state"], district_name(x)): x for x in t["lfs_district"] if x["date"].startswith(y_last)}
    joined = []
    for x in d_hies:
        l = d_lfs.get((x["state"], district_name(x)))
        joined.append({"state": x["state"], "district": district_name(x), "year": int(y_last), "income_median": x["income_median"], "income_mean": x["income_mean"],
                       "expenditure_mean": x["expenditure_mean"], "gini": x["gini"], "poverty_pct": x["poverty"],
                       "u_rate": l["u_rate"] if l else None, "lf_k": l["lf"] if l else None})
    tables["an_household_district"] = joined
    n_join = sum(1 for z in joined if z["u_rate"] is not None and (z["lf_k"] or 0) >= MIN_LF_K)
    cover = 100 * sum(1 for z in joined if (z["state"], z["district"]) in d_lfs) / len(joined)
    add("A11", "analysis", "info" if cover >= 70 else "warning", "pass" if cover >= 70 else "warn",
        "District names join between HIES and the labour force survey",
        f"{cover:.0f}% of {len(joined)} HIES districts have a labour-force-survey row; {n_join} have a usable unemployment rate (labour force >= {MIN_LF_K:.0f}k).")
    use = [z for z in joined if z["u_rate"] is not None and (z["lf_k"] or 0) >= MIN_LF_K]
    if len(use) >= 20:
        for a, b, key in (("poverty_pct", "u_rate", "poverty_vs_unemployment"), ("income_median", "u_rate", "income_vs_unemployment")):
            xs, ys_ = [z[a] for z in use], [z[b] for z in use]
            I(f"district.corr.{key}", "households", spearman(xs, ys_), "rho", y_last, "hies_district,lfs_district",
              note=f"Spearman across {len(use)} districts (Pearson {pearson(xs, ys_):.2f}); unemployment from the labour force survey. Correlation is not causation.")
            lo_r, hi_r = fisher_range(spearman(xs, ys_), len(use), 1.06)
            I(f"district.corr.{key}.low", "households", lo_r, "rho", y_last, "hies_district,lfs_district", note=f"Lower end of the approximate 95% range, {len(use)} districts.")
            I(f"district.corr.{key}.high", "households", hi_r, "rho", y_last, "hies_district,lfs_district", note=f"Upper end of the approximate 95% range, {len(use)} districts.")
    ext = []
    for kind, col, rev in (("poorest", "poverty_pct", True), ("richest", "income_median", True), ("lowest_income", "income_median", False)):
        for i, z in enumerate(sorted(joined, key=lambda z: (z[col], z["district"]), reverse=rev)[:10], 1):
            ext.append({"kind": kind, "rank": i, "state": z["state"], "district": z["district"], "income_median": z["income_median"],
                        "poverty_pct": z["poverty_pct"], "gini": z["gini"], "year": z["year"]})
    tables["an_household_district_extremes"] = ext
    po = max(joined, key=lambda z: (z["poverty_pct"], z["district"]))
    lw = min(joined, key=lambda z: (z["income_median"], z["district"]))
    rc = max(joined, key=lambda z: z["income_median"])
    I("district.poverty.highest", "households", po["poverty_pct"], "% households", y_last, "hies_district", label=f"{po['district']} ({po['state']})")
    I("district.income_median.lowest", "households", lw["income_median"], "RM/month", y_last, "hies_district", label=f"{lw['district']} ({lw['state']})")
    I("district.income_median.highest", "households", rc["income_median"], "RM/month", y_last, "hies_district", label=f"{rc['district']} ({rc['state']})")
    I("district.count", "households", len(joined), "districts", y_last, "hies_district")


# One district is spelled several ways across DOSM files and years; one spelling is used here.
DISTRICT_NAMES = {"Larut & Matang": "Larut dan Matang", "Larut Dan Matang": "Larut dan Matang", "S.P. Selatan": "Seberang Perai Selatan", "S.P.Tengah": "Seberang Perai Tengah",
                  "S.P.Utara": "Seberang Perai Utara", "Lubok antu": "Lubok Antu", "Tanjong Manis": "Tanjung Manis", ("Terengganu", "Hulu"): "Hulu Terengganu"}


def district_name(x):
    return DISTRICT_NAMES.get((x["state"], x["district"])) or DISTRICT_NAMES.get(x["district"], x["district"])


def area_income_trends(t, tables, I, add):
    """Household income (after each state's own inflation) and absolute poverty by district and parliamentary seat over the survey years 2019, 2022 and 2024."""
    cs = {}
    for x in t["cpi_2d_state"]:
        if x["division"] == "overall":
            cs.setdefault((x["state"], x["date"][:4]), []).append(x["index"])
    cpi = {k: mean(v) for k, v in cs.items() if len(v) == 12}
    st_i = {(x["state"], x["date"][:4]): x for x in t["hh_income_state"]}
    st_p = {(x["state"], x["date"][:4]): x for x in t["hh_poverty_state"]}
    size = {("parliament", x["state"], x["area"]): x["lf_k"] for x in tables["an_con_parlimen"]}
    size.update({("district", x["state"], x["district"]): x["lf_k"] for x in tables["an_household_district"]})
    rows, moved, outside, worst_inc, worst_pov = [], {}, [], 0.0, 0.0
    for level, col, src in (("parliament", "parlimen", "parlimen"), ("district", "district", "district")):
        name = district_name if level == "district" else (lambda x: x["parlimen"])
        inc = {(x["state"], name(x), x["date"][:4]): x for x in t["hh_income_" + src]}
        pov = {(x["state"], name(x), x["date"][:4]): x["poverty_absolute"] for x in t["hh_poverty_" + src]}
        years = sorted({k[2] for k in inc})
        y0, y1 = years[0], years[-1]
        here = {(s, y): {k[1] for k in inc if k[0] == s and k[2] == y} for s in {k[0] for k in inc} for y in years}
        changed = sorted({s for s, _ in here if here[(s, y0)] and here[(s, y1)] and any(here[(s, y)] != here[(s, y1)] for y in years)})
        moved[level] = changed
        # the areas must reproduce the state figure: inside the range of its areas, and close when weighted by labour force
        for s, y in sorted(here):
            ks = [(s, a, y) for a in sorted(here[(s, y)])]
            if not ks:
                continue
            for vals, whole in (([inc[k]["income_median"] for k in ks], st_i[(s, y)]["income_median"]), ([pov[k] for k in ks], st_p[(s, y)]["poverty_absolute"])):
                if not min(vals) - 0.06 <= whole <= max(vals) + 0.06:
                    outside.append(f"{level} {s} {y}")
            if level == "parliament" and len(ks) > 1:
                w = [size[("parliament", s, k[1])] for k in ks]
                worst_inc = max(worst_inc, abs(100 * (sum(a * inc[k]["income_mean"] for a, k in zip(w, ks)) / sum(w) / st_i[(s, y)]["income_mean"] - 1)))
                worst_pov = max(worst_pov, abs(sum(a * pov[k] for a, k in zip(w, ks)) / sum(w) - st_p[(s, y)]["poverty_absolute"]))
        for s, a in sorted({k[:2] for k in inc if k[2] == y1}):
            have = all((s, a, y) in inc for y in years)
            real = {y: inc[(s, a, y)]["income_median"] * cpi[(s, y1)] / cpi[(s, y)] for y in years if (s, a, y) in inc}
            lf = size.get((level, s, a))
            row = {"level": level, "state": s, "area": a, "first_year": int(y0), "last_year": int(y1)}
            for y in years:
                row[f"income_{y}"] = inc[(s, a, y)]["income_median"] if (s, a, y) in inc else None
            row["income_first_real"] = r(real[y0], 0) if have else None
            row["real_change_pct"] = r(pct(real[y0], real[y1]), 1) if have else None
            for y in years:
                row[f"poverty_{y}"] = pov.get((s, a, y))
            row["poverty_change_pp"] = r(pov[(s, a, y1)] - pov[(s, a, y0)], 1) if have else None
            mid = years[1:-1]
            row["same_direction"] = all((real[mid[0]] - real[y0]) * (real[y1] - real[m]) > 0 for m in mid) if have and mid else None
            row["comparable"] = have and s not in changed
            row["ranked"] = bool(row["comparable"] and lf is not None and lf >= MIN_LF_K)
            rows.append(row)
        rk = [x for x in rows if x["level"] == level and x["ranked"]]
        per, S = f"{y0}..{y1}", f"hh_income_{src},hh_poverty_{src},cpi_2d_state"
        nm = lambda x: f"{x['area']} ({x['state']})"
        I(f"trend.{level}.n", "households", len(rk), "areas", per, S, note=f"Areas comparable in every survey year with a labour force of at least {MIN_LF_K:.0f} thousand.")
        I(f"trend.{level}.income_up_share", "households", 100 * sum(x["real_change_pct"] > 0 for x in rk) / len(rk), "%", per, S, note="Share of ranked areas where median household income rose after the state's own inflation.")
        I(f"trend.{level}.income_change_median", "households", _median([x["real_change_pct"] for x in rk]), "%", per, S, note="Middle area's change in real median household income.")
        I(f"trend.{level}.poverty_down_share", "households", 100 * sum(x["poverty_change_pp"] < 0 for x in rk) / len(rk), "%", per, S)
        I(f"trend.{level}.poverty_up_share", "households", 100 * sum(x["poverty_change_pp"] > 0 for x in rk) / len(rk), "%", per, S)
        I(f"trend.{level}.same_direction_share", "households", 100 * sum(x["same_direction"] for x in rk) / len(rk), "%", per, S, note="Share of ranked areas whose real income moved the same way in both survey intervals.")
        for key, pick, col_ in (("income_rise", max, "real_change_pct"), ("income_fall", min, "real_change_pct"), ("poverty_rise", max, "poverty_change_pp"), ("poverty_fall", min, "poverty_change_pp")):
            b = pick(rk, key=lambda x: (x[col_], x["area"]))
            I(f"trend.{level}.{key}", "households", b[col_], "%" if col_ == "real_change_pct" else "pp", per, S, label=nm(b))
        for y in (y0, y1):
            v = sorted(x[f"income_{y}"] for x in rk)
            cutoff = max(1, len(v) // 10)
            I(f"trend.{level}.gap_{'first' if y == y0 else 'last'}", "households", mean(v[-cutoff:]) / mean(v[:cutoff]), "x", y, S, note="Average median income of the richest tenth of ranked areas divided by the poorest tenth, each year ranked on its own.")
    tables["an_area_income_trend"] = rows
    hd = {(x["state"], district_name(x), x["date"][:4]): x for x in t["hies_district"]}
    di = {(x["state"], district_name(x), x["date"][:4]): x["income_median"] for x in t["hh_income_district"]}
    off = sum(1 for k, x in hd.items() if k in di and abs(di[k] - x["income_median"]) > 0.6)
    n_same = sum(1 for k in hd if k in di)
    bad = outside or off or worst_inc > 4 or worst_pov > 2
    add("A38", "analysis", "warning" if bad else "info", "warn" if bad else "pass", "Local household income and poverty reproduce the state figures",
        f"Seats weighted by labour force come within {worst_inc:.1f}% of state mean income and {worst_pov:.1f} points of state poverty in every survey year (approximate weights). "
        + (f"State figure outside the range of its areas: {', '.join(outside[:5])}. " if outside else "Every state figure lies inside the range of its areas. ")
        + f"{n_same - off} of {n_same} district rows match the separate hies_district table.")
    add("A39", "analysis", "warning" if moved["parliament"] else "info", "warn" if moved["parliament"] else "pass", "Parliamentary seats are the same in every income survey year",
        f"Seat list differs in: {', '.join(moved['parliament'])}." if moved["parliament"] else f"Same {sum(x['level'] == 'parliament' for x in rows)} seats in every survey year.")
    add("A40", "analysis", "warning" if moved["district"] else "info", "warn" if moved["district"] else "pass", "District lists change between income survey years",
        f"New districts appear in {', '.join(moved['district'])}, so an old district there may now cover a smaller area. The files do not say which ones, so no district of these states is ranked by change; seats are used instead."
        if moved["district"] else "Same districts in every survey year.")
    I("trend.district.changed_states", "households", len(moved["district"]), "states", "", "hh_income_district", label=", ".join(moved["district"]))


def rows_by(rows, year, col):
    return next(x[col] for x in rows if x["year"] == year)


# ----------------------------------------------------------------------------- 14. population, GDP, labour share, leading indicators
def ols(xs, ys):
    """Simple least squares y = a + b x. Returns (slope, intercept, r2, n)."""
    n = len(xs)
    mx, my = mean(xs), mean(ys)
    sxx = sum((x - mx) ** 2 for x in xs)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    b = sxy / sxx
    a = my - b * mx
    ss_tot = sum((y - my) ** 2 for y in ys)
    ss_res = sum((y - (a + b * x)) ** 2 for x, y in zip(xs, ys))
    return b, a, (1 - ss_res / ss_tot if ss_tot else float("nan")), n


def macro_links(t, tables, I, add):
    # ---------- A. population structure and the labour-force denominator
    pop = {}
    for x in t["population_malaysia"]:
        pop[(x["date"][:4], x["sex"], x["age"], x["ethnicity"])] = x["population"]
    years = sorted({k[0] for k in pop})
    a014, a1564 = ["0-4", "5-9", "10-14"], ["15-19", "20-24", "25-29", "30-34", "35-39", "40-44", "45-49", "50-54", "55-59", "60-64"]

    def grp(y, ages, eth="overall", sex="both"):
        vals = [pop.get((y, sex, a, eth)) for a in ages]
        return sum(vals) if all(v is not None for v in vals) else None

    rows = []
    for y in years:
        tot, k014, k1564 = pop.get((y, "both", "overall", "overall")), grp(y, a014), grp(y, a1564)
        if None in (tot, k014, k1564):
            continue
        k65 = tot - k014 - k1564
        nc_tot, nc1564 = pop.get((y, "both", "overall", "other_noncitizen")), grp(y, a1564, "other_noncitizen")
        rows.append({"year": int(y), "total_k": tot, "age_0_14_k": r(k014, 1), "age_15_64_k": r(k1564, 1), "age_65_plus_k": r(k65, 1),
                     "share_15_64_pct": r(100 * k1564 / tot, 2), "share_65_plus_pct": r(100 * k65 / tot, 2), "share_0_14_pct": r(100 * k014 / tot, 2),
                     "old_age_dependency_pct": r(100 * k65 / k1564, 2),
                     "noncitizen_total_k": nc_tot, "noncitizen_15_64_k": r(nc1564, 1) if nc1564 is not None else None,
                     "noncitizen_share_of_15_64_pct": r(100 * nc1564 / k1564, 2) if nc1564 is not None else None})
    tables["an_population_structure"] = rows
    first, last = rows[0], rows[-1]
    ly = str(last["year"])
    S = "population_malaysia"
    I("pop.total.latest", "demography", last["total_k"], "k", ly, S)
    I("pop.age_15_64.latest", "demography", last["age_15_64_k"], "k", ly, S)
    I("pop.share_15_64.latest", "demography", last["share_15_64_pct"], "%", ly, S)
    pk = max(rows, key=lambda x: x["share_15_64_pct"])
    I("pop.share_15_64.peak", "demography", pk["share_15_64_pct"], "%", str(pk["year"]), S,
      note="Year the working-age share of the population peaked within the published series (an interior peak means the share is already falling).")
    I("pop.share_65_plus.latest", "demography", last["share_65_plus_pct"], "%", ly, S)
    r10 = next(x for x in rows if x["year"] == 2010)
    I("pop.share_65_plus.2010", "demography", r10["share_65_plus_pct"], "%", "2010", S)
    I("pop.old_age_dependency.latest", "demography", last["old_age_dependency_pct"], "%", ly, S, note="People 65+ per 100 aged 15-64.")
    I("pop.old_age_dependency.2010", "demography", r10["old_age_dependency_pct"], "%", "2010", S)
    I("pop.age_15_64.cagr_since_2010", "demography", cagr(r10["age_15_64_k"], last["age_15_64_k"], last["year"] - 2010), "%/yr", f"2010..{ly}", S)
    I("pop.age_65_plus.cagr_since_2010", "demography", cagr(r10["age_65_plus_k"], last["age_65_plus_k"], last["year"] - 2010), "%/yr", f"2010..{ly}", S)
    if last["noncitizen_share_of_15_64_pct"] is not None and r10["noncitizen_share_of_15_64_pct"] is not None:
        I("pop.noncitizen_share_15_64.latest", "demography", last["noncitizen_share_of_15_64_pct"], "%", ly, S,
          note="Non-citizens as a share of the 15-64 population (DOSM population estimates).")
        I("pop.noncitizen_share_15_64.2010", "demography", r10["noncitizen_share_of_15_64_pct"], "%", "2010", S)

    # how fast the working-age population grows: every year, the first five years from 2010 and the latest two
    wa = {x["year"]: x for x in rows}
    citizens = lambda y: wa[y]["age_15_64_k"] - wa[y]["noncitizen_15_64_k"]
    tables["an_working_age_growth"] = [{"year": y, "working_age_growth_pct": r(pct(wa[y - 1]["age_15_64_k"], wa[y]["age_15_64_k"]), 2),
                                        "citizens_growth_pct": r(pct(citizens(y - 1), citizens(y)), 2)} for y in sorted(wa) if y > 2010]
    for tag, a, b in (("early", 2010, 2015), ("latest", last["year"] - 2, last["year"])):
        I(f"pop.working_age.cagr_{tag}", "demography", cagr(wa[a]["age_15_64_k"], wa[b]["age_15_64_k"], b - a), "%/yr", f"{a}..{b}", S)
        I(f"pop.working_age_citizens.cagr_{tag}", "demography", cagr(citizens(a), citizens(b), b - a), "%/yr", f"{a}..{b}", S, note="Citizens only, so changes in the number of non-citizens do not move it.")
    nc65 = last["noncitizen_total_k"] - grp(ly, a014, "other_noncitizen") - last["noncitizen_15_64_k"]
    I("pop.share_65_plus_citizens.latest", "demography", 100 * (last["age_65_plus_k"] - nc65) / (last["total_k"] - last["noncitizen_total_k"]), "%", ly, S, note="Citizens only.")
    I("pop.noncitizen_share.latest", "demography", 100 * last["noncitizen_total_k"] / last["total_k"], "%", ly, S)
    I("pop.children_0_14.latest", "demography", last["age_0_14_k"], "k", ly, S)
    I("pop.children_0_14.2010", "demography", r10["age_0_14_k"], "k", "2010", S)

    # LFS working-age population vs population aged 15-64
    lfy = {x["date"][:4]: x for x in t["lfs_year"]}
    pm = {}
    for x in t["lfs_month"]:
        pm.setdefault(x["date"][:4], []).append(x["lf"] + x["lf_outside"])
    rec = []
    for x in rows:
        y = str(x["year"])
        if y in lfy:
            wap = lfy[y]["lf"] + lfy[y]["lf_outside"]
            row = {"year": x["year"], "lfs_annual_wap_k": r(wap, 1), "population_15_64_k": x["age_15_64_k"], "ratio": r(wap / x["age_15_64_k"], 4)}
            if y in pm and len(pm[y]) == 12:
                row["lfs_monthly_avg_wap_k"] = r(mean(pm[y]), 1)
                row["ratio_monthly"] = r(mean(pm[y]) / x["age_15_64_k"], 4)
            qs = [q for q in t["lfs_qtr"] if q["date"].startswith(y)]
            if len(qs) == 4:
                row["lfs_quarterly_avg_wap_k"] = r(mean(q["lf"] + q["lf_outside"] for q in qs), 1)
                row["ratio_quarterly"] = r(mean(q["lf"] + q["lf_outside"] for q in qs) / x["age_15_64_k"], 4)
            rec.append(row)
    tables["an_wap_reconciliation"] = rec
    l = rec[-1]
    I("pop.lfs_wap_over_population.latest", "demography", l["ratio"], "ratio", str(l["year"]), "lfs_year,population_malaysia",
      note="LFS working-age population (labour force + outside) divided by population aged 15-64. Below 1 = LFS covers fewer people than the population estimate.")
    lo, hi = min(rec, key=lambda z: z["ratio"]), max(rec, key=lambda z: z["ratio"])
    I("pop.lfs_wap_over_population.min", "demography", lo["ratio"], "ratio", str(lo["year"]), "lfs_year,population_malaysia")
    I("pop.lfs_wap_over_population.max", "demography", hi["ratio"], "ratio", str(hi["year"]), "lfs_year,population_malaysia")
    dev = max(abs(z["ratio"] - 1) for z in rec if z["year"] >= 2010)
    add("A12", "analysis", "info" if dev <= 0.05 else "warning", "pass" if dev <= 0.05 else "warn",
        "Annual LFS working-age population matches the population aged 15-64 (2010 onwards)",
        f"Ratio ranges {min(z['ratio'] for z in rec if z['year'] >= 2010):.3f} to {max(z['ratio'] for z in rec if z['year'] >= 2010):.3f} (largest gap {100 * dev:.1f}%): "
        "the annual survey table is effectively benchmarked to the population estimate.")
    mon = [z for z in rec if "ratio_monthly" in z]
    mx = max(mon, key=lambda z: z["ratio_monthly"])
    I("pop.monthly_wap_over_population.max", "demography", mx["ratio_monthly"], "ratio", str(mx["year"]), "lfs_month,population_malaysia",
      note="Average monthly-series working-age population / population aged 15-64. Above 1 means the monthly series covers more people than the population estimate.")
    I("pop.monthly_wap_over_population.latest", "demography", mon[-1]["ratio_monthly"], "ratio", str(mon[-1]["year"]), "lfs_month,population_malaysia")
    qmax = max((z for z in rec if "ratio_quarterly" in z and z["year"] >= 2010), key=lambda z: abs(z["ratio_quarterly"] - 1))
    I("pop.quarterly_wap_over_population.max_gap", "demography", qmax["ratio_quarterly"], "ratio", str(qmax["year"]), "lfs_qtr,population_malaysia")
    big = mx["ratio_monthly"] - 1 > 0.03
    add("A16", "analysis", "warning" if big else "info", "warn" if big else "pass",
        "Monthly and quarterly LFS levels run above the population base that the annual table matches",
        f"Working-age population versus the population estimate (15-64): annual table within {100 * dev:.1f}% in every year since 2010; "
        f"quarterly peaks {100 * (qmax['ratio_quarterly'] - 1):+.1f}% in {qmax['year']}; monthly peaks {100 * (mx['ratio_monthly'] - 1):+.1f}% in {mx['year']} "
        f"(latest {mon[-1]['year']}: {100 * (mon[-1]['ratio_monthly'] - 1):+.1f}%). The gaps peak in the same years as checks D07-D09 (2020-2023), so the level gap between the "
        "series is probably a population-weighting vintage effect (hypothesis, not confirmed by DOSM). Take RATES from the monthly series; take LEVELS "
        "(labour force, employed, unemployed) from the annual table where possible, otherwise quarterly, and never mix frequencies on one chart.")

    # LF growth = population growth + participation change (log decomposition; the population base appears to change in 2020, check A35)
    y0, y1 = "2010", max(lfy)
    if y0 in lfy and y1 in lfy:
        w0, w1 = lfy[y0]["lf"] + lfy[y0]["lf_outside"], lfy[y1]["lf"] + lfy[y1]["lf_outside"]
        lg = math.log(lfy[y1]["lf"] / lfy[y0]["lf"])
        wg = math.log(w1 / w0)
        pg = math.log((lfy[y1]["lf"] / w1) / (lfy[y0]["lf"] / w0))
        dec = [{"from": y0, "to": y1, "labour_force_log_growth_pct": r(100 * lg, 2), "working_age_pop_log_growth_pct": r(100 * wg, 2),
                "participation_log_change_pct": r(100 * pg, 2), "pop_share_of_growth_pct": r(100 * wg / lg, 1)}]
        tables["an_labour_force_growth_decomposition"] = dec
        I("pop.lf_growth.from_population_pct", "demography", 100 * wg / lg, "%", f"{y0}..{y1}", "lfs_year",
          note="Share of labour-force growth explained by growth in the working-age population (log decomposition); the rest is participation. The annual series appears to change its population base in 2020 (check A35), so the split is approximate.")
        I("pop.lf_growth.cagr", "demography", cagr(lfy[y0]["lf"], lfy[y1]["lf"], int(y1) - int(y0)), "%/yr", f"{y0}..{y1}", "lfs_year")
        I("pop.wap_growth.cagr", "demography", cagr(w0, w1, int(y1) - int(y0)), "%/yr", f"{y0}..{y1}", "lfs_year")

    # ---------- B. GDP and jobs (quarterly)
    gq = {}
    for x in t["gdp_qtr_real"]:
        gq.setdefault(x["series"], {})[x["date"]] = x["value"]
    lq = {x["date"]: x for x in t["lfs_qtr"]}
    qrows = []
    for d in sorted(gq["growth_yoy"]):
        d0 = add_year(d, -1)
        if d in lq and d0 in lq:
            qrows.append({"date": d, "gdp_yoy_pct": gq["growth_yoy"][d], "employed_yoy_pct": r(pct(lq[d0]["lf_employed"], lq[d]["lf_employed"]), 2),
                          "u_rate": lq[d]["u_rate"], "u_rate_yoy_pp": r(lq[d]["u_rate"] - lq[d0]["u_rate"], 2),
                          "lf_yoy_pct": r(pct(lq[d0]["lf"], lq[d]["lf"]), 2)})
    tables["an_gdp_employment_qtr"] = qrows

    def normal(x):  # periods outside the COVID shock (2020Q1 to 2021Q4 and their year-ago comparisons)
        return not ("2020-01-01" <= x["date"] <= "2022-10-01")

    nrm = [x for x in qrows if normal(x)]
    b, a, r2, n = ols([x["gdp_yoy_pct"] for x in nrm], [x["u_rate_yoy_pp"] for x in nrm])
    S = "gdp_qtr_real,lfs_qtr"
    I("gdp.okun.slope", "macro", b, "pp per 1pp GDP growth", f"{nrm[0]['date'][:4]}..{nrm[-1]['date'][:4]} excl. 2020-22", S,
      note=f"OLS of year-on-year change in the unemployment rate on year-on-year real GDP growth, n={n}, R2={r2:.2f}. Descriptive only; small sample, one country, and unemployment barely moves in this period.")
    I("gdp.okun.r2", "macro", r2, "R2", "", S)
    nrj = [x for x in nrm if x["date"][:4] != str(SHORT_BASE_YEAR)]  # head counts in that year are compared with the old population base (check A35)
    b2, a2, r22, n2 = ols([x["gdp_yoy_pct"] for x in nrj], [x["employed_yoy_pct"] for x in nrj])
    I("gdp.employment_response.slope", "macro", b2, "pp employment growth per 1pp GDP growth", f"excl. 2020-22 and {SHORT_BASE_YEAR}", S,
      note=f"OLS of employed growth on GDP growth, n={n2}, R2={r22:.2f}. Not a causal elasticity.")
    I("gdp.employment_response.r2", "macro", r22, "R2", "", S)
    ql = qrows[-1]
    I("gdp.yoy.latest", "macro", ql["gdp_yoy_pct"], "%", ym(ql["date"]), "gdp_qtr_real")
    I("gdp.employed_yoy.latest", "macro", ql["employed_yoy_pct"], "%", ym(ql["date"]), "lfs_qtr")
    now, ago = lq[ql["date"]], lq[add_year(ql["date"], -1)]
    I("gdp.jobs_added.latest", "macro", now["lf_employed"] - ago["lf_employed"], "k", ym(ql["date"]), "lfs_qtr", note="People in work, change from the same quarter a year earlier.")
    I("gdp.lf_added.latest", "macro", now["lf"] - ago["lf"], "k", ym(ql["date"]), "lfs_qtr", note="Labour force, change from the same quarter a year earlier.")
    I("gdp.u_rate.latest", "macro", now["u_rate"], "%", ym(ql["date"]), "lfs_qtr")
    I("gdp.u_rate.year_ago", "macro", ago["u_rate"], "%", ym(add_year(ql["date"], -1)), "lfs_qtr")
    cov = [x for x in qrows if "2020-01-01" <= x["date"] <= "2021-10-01"]
    worst = min(cov, key=lambda x: x["gdp_yoy_pct"])
    I("gdp.covid.worst_yoy", "macro", worst["gdp_yoy_pct"], "%", ym(worst["date"]), "gdp_qtr_real")
    I("gdp.covid.employed_yoy_at_worst", "macro", worst["employed_yoy_pct"], "%", ym(worst["date"]), "lfs_qtr",
      note="Employment fell far less than GDP in the worst quarter (wage subsidy period); compare with gdp.covid.worst_yoy.")
    I("gdp.covid.u_rate_yoy_at_worst", "macro", worst["u_rate_yoy_pp"], "pp", ym(worst["date"]), "lfs_qtr")

    # ---------- C. State GDP vs state jobs
    sg = {}
    for x in t["gdp_state_real_supply"]:
        if x["series"] == "abs" and x["sector"] == "p0":
            sg[(x["state"], x["date"][:4])] = x["value"]
    lse = {(x["state"], x["date"][:4]): x for x in t["lfs_state_sex"] if x["sex"] == "both"}
    all_states = sorted({k[0] for k in sg if k[0] != "Supra"})
    y1 = min(max(k[1] for k in sg), max(k[1] for k in lse))  # the latest year in both files
    short = [s for s in all_states if (s, "2015") not in sg or (s, y1) not in sg]
    states = [s for s in all_states if s not in short]
    miss = [s for s in states if (s, "2015") not in lse or (s, y1) not in lse]
    add("A13", "analysis", "error" if miss else "info", "fail" if miss else "pass", "State GDP joins with state employment",
        f"Missing employment: {miss}" if miss else f"{len(states)} states matched (Supra, offshore/unallocated GDP, excluded).")
    add("A15", "analysis", "warning" if short else "info", "warn" if short else "pass", f"State GDP is published for the full 2015-{y1} window",
        (f"Excluded for lack of data: {', '.join(short)} (GDP series starts "
         f"{min(k[1] for k in sg if k[0] in short)}). Before that its output is probably inside another state (not verified), so the other states' 2015-{y1} growth may carry a boundary effect."
         if short else "All states complete."))
    sgr = []
    rw = {z["state"]: z for z in tables.get("an_state_real_growth", [])}
    for s in states:
        g = cagr(sg[(s, "2015")], sg[(s, y1)], int(y1) - 2015)
        # the annual state series changes its population base in 2020 (check A35), so the step into 2020 is left out of both growth rates
        steps = [y for y in range(2016, int(y1) + 1) if y != ANNUAL_BASE_YEAR]
        same = lambda get: 100 * (math.exp(mean(math.log(get(str(y)) / get(str(y - 1))) for y in steps)) - 1)
        e, gs = same(lambda y: lse[(s, y)]["lf_employed"]), same(lambda y: sg[(s, y)])
        row = {"state": s, "gdp_cagr_pct": r(g, 2), "gdp_growth_same_years_pct": r(gs, 2), "employed_cagr_pct": r(e, 2), "gdp_minus_employed_pp": r(gs - e, 2),
               "gdp_per_employed_rm": r(sg[(s, y1)] * 1e6 / (lse[(s, y1)]["lf_employed"] * 1e3), 0),
               "gdp_rm_mil": r(sg[(s, y1)], 0)}
        if s in rw:
            row["real_wage_cagr_robust_pct"] = rw[s]["real_median_cagr_robust_pct"]
        sgr.append(row)
    tables["an_state_gdp_jobs"] = sgr
    S = "gdp_state_real_supply,lfs_state_sex"
    pr = f"2015..{y1}"
    hi = max(sgr, key=lambda z: z["gdp_cagr_pct"])
    lo = min(sgr, key=lambda z: z["gdp_cagr_pct"])
    I("state.gdp.cagr.highest", "macro", hi["gdp_cagr_pct"], "%/yr", pr, S, label=hi["state"])
    I("state.gdp.cagr.lowest", "macro", lo["gdp_cagr_pct"], "%/yr", pr, S, label=lo["state"])
    hi = max(sgr, key=lambda z: z["gdp_minus_employed_pp"])
    I("state.gdp_minus_employed.highest", "macro", hi["gdp_minus_employed_pp"], "pp/yr", pr, S, label=hi["state"],
      note=f"Average of yearly growth 2015-{y1} without the step from {ANNUAL_BASE_YEAR - 1} to {ANNUAL_BASE_YEAR}, where the population base changes (check A35). Real GDP growth minus employment growth: output growth not matched by more jobs (productivity-led or capital-intensive growth).")
    lo = min(sgr, key=lambda z: z["gdp_minus_employed_pp"])
    I("state.gdp_minus_employed.lowest", "macro", lo["gdp_minus_employed_pp"], "pp/yr", pr, S, label=lo["state"])
    ok = [z for z in sgr if "real_wage_cagr_robust_pct" in z]
    if len(ok) >= 10:
        I("state.corr.gdp_growth_vs_real_wage_growth", "macro", spearman([z["gdp_cagr_pct"] for z in ok], [z["real_wage_cagr_robust_pct"] for z in ok]), "rho", pr,
          "gdp_state_real_supply,wages_state,cpi_2d_state", note=f"Spearman across {len(ok)} states. Small sample; correlation is not causation.")

    # ---------- D. labour share of income and compensation per worker (nominal vs nominal)
    gi = {}
    for x in t["gdp_annual_nominal_income"]:
        if x["series"] == "abs":
            gi.setdefault(x["date"][:4], {})[x["component"]] = x["value"]
    emp = {x["date"][:4]: x["employment"] for x in t["productivity_annual"] if x["sector"] == "p0" and x["series"] == "abs"}
    wsv = {x["date"][:4]: x for x in t["wages_state"] if x["state"] == "Malaysia" and x["sex"] == "both"}
    lrows = []
    for y in sorted(gi):
        g = gi[y]
        row = {"year": int(y), "gdp_rm_mil": g["i0"], "coe_rm_mil": g["i1"], "gos_rm_mil": g["i2"], "net_taxes_rm_mil": g["i3"],
               "labour_share_pct": r(100 * g["i1"] / g["i0"], 2), "operating_surplus_share_pct": r(100 * g["i2"] / g["i0"], 2),
               "net_taxes_share_pct": r(100 * g["i3"] / g["i0"], 2)}
        if y in emp:
            row["employment_k"] = emp[y]
            row["coe_per_worker_rm"] = r(g["i1"] * 1e6 / (emp[y] * 1e3), 0)
            row["gdp_per_worker_nominal_rm"] = r(g["i0"] * 1e6 / (emp[y] * 1e3), 0)
        if y in wsv:
            row["survey_median_wage_x12_rm"] = wsv[y]["wages_median"] * 12
            row["survey_mean_wage_x12_rm"] = wsv[y]["wages_mean"] * 12
        lrows.append(row)
    tables["an_labour_share"] = lrows
    bad = [z["year"] for z in lrows if not 0 < z["labour_share_pct"] < 100]
    add("A14", "analysis", "error" if bad else "info", "fail" if bad else "pass", "Labour share of GDP is between 0 and 100% in every year",
        f"Invalid years: {bad}" if bad else f"{len(lrows)} years.")
    a, l = lrows[0], lrows[-1]
    S = "gdp_annual_nominal_income"
    I("labour_share.latest", "macro", l["labour_share_pct"], "% of GDP", str(l["year"]), S,
      note="Compensation of employees / GDP at purchasers' prices. Self-employed income sits in operating surplus, so this understates the total labour share (not verified in DOSM notes).")
    I("labour_share.first", "macro", a["labour_share_pct"], "% of GDP", str(a["year"]), S)
    pk = max(lrows, key=lambda z: z["labour_share_pct"])
    tr = min(lrows, key=lambda z: z["labour_share_pct"])
    I("labour_share.peak", "macro", pk["labour_share_pct"], "% of GDP", str(pk["year"]), S)
    I("labour_share.trough", "macro", tr["labour_share_pct"], "% of GDP", str(tr["year"]), S)
    I("labour_share.operating_surplus.latest", "macro", l["operating_surplus_share_pct"], "% of GDP", str(l["year"]), S)
    I("labour_share.coe.cagr", "macro", cagr(a["coe_rm_mil"], l["coe_rm_mil"], l["year"] - a["year"]), "%/yr", f"{a['year']}..{l['year']}", S)
    I("labour_share.gdp.cagr", "macro", cagr(a["gdp_rm_mil"], l["gdp_rm_mil"], l["year"] - a["year"]), "%/yr", f"{a['year']}..{l['year']}", S)
    pw = [z for z in lrows if "coe_per_worker_rm" in z]
    p0, p1 = pw[0], pw[-1]
    n_ = p1["year"] - p0["year"]
    pper = f"{p0['year']}..{p1['year']}"
    S2 = "gdp_annual_nominal_income,productivity_annual"
    I("coe_per_worker.cagr", "macro", cagr(p0["coe_per_worker_rm"], p1["coe_per_worker_rm"], n_), "%/yr", pper, S2,
      note="Nominal compensation of employees per worker, from national accounts.")
    I("gdp_per_worker_nominal.cagr", "macro", cagr(p0["gdp_per_worker_nominal_rm"], p1["gdp_per_worker_nominal_rm"], n_), "%/yr", pper, S2,
      note="Nominal GDP per worker. Compared with coe_per_worker this is like-for-like (both nominal), unlike the real-wage vs constant-price productivity comparison.")
    I("coe_per_worker.latest", "macro", p1["coe_per_worker_rm"], "RM/yr", str(p1["year"]), S2)
    I("macro.median_wage_x12_over_coe_per_worker", "macro", p1["survey_median_wage_x12_rm"] / p1["coe_per_worker_rm"], "x", str(p1["year"]), "wages_state,gdp_annual_nominal_income",
      note="Annualised survey median wage / national-accounts compensation per worker. Compensation includes employer contributions, bonuses and covers all employed, so it is higher than a median wage.")
    I("macro.mean_wage_x12_over_coe_per_worker", "macro", p1["survey_mean_wage_x12_rm"] / p1["coe_per_worker_rm"], "x", str(p1["year"]), "wages_state,gdp_annual_nominal_income")
    nom = [z for z in pw if z["year"] in (p0["year"], p1["year"])]
    I("macro.median_wage.cagr_same_period", "macro", cagr(wsv[str(p0["year"])]["wages_median"], wsv[str(p1["year"])]["wages_median"], n_), "%/yr", pper, "wages_state")

    # ---------- E. leading indicators vs unemployment
    mei = {x["date"]: x for x in t["mei"]}
    usa = {x["date"]: x["u_rate"] for x in t["lfs_month_sa"]}
    mdates = sorted(mei)
    lead_yoy = {d: 100 * (mei[d]["leading"] / mei[add_months(d, -12)]["leading"] - 1) for d in mdates if add_months(d, -12) in mei}
    du12 = {d: usa[d] - usa[add_months(d, -12)] for d in usa if add_months(d, -12) in usa}
    cov = lambda d: "2020-03-01" <= d <= "2021-12-01"
    lag_rows = []
    for L in (0, 3, 6, 9, 12):
        pairs = [(lead_yoy[d], du12[add_months(d, L)]) for d in sorted(lead_yoy) if add_months(d, L) in du12 and d >= "2011-01-01"]
        ex = [(x, y) for (x, y), d in zip(pairs, [d for d in sorted(lead_yoy) if add_months(d, L) in du12 and d >= "2011-01-01"])
              if not cov(d) and not cov(add_months(d, L))]
        lag_rows.append({"lead_months": L, "corr_all": r(pearson([p[0] for p in pairs], [p[1] for p in pairs]), 3), "n_all": len(pairs),
                         "corr_ex_covid": r(pearson([p[0] for p in ex], [p[1] for p in ex]), 3), "n_ex_covid": len(ex)})
    tables["an_leading_vs_unemployment"] = lag_rows
    best = max(lag_rows, key=lambda z: abs(z["corr_ex_covid"]))
    I("mei.best_lead_months", "macro", best["lead_months"], "months", "2011..latest excl. 2020-03..2021-12", "mei,lfs_month_sa",
      note=f"Lead (months) at which the leading index's year-on-year change correlates most strongly with the later 12-month change in the SA unemployment rate: r={best['corr_ex_covid']}, n={best['n_ex_covid']}. Descriptive; not a forecasting model.")
    I("mei.best_lead_corr", "macro", best["corr_ex_covid"], "r", "", "mei,lfs_month_sa")
    lm = mdates[-1]
    I("mei.leading_yoy.latest", "macro", lead_yoy[lm], "%", ym(lm), "mei")
    I("mei.leading_diffusion.latest", "macro", mei[lm]["leading_diffusion"], "index", ym(lm), "mei",
      note="Diffusion index: share of leading components rising; above 50 means most are rising (common convention, not verified in DOSM notes).")
    I("mei.coincident_diffusion.latest", "macro", mei[lm]["coincident_diffusion"], "index", ym(lm), "mei")
    ly = [lead_yoy[d] for d in mdates[-6:] if d in lead_yoy]
    I("mei.leading_yoy.avg_last6", "macro", mean(ly), "%", f"{ym(mdates[-6])}..{ym(lm)}", "mei")


# ----------------------------------------------------------------------------- 9c. mean versus median pay
def mean_median(t, tables, I, add):
    """Household-survey pay (wages_*): how far the mean sits above the median, over time, by group, by state and by sex.
    The mean is pulled up by high earners; a rising ratio means the top is pulling away from the middle (a description, not a cause)."""
    ws = {x["date"]: x for x in t["wages_state"] if x["state"] == "Malaysia" and x["sex"] == "both"}
    real = {x["date"]: x for x in tables["an_real_wage_compare"]}
    dates = sorted(ws)
    rows = []
    for i, d in enumerate(dates):
        w, p = ws[d], ws[dates[i - 1]] if i else None
        rl = real.get(d)
        rows.append({"date": d, "median": w["wages_median"], "mean": w["wages_mean"], "gap_rm": w["wages_mean"] - w["wages_median"],
                     "ratio": r(w["wages_mean"] / w["wages_median"], 3),
                     "median_yoy_pct": r(pct(p["wages_median"], w["wages_median"]), 2) if p else None,
                     "mean_yoy_pct": r(pct(p["wages_mean"], w["wages_mean"]), 2) if p else None,
                     "real_median_cpi_2010rm": rl["real_median_cpi_2010rm"] if rl else None,
                     "real_mean_cpi_2010rm": rl["real_mean_cpi_2010rm"] if rl else None,
                     "real_gap_2010rm": r(rl["real_mean_cpi_2010rm"] - rl["real_median_cpi_2010rm"], 1) if rl else None})
    tables["an_mean_median_trend"] = rows
    a, b = rows[0], rows[-1]
    n = yr(b["date"]) - yr(a["date"])
    S, per = "wages_state,cpi_2d_annual", f"{yr(a['date'])}..{yr(b['date'])}"
    I("mm.ratio.latest", "mean_median", b["ratio"], "x", b["date"][:4], "wages_state")
    I("mm.ratio.first", "mean_median", a["ratio"], "x", a["date"][:4], "wages_state")
    pk, lo = max(rows, key=lambda x: x["ratio"]), min(rows, key=lambda x: x["ratio"])
    I("mm.ratio.peak", "mean_median", pk["ratio"], "x", pk["date"][:4], "wages_state")
    I("mm.ratio.lowest", "mean_median", lo["ratio"], "x", lo["date"][:4], "wages_state")
    I("mm.ratio.years", "mean_median", len(rows) - 1, "years", per, "wages_state", note="Year-on-year steps in the series.")
    I("mm.ratio.rose_years", "mean_median", sum(1 for i in range(1, len(rows)) if rows[i]["ratio"] > rows[i - 1]["ratio"]), "years", per, "wages_state",
      note="Years in which the mean grew faster than the median.")
    I("mm.gap_rm.latest", "mean_median", b["gap_rm"], "RM", b["date"][:4], "wages_state")
    I("mm.gap_rm.first", "mean_median", a["gap_rm"], "RM", a["date"][:4], "wages_state")
    I("mm.mean.cagr", "mean_median", cagr(a["mean"], b["mean"], n), "%/yr", per, "wages_state")
    I("mm.median.cagr", "mean_median", cagr(a["median"], b["median"], n), "%/yr", per, "wages_state")
    I("mm.cagr_gap_pp", "mean_median", cagr(a["mean"], b["mean"], n) - cagr(a["median"], b["median"], n), "pp", per, "wages_state",
      note="Mean growth minus median growth, per year; positive = the mean grew faster.")
    wm = min(rows[1:], key=lambda x: x["mean_yoy_pct"])
    wd = min(rows[1:], key=lambda x: x["median_yoy_pct"])
    I("mm.mean.weakest_yoy", "mean_median", wm["mean_yoy_pct"], "%", wm["date"][:4], "wages_state")
    I("mm.median.weakest_yoy", "mean_median", wd["median_yoy_pct"], "%", wd["date"][:4], "wages_state")
    ra, rb = next((x for x in rows if x["real_gap_2010rm"] is not None), None), next((x for x in reversed(rows) if x["real_gap_2010rm"] is not None), None)
    if ra and rb:
        I("mm.real_gap.first", "mean_median", ra["real_gap_2010rm"], "RM", ra["date"][:4], S, note="Mean minus median pay at 2010 prices (overall CPI).")
        I("mm.real_gap.latest", "mean_median", rb["real_gap_2010rm"], "RM", rb["date"][:4], S)

    # --- by group, latest year against the first year of the same table
    dims = (("age", "wages_age", "age"), ("education", "wages_education", "education"), ("certificate", "wages_certificate", "certificate"),
            ("ethnicity", "wages_ethnicity", "ethnicity"), ("industry", "wages_industry", "section"),
            ("occupation", "wages_occupation", "occupation"), ("sector", "wages_sector", "sector"),
            ("skill", "wages_skill", "skill"), ("strata", "wages_strata", "strata"))
    groups, oddities = [], []
    for dim, name, col in dims:
        d1, d0 = max(x["date"] for x in t[name]), min(x["date"] for x in t[name])
        cur = {x[col]: x for x in t[name] if x["date"] == d1 and x["sex"] == "both" and x[col] != "overall"}
        old = {x[col]: x for x in t[name] if x["date"] == d0 and x["sex"] == "both" and x[col] != "overall"}
        for cat in sorted(cur):
            c = cur[cat]
            if not (c["wages_median"] and c["wages_mean"]):
                continue
            o = old.get(cat)
            first = r(o["wages_mean"] / o["wages_median"], 3) if o and o["wages_median"] and o["wages_mean"] else None
            row = {"dimension": dim, "category": MSIC.get(cat, cat) if dim == "industry" else cat, "date": d1, "recipients_k": c["recipients"],
                   "median": c["wages_median"], "mean": c["wages_mean"], "gap_rm": c["wages_mean"] - c["wages_median"],
                   "ratio": r(c["wages_mean"] / c["wages_median"], 3), "ratio_first": first, "first_date": d0 if first else None,
                   "ratio_change": r(c["wages_mean"] / c["wages_median"] - first, 3) if first else None}
            groups.append(row)
            if c["wages_mean"] < c["wages_median"]:
                oddities.append(f"{dim}/{cat}")
    tables["an_mean_median_groups"] = groups
    hi, lw = max(groups, key=lambda x: x["ratio"]), min(groups, key=lambda x: x["ratio"])
    gd = groups[0]["date"][:4]
    I("mm.groups.n", "mean_median", len(groups), "groups", gd, "wages_*")
    I("mm.groups.ratio_highest", "mean_median", hi["ratio"], "x", gd, "wages_*", label=f"{hi['dimension']}/{hi['category']}")
    I("mm.groups.ratio_lowest", "mean_median", lw["ratio"], "x", gd, "wages_*", label=f"{lw['dimension']}/{lw['category']}")
    I("mm.groups.share_mean_above_median", "mean_median", 100 * sum(1 for x in groups if x["mean"] > x["median"]) / len(groups), "%", gd, "wages_*")
    cmp = [x for x in groups if x["ratio_change"] is not None]
    I("mm.groups.share_wider_than_first", "mean_median", 100 * sum(1 for x in cmp if x["ratio_change"] > 0) / len(cmp), "%", gd, "wages_*",
      note="Share of groups whose mean-to-median ratio is higher than in the first year of their table.")
    for dim in ("education", "occupation", "industry"):
        sel = [x for x in groups if x["dimension"] == dim]
        h, l = max(sel, key=lambda x: x["ratio"]), min(sel, key=lambda x: x["ratio"])
        I(f"mm.{dim}.ratio_highest", "mean_median", h["ratio"], "x", gd, f"wages_{dim}", label=h["category"])
        I(f"mm.{dim}.ratio_lowest", "mean_median", l["ratio"], "x", gd, f"wages_{dim}", label=l["category"])

    # --- by state
    wst = {(x["state"], x["date"]): x for x in t["wages_state"] if x["sex"] == "both" and x["state"] != "Malaysia"}
    d1, d0 = max(k[1] for k in wst), min(k[1] for k in wst)
    srows = []
    for st in sorted({k[0] for k in wst}):
        c, o = wst[(st, d1)], wst.get((st, d0))
        first = r(o["wages_mean"] / o["wages_median"], 3) if o else None
        srows.append({"state": st, "date": d1, "median": c["wages_median"], "mean": c["wages_mean"], "gap_rm": c["wages_mean"] - c["wages_median"],
                      "ratio": r(c["wages_mean"] / c["wages_median"], 3), "ratio_first": first,
                      "ratio_change": r(c["wages_mean"] / c["wages_median"] - first, 3) if first else None})
    tables["an_mean_median_state"] = srows
    sh, sl = max(srows, key=lambda x: x["ratio"]), min(srows, key=lambda x: x["ratio"])
    I("mm.state.ratio_highest", "mean_median", sh["ratio"], "x", d1[:4], "wages_state", label=sh["state"])
    I("mm.state.ratio_lowest", "mean_median", sl["ratio"], "x", d1[:4], "wages_state", label=sl["state"])
    I("mm.state.n", "mean_median", len(srows), "states", d1[:4], "wages_state")
    I("mm.state.n_wider_than_first", "mean_median", sum(1 for x in srows if x["ratio_change"] is not None and x["ratio_change"] > 0), "states", f"{d0[:4]}..{d1[:4]}", "wages_state")

    # --- by sex (Malaysia)
    sx = {(x["sex"], x["date"]): x for x in t["wages_state"] if x["state"] == "Malaysia"}
    xrows = []
    for d in dates:
        m, f = sx[("male", d)], sx[("female", d)]
        xrows.append({"date": d, "male_median": m["wages_median"], "male_mean": m["wages_mean"], "female_median": f["wages_median"], "female_mean": f["wages_mean"],
                      "ratio_male": r(m["wages_mean"] / m["wages_median"], 3), "ratio_female": r(f["wages_mean"] / f["wages_median"], 3)})
    tables["an_mean_median_sex"] = xrows
    I("mm.sex.ratio_male.latest", "mean_median", xrows[-1]["ratio_male"], "x", xrows[-1]["date"][:4], "wages_state")
    I("mm.sex.ratio_female.latest", "mean_median", xrows[-1]["ratio_female"], "x", xrows[-1]["date"][:4], "wages_state")

    # --- checks
    tol, mism, nk = 0.5, [], 0
    for dim, name, col in dims:
        if dim == "ethnicity":
            continue
        for x in t[name]:
            if x["sex"] == "both" and x[col] == "overall" and x["date"] in ws:
                nk += 1
                dd = max(abs(x["wages_mean"] - ws[x["date"]]["wages_mean"]), abs(x["wages_median"] - ws[x["date"]]["wages_median"]))
                if dd > tol:
                    mism.append(f"{name} {x['date'][:4]} (RM {dd:.0f})")
    bad = mism or oddities
    add("A23", "analysis", "error" if mism else ("warning" if oddities else "info"), "fail" if mism else ("warn" if oddities else "pass"),
        "Group pay tables agree with the national pay and the mean sits above the median",
        ("Overall rows differ from the national figure: " + ", ".join(mism[:6]) + ". " if mism else "")
        + (f"Mean below median in: {', '.join(oddities[:6])}. " if oddities else "")
        + (f"{nk} overall-row comparisons within RM {tol}; mean above median in all {len(groups)} groups." if not bad else ""))
    eth = [x for x in t["wages_ethnicity"] if x["sex"] == "both" and x["ethnicity"] == "overall" and x["date"] in ws]
    ncz = {x["date"]: x for x in t["wages_noncitizen"] if x["sex"] == "both" and x["strata"] == "overall"}
    cit = {x["date"]: x for x in t["wages_ethnicity"] if x["sex"] == "both" and x["ethnicity"] == "citizen"}
    off = [x["date"][:4] for x in eth if x["date"] in ncz and abs(ws[x["date"]]["recipients"] + ncz[x["date"]]["recipients"] - x["recipients"]) > 0.25]
    off += [d[:4] for d, x in cit.items() if d in ws and (x["wages_median"], x["wages_mean"]) != (ws[d]["wages_median"], ws[d]["wages_mean"])]
    add("A24", "analysis", "warning" if off else "info", "warn" if off else "pass", "Pay tables cover Malaysian citizens; the ethnicity table's overall row adds non-citizens",
        f"Does not add up in: {', '.join(sorted(set(off)))}." if off else
        f"In all {len(eth)} years, citizens plus non-citizens equal the overall row of the ethnicity table, and its citizen row equals the national pay in wages_state.")


# ----------------------------------------------------------------------------- 14b. labour supply: population, participation and dependants
def labour_supply(t, tables, I, add):
    """Where labour-force growth comes from (by sex), dependants per worker, and a population/LFS index path. Annual tables only."""
    ps = {x["year"]: x for x in tables["an_population_structure"]}
    lfy = {int(x["date"][:4]): x for x in t["lfs_year"]}
    sx = {}
    for x in t["lfs_year_sex"]:
        sx.setdefault(int(x["date"][:4]), {})[x["sex"]] = x
    S = "lfs_year,lfs_year_sex,population_malaysia"
    y0, y1 = 2010, max(sx)  # same window as the log decomposition; the annual population base appears to change in 2020 (check A35)

    # ---------- A. midpoint decomposition by sex: more people of working age vs higher participation (adds up exactly, order-free)
    def split(a, b):
        w0, w1 = a["lf"] + a["lf_outside"], b["lf"] + b["lf_outside"]
        p0, p1 = a["lf"] / w0, b["lf"] / w1
        pop_eff, part_eff = (w1 - w0) * (p0 + p1) / 2, (p1 - p0) * (w0 + w1) / 2
        return {"lf_change_k": b["lf"] - a["lf"], "population_effect_k": pop_eff, "participation_effect_k": part_eff,
                "wap_k_from": w0, "wap_k_to": w1, "participation_from_pct": 100 * p0, "participation_to_pct": 100 * p1}
    rows, ok_sum = [], True
    for sex in ("male", "female"):
        s = split(sx[y0][sex], sx[y1][sex])
        ok_sum = ok_sum and abs(s["population_effect_k"] + s["participation_effect_k"] - s["lf_change_k"]) < 0.01
        rows.append({"group": sex, "labour_force_change_k": r(s["lf_change_k"], 1), "population_effect_k": r(s["population_effect_k"], 1),
                     "participation_effect_k": r(s["participation_effect_k"], 1), "participation_from_pct": r(s["participation_from_pct"], 1),
                     "participation_to_pct": r(s["participation_to_pct"], 1)})
    tot = {k: sum(x[k] for x in rows) for k in ("labour_force_change_k", "population_effect_k", "participation_effect_k")}
    rows.append({"group": "total", **{k: r(v, 1) for k, v in tot.items()}, "participation_from_pct": None, "participation_to_pct": None})
    tables["an_lf_growth_by_sex"] = rows
    f, m = rows[1], rows[0]
    per = f"{y0}..{y1}"
    I("lfgrowth.change.total", "demography", tot["labour_force_change_k"], "k", per, "lfs_year_sex", note="Labour force increase, men plus women.")
    I("lfgrowth.population_effect_share", "demography", 100 * tot["population_effect_k"] / tot["labour_force_change_k"], "%", per, "lfs_year_sex",
      note="Share of the increase from more people of working age (midpoint method, men and women summed). The log method used in pop.lf_growth.from_population_pct gives a slightly different split.")
    I("lfgrowth.female_share_of_change", "demography", 100 * f["labour_force_change_k"] / tot["labour_force_change_k"], "%", per, "lfs_year_sex", note="Women's share of the labour force increase.")
    I("lfgrowth.female_share_of_participation_effect", "demography", 100 * f["participation_effect_k"] / tot["participation_effect_k"], "%", per, "lfs_year_sex",
      note="Women's share of the increase that came from higher participation (men's participation effect can be negative).")
    I("lfgrowth.female_participation.from", "demography", f["participation_from_pct"], "%", str(y0), "lfs_year_sex")
    I("lfgrowth.female_participation.to", "demography", f["participation_to_pct"], "%", str(y1), "lfs_year_sex")
    I("lfgrowth.male_participation.from", "demography", m["participation_from_pct"], "%", str(y0), "lfs_year_sex")
    I("lfgrowth.male_participation.to", "demography", m["participation_to_pct"], "%", str(y1), "lfs_year_sex")

    # ---------- B. dependants and non-working adults per 100 workers, and an index path
    yrs = sorted(y for y in lfy if y >= 2010 and y in ps)
    dep, idx = [], []
    for y in yrs:
        l, p = lfy[y], ps[y]
        emp = l["lf_employed"]
        dep.append({"year": y, "employed_k": r(emp, 1), "children_per_100": r(100 * p["age_0_14_k"] / emp, 1), "elderly_per_100": r(100 * p["age_65_plus_k"] / emp, 1),
                    "working_age_not_working_per_100": r(100 * (l["lf_unemployed"] + l["lf_outside"]) / emp, 1),
                    "total_per_100": r(100 * (p["age_0_14_k"] + p["age_65_plus_k"] + l["lf"] + l["lf_outside"] - emp) / emp, 1)})
        a = lfy[yrs[0]]
        idx.append({"year": y, "labour_force_index": r(100 * l["lf"] / a["lf"], 1), "working_age_index": r(100 * (l["lf"] + l["lf_outside"]) / (a["lf"] + a["lf_outside"]), 1),
                    "population_15_64_index": r(100 * p["age_15_64_k"] / ps[yrs[0]]["age_15_64_k"], 1), "employed_index": r(100 * emp / a["lf_employed"], 1),
                    "participation_pct": l["p_rate"]})
    tables["an_dependants_per_worker"] = dep
    tables["an_labour_supply_index"] = idx
    d0, d1 = dep[0], dep[-1]
    pd_ = f"{d0['year']}..{d1['year']}"
    for key, col in (("children", "children_per_100"), ("elderly", "elderly_per_100"), ("not_working", "working_age_not_working_per_100"), ("total", "total_per_100")):
        I(f"dependants.{key}.first", "demography", d0[col], "per 100 workers", str(d0["year"]), S)
        I(f"dependants.{key}.latest", "demography", d1[col], "per 100 workers", str(d1["year"]), S,
          note="People aged 0-14, 65+ or of working age but not employed (unemployed plus outside the labour force), per 100 employed people." if key == "total" else "")
    I("dependants.window", "demography", d1["year"] - d0["year"], "years", pd_, S)

    # ---------- C. checks
    bad_sex = [y for y in range(y0, y1 + 1) if y in sx and abs(sx[y]["male"]["lf"] + sx[y]["female"]["lf"] - sx[y]["both"]["lf"]) > 0.5]
    add("A22", "analysis", "warning" if (bad_sex or not ok_sum) else "info", "warn" if (bad_sex or not ok_sum) else "pass",
        "Labour supply: sexes add up to the total and the growth split adds up exactly",
        (f"Men plus women differ from the total labour force in {len(bad_sex)} years ({bad_sex[:3]}). " if bad_sex else f"Men plus women equal the total labour force (within 0.5k) in every year {y0}-{y1}. ")
        + ("The population and participation effects sum to the labour force change for each sex. " if ok_sum else "The population and participation effects do NOT sum to the labour force change. ")
        + f"Dependants per worker use annual employment and population estimates for {len(dep)} years ({d0['year']}-{d1['year']}); the working-age figures come from the survey, so the identity holds only up to the survey versus population gap in A12.")


# ----------------------------------------------------------------------------- 15. activity indicators, trade, prices, fertility, longevity
def qavg(rows, key, value):
    """Quarter-start date -> average of 3 monthly values (only complete quarters)."""
    g = {}
    for x in rows:
        if x.get(value) is None:
            continue
        d = x["date"]
        q = f"{d[:4]}-{3 * ((int(d[5:7]) - 1) // 3) + 1:02d}-01"
        g.setdefault(q, []).append(x[value])
    return {q: mean(v) for q, v in g.items() if len(v) == 3}


def activity_links(t, tables, I, add):
    # ---------- A. Manufacturing output (IPI) vs manufacturing jobs
    ipi = [x for x in t["ipi_1d"] if x["series"] == "abs" and x["section"] == "C"]
    ipq = qavg(ipi, "date", "index")
    pq = {(x["sector"], x["date"]): x for x in t["productivity_qtr"] if x["series"] == "abs"}
    rows = []
    for q in sorted(ipq):
        q0 = add_year(q, -1)
        if q0 in ipq and ("p3", q) in pq and ("p3", q0) in pq:
            rows.append({"date": q, "ipi_mfg_yoy_pct": r(pct(ipq[q0], ipq[q]), 2),
                         "mfg_employment_yoy_pct": r(pct(pq[("p3", q0)]["employment"], pq[("p3", q)]["employment"]), 2),
                         "mfg_output_yoy_pct": r(pct(pq[("p3", q0)]["gdp"], pq[("p3", q)]["gdp"]), 2)})
    tables["an_ipi_vs_mfg_jobs"] = rows
    ex = [x for x in rows if not "2020-01-01" <= x["date"] < "2022-01-01"]
    S = "ipi_1d,productivity_qtr"
    c_out = pearson([x["ipi_mfg_yoy_pct"] for x in ex], [x["mfg_output_yoy_pct"] for x in ex])
    c_job = pearson([x["ipi_mfg_yoy_pct"] for x in ex], [x["mfg_employment_yoy_pct"] for x in ex])
    I("ipi.mfg.corr_with_gdp", "activity", c_out, "r", "excl. 2020-21", S,
      note=f"Year-on-year manufacturing production index vs real manufacturing value added, n={len(ex)}. A near-perfect match suggests quarterly value added is derived from the IPI (hypothesis, not confirmed by DOSM), so this is a consistency check, not independent evidence.")
    I("ipi.mfg.corr_with_jobs", "activity", c_job, "r", "excl. 2020-21", S, note="Same IPI growth vs manufacturing employment growth. Descriptive.")
    cm = pearson([x["ipi_mfg_yoy_pct"] for x in rows], [x["mfg_employment_yoy_pct"] for x in rows])
    # Do factory jobs follow factory output with a delay? All five delays are published, each with its range when any one year is left out.
    lag_rows, year_of = [], lambda x: x["date"][:4]
    for lag in range(5):
        pr = [(a["ipi_mfg_yoy_pct"], b["mfg_employment_yoy_pct"], year_of(b)) for a, b in zip(rows, rows[lag:]) if year_of(a) not in ("2020", "2021") and year_of(b) not in ("2020", "2021")]
        fit = lambda ps: pearson([p[0] for p in ps], [p[1] for p in ps])
        drop = [fit([p for p in pr if p[2] != y]) for y in sorted({p[2] for p in pr})]
        lag_rows.append({"lag_quarters": lag, "corr": r(fit(pr), 2), "corr_lowest_without_a_year": r(min(drop), 2), "corr_highest_without_a_year": r(max(drop), 2), "n": len(pr)})
    tables["an_ipi_jobs_lag"] = lag_rows
    I("ipi.mfg.corr_with_jobs_all", "activity", cm, "r", f"{rows[0]['date'][:4]}..{rows[-1]['date'][:4]}", S)
    if c_out > 0.99:
        add("A20", "analysis", "info", "pass", "Manufacturing IPI and manufacturing value added are almost identical",
            f"Correlation {c_out:.3f}: the two are probably not independent sources (hypothesis).")
    add("A17", "analysis", "info" if c_out > 0.7 else "warning", "pass" if c_out > 0.7 else "warn",
        "Manufacturing production index tracks manufacturing value added",
        f"Correlation of year-on-year growth {c_out:.2f} (n={len(ex)}, excl. 2020-21). Threshold 0.7.")
    ipm = {x["date"]: x["index"] for x in t["ipi"] if x["series"] == "abs"}
    ld = max(ipm)
    I("ipi.latest_yoy", "activity", next(x["index"] for x in t["ipi"] if x["series"] == "growth_yoy" and x["date"] == ld), "%", ym(ld), "ipi")

    # ---------- B. Services establishments: employees, wages per employee vs LFS
    sh = {x["date"]: x for x in t["services_headline"]}
    sd = sorted(sh)
    lq = {x["date"]: x for x in t["lfs_qtr"]}
    srows = []
    for d in sd:
        row = {"date": d, "establishment_employees": sh[d]["employees"], "wages_rm": sh[d]["wages"], "revenue_rm": sh[d]["revenue"],
               "wage_per_employee_rm_qtr": r(sh[d]["wages"] / sh[d]["employees"], 0), "revenue_per_employee_rm_qtr": r(sh[d]["revenue"] / sh[d]["employees"], 0)}
        if ("p5", d) in pq:
            row["lfs_services_employment_k"] = pq[("p5", d)]["employment"]
            row["coverage_pct"] = r(100 * sh[d]["employees"] / 1000 / pq[("p5", d)]["employment"], 1)
        d0 = add_year(d, -1)
        if d0 in sh:
            row["employees_yoy_pct"] = r(pct(sh[d0]["employees"], sh[d]["employees"]), 2)
            row["wage_per_employee_yoy_pct"] = r(pct(sh[d0]["wages"] / sh[d0]["employees"], sh[d]["wages"] / sh[d]["employees"]), 2)
            if ("p5", d) in pq and ("p5", d0) in pq:
                row["lfs_services_employment_yoy_pct"] = r(pct(pq[("p5", d0)]["employment"], pq[("p5", d)]["employment"]), 2)
        srows.append(row)
    tables["an_services_establishments"] = srows
    la = srows[-1]
    S = "services_headline,productivity_qtr"
    I("services.establishment_employees.latest", "activity", la["establishment_employees"] / 1000, "k", ym(la["date"]), S,
      note="Employees reported by services-sector establishments (establishment survey, scope not verified).")
    if "coverage_pct" in la:
        I("services.establishment_coverage.latest", "activity", la["coverage_pct"], "% of LFS services jobs", ym(la["date"]), S,
          note="Establishment-survey employees / LFS services employment. Below 100% means the survey covers only part of services (scope not verified).")
    I("services.wage_per_employee.latest", "activity", la["wage_per_employee_rm_qtr"] / 3, "RM/month", ym(la["date"]), "services_headline",
      note="Quarterly wages bill / employees / 3. Average over all establishment employees; includes allowances (definition not verified); not comparable to the household-survey median wage.")
    ys = [x for x in srows if "employees_yoy_pct" in x and "lfs_services_employment_yoy_pct" in x]
    if len(ys) >= 8:
        I("services.employees_vs_lfs.corr", "activity", pearson([x["employees_yoy_pct"] for x in ys], [x["lfs_services_employment_yoy_pct"] for x in ys]), "r",
          f"{ys[0]['date'][:4]}..{ys[-1]['date'][:4]}", S, note=f"Establishment survey vs LFS services employment growth, n={len(ys)}. Two independent sources.")
    calm = [x for x in ys if x["date"][:4] not in ("2020", "2021")]
    if len(calm) >= 8:
        I("services.employees_vs_lfs.corr_ex_covid", "activity", pearson([x["employees_yoy_pct"] for x in calm], [x["lfs_services_employment_yoy_pct"] for x in calm]), "r", "excl. 2020-21", S,
          note=f"The same comparison without the pandemic years, n={len(calm)}. Much of the link over the whole period comes from the shared fall and recovery.")
    I("services.wage_per_employee.yoy_latest", "activity", la.get("wage_per_employee_yoy_pct"), "%", ym(la["date"]), "services_headline")
    add("A18", "analysis", "info", "pass", "Services establishment survey joins with LFS services employment",
        f"{len(ys)} quarters with year-on-year comparison; coverage {min(x['coverage_pct'] for x in srows if 'coverage_pct' in x)}-{max(x['coverage_pct'] for x in srows if 'coverage_pct' in x)}% of LFS services jobs.")

    # services activity volume vs GDP services
    sv = {x["date"]: x["volume"] for x in t["services_volume_headline"]}
    gs = {x["date"]: x["value"] for x in t["gdp_qtr_real"] if x["series"] == "abs"}
    qd = sorted(d for d in sv if d in gs and add_year(d, -1) in sv and add_year(d, -1) in gs and not "2020-01-01" <= d < "2022-01-01")
    if len(qd) > 8:
        a = [pct(sv[add_year(d, -1)], sv[d]) for d in qd]
        b = [pct(gs[add_year(d, -1)], gs[d]) for d in qd]
        I("services.volume_vs_gdp.corr", "activity", pearson(a, b), "r", "excl. 2020-21", "services_volume_headline,gdp_qtr_real",
          note=f"Year-on-year services volume index vs year-on-year real GDP, n={len(qd)}.")

    # ---------- C. Wholesale/retail and trade
    io = [x for x in t["iowrt"] if x["series"] == "abs"]
    iq = qavg(io, "date", "volume")
    I("wrt.volume.latest_yoy", "activity", next(x["volume"] for x in t["iowrt"] if x["series"] == "growth_yoy" and x["date"] == max(y["date"] for y in t["iowrt"])), "%",
      ym(max(y["date"] for y in t["iowrt"])), "iowrt", note="Wholesale and retail trade volume index, year-on-year.")
    tr = [x for x in t["trade_headline"] if x["series"] == "abs"]
    tq = {}
    for x in tr:
        d = x["date"]
        q = f"{d[:4]}-{3 * ((int(d[5:7]) - 1) // 3) + 1:02d}-01"
        tq.setdefault(q, []).append(x)
    tqs = {q: {"exports": sum(z["exports"] for z in v), "imports": sum(z["imports"] for z in v)} for q, v in tq.items() if len(v) == 3}
    trows = []
    for q in sorted(tqs):
        q0 = add_year(q, -1)
        if q0 in tqs and ("p3", q) in pq and ("p3", q0) in pq and q >= "2015-01-01":
            trows.append({"date": q, "exports_yoy_pct": r(pct(tqs[q0]["exports"], tqs[q]["exports"]), 2),
                          "mfg_employment_yoy_pct": r(pct(pq[("p3", q0)]["employment"], pq[("p3", q)]["employment"]), 2),
                          "mfg_output_yoy_pct": r(pct(pq[("p3", q0)]["gdp"], pq[("p3", q)]["gdp"]), 2)})
    tables["an_exports_vs_mfg"] = trows
    tex = [x for x in trows if not "2020-01-01" <= x["date"] < "2022-01-01"]
    I("trade.exports_vs_mfg_output.corr", "activity", pearson([x["exports_yoy_pct"] for x in tex], [x["mfg_output_yoy_pct"] for x in tex]), "r", "excl. 2020-21",
      "trade_headline,productivity_qtr", note=f"Nominal exports growth vs real manufacturing value added growth, n={len(tex)} (nominal vs real, so prices add noise).")
    I("trade.exports_vs_mfg_jobs.corr", "activity", pearson([x["exports_yoy_pct"] for x in tex], [x["mfg_employment_yoy_pct"] for x in tex]), "r", "excl. 2020-21",
      "trade_headline,productivity_qtr")
    ltd = max(x["date"] for x in tr)
    I("trade.balance.latest", "activity", next(x["balance"] for x in tr if x["date"] == ltd), "RM", ym(ltd), "trade_headline", note="Monthly trade balance, in RM.")

    # ---------- C2. Exports and factory jobs in depth (annual path, domestic vs re-exports, lags)
    S2 = "trade_headline,productivity_qtr"
    by_year = {}
    for x in tr:
        by_year.setdefault(x["date"][:4], []).append(x)
    ann = {}
    for y, v in by_year.items():
        if len(v) == 12 and int(y) >= 2010:
            ann[int(y)] = {"exports": sum(z["exports"] for z in v), "domestic": sum(z["exports_domestic"] for z in v),
                           "re_exports": sum(z["re_exports"] for z in v), "imports": sum(z["imports"] for z in v)}
    mq = {}
    for (sec, d), x in pq.items():
        if sec == "p3":
            mq.setdefault(int(d[:4]), []).append(x)
    mann = {y: {"jobs": mean(z["employment"] for z in v), "output": sum(z["gdp"] for z in v)} for y, v in mq.items() if len(v) == 4}
    arows = []
    for y in sorted(ann):
        a = ann[y]
        arows.append({"year": y, "exports_bn": r(a["exports"] / 1e9, 1), "domestic_bn": r(a["domestic"] / 1e9, 1), "re_exports_bn": r(a["re_exports"] / 1e9, 1),
                      "imports_bn": r(a["imports"] / 1e9, 1), "balance_bn": r((a["exports"] - a["imports"]) / 1e9, 1),
                      "domestic_share_pct": r(100 * a["domestic"] / a["exports"], 1),
                      "exports_yoy_pct": r(pct(ann[y - 1]["exports"], a["exports"]), 1) if y - 1 in ann else None})
    tables["an_exports_annual"] = arows
    ys = sorted(y for y in ann if y in mann and y >= 2015)
    y0, y1 = ys[0], ys[-1]
    prow = []
    for y in ys:
        prow.append({"year": y, "exports_index": r(100 * ann[y]["exports"] / ann[y0]["exports"], 1), "mfg_output_index": r(100 * mann[y]["output"] / mann[y0]["output"], 1),
                     "mfg_jobs_index": r(100 * mann[y]["jobs"] / mann[y0]["jobs"], 1),
                     "output_per_worker_index": r(100 * (mann[y]["output"] / mann[y]["jobs"]) / (mann[y0]["output"] / mann[y0]["jobs"]), 1)})
    tables["an_exports_mfg_path"] = prow
    n_y = y1 - y0
    pp = f"{y0}..{y1}"
    I("trade.exports.cagr", "activity", cagr(ann[y0]["exports"], ann[y1]["exports"], n_y), "%/yr", pp, "trade_headline", note="Nominal exports, calendar years (not adjusted for prices).")
    I("trade.mfg_output.cagr", "activity", cagr(mann[y0]["output"], mann[y1]["output"], n_y), "%/yr", pp, "productivity_qtr", note="Real manufacturing value added, sum of four quarters.")
    I("trade.mfg_jobs.cagr", "activity", cagr(mann[y0]["jobs"], mann[y1]["jobs"], n_y), "%/yr", pp, "productivity_qtr", note="Manufacturing employment, average of four quarters.")
    I("trade.mfg_output_per_worker.cagr", "activity", cagr(mann[y0]["output"] / mann[y0]["jobs"], mann[y1]["output"] / mann[y1]["jobs"], n_y), "%/yr", pp, "productivity_qtr")
    yl = max(ann)
    y_first = min(ann)
    I("trade.domestic_share.latest", "activity", 100 * ann[yl]["domestic"] / ann[yl]["exports"], "%", str(yl), "trade_headline", note="Domestic exports (made or processed in Malaysia) as a share of total exports; the rest is re-exports.")
    I("trade.domestic_share.first", "activity", 100 * ann[y_first]["domestic"] / ann[y_first]["exports"], "%", str(y_first), "trade_headline")
    last12 = sum(x["exports"] for x in sorted(tr, key=lambda z: z["date"])[-12:])
    prev12 = sum(x["exports"] for x in sorted(tr, key=lambda z: z["date"])[-24:-12])
    I("trade.exports.latest12_yoy", "activity", pct(prev12, last12), "%", f"12 months to {ym(ltd)}", "trade_headline", note="Latest 12 months of exports against the 12 months before.")
    # the latest quarter against the same quarter a year earlier: exports, factory jobs and, as a rough guide to prices, the producer price index
    q1 = trows[-1]["date"]
    q0 = add_year(q1, -1)
    I("trade.exports.latest_q", "activity", tqs[q1]["exports"] / 1e9, "RM bn", q1, "trade_headline", note="Exports in the latest quarter that also has factory jobs, at current prices.")
    I("trade.exports.year_ago_q", "activity", tqs[q0]["exports"] / 1e9, "RM bn", q0, "trade_headline")
    I("trade.exports.yoy_latest_q", "activity", pct(tqs[q0]["exports"], tqs[q1]["exports"]), "%", q1, "trade_headline", note="Against the same quarter a year earlier, at current prices.")
    I("trade.mfg_jobs.yoy_latest_q", "activity", pct(pq[("p3", q0)]["employment"], pq[("p3", q1)]["employment"]), "%", q1, "productivity_qtr")
    I("trade.mfg_jobs.added_latest_q", "activity", pq[("p3", q1)]["employment"] - pq[("p3", q0)]["employment"], "thousand", q1, "productivity_qtr", note="Manufacturing employment against the same quarter a year earlier.")
    for k, name in (("exports_domestic", "domestic"), ("re_exports", "re_exports")):
        of = lambda q: sum(x[k] for x in tr if q <= x["date"] < add_months(q, 3))
        I(f"trade.{name}.yoy_latest_q", "activity", pct(of(q0), of(q1)), "%", q1, "trade_headline", note="Against the same quarter a year earlier, at current prices.")
    I("trade.re_export_share.latest", "activity", 100 * ann[yl]["re_exports"] / ann[yl]["exports"], "%", str(yl), "trade_headline", note="Re-exports (foreign goods sent on) as a share of total exports.")
    I("trade.re_export_share.first", "activity", 100 * ann[y_first]["re_exports"] / ann[y_first]["exports"], "%", str(y_first), "trade_headline")
    ppiq = qavg([x for x in t["ppi"] if x["series"] == "abs"], "date", "index")
    I("trade.ppi.yoy_latest_q", "activity", pct(ppiq[q0], ppiq[q1]), "%", q1, "ppi", note="Producer price index, quarterly average. It is not a price index for exports, so it is only a rough guide to how much of the rise in exports is prices.")
    tables["an_exports_month"] = [{"date": x["date"], "exports_bn": r(x["exports"] / 1e9, 1), "domestic_bn": r(x["exports_domestic"] / 1e9, 1), "re_exports_bn": r(x["re_exports"] / 1e9, 1)}
                                  for x in sorted(tr, key=lambda z: z["date"]) if x["date"] >= "2022-01-01"]
    # domestic exports (quarterly) against factory output and jobs
    dq = {}
    for x in tr:
        d = x["date"]
        q = f"{d[:4]}-{3 * ((int(d[5:7]) - 1) // 3) + 1:02d}-01"
        dq.setdefault(q, []).append(x["exports_domestic"])
    dqs = {q: sum(v) for q, v in dq.items() if len(v) == 3}
    drows = [{"date": x["date"], "dom": pct(dqs[add_year(x["date"], -1)], dqs[x["date"]]), "o": x["mfg_output_yoy_pct"], "j": x["mfg_employment_yoy_pct"]}
             for x in tex if x["date"] in dqs and add_year(x["date"], -1) in dqs]
    I("trade.domestic_vs_mfg_output.corr", "activity", pearson([x["dom"] for x in drows], [x["o"] for x in drows]), "r", "excl. 2020-21", S2, note=f"Domestic exports growth vs real manufacturing value added growth, n={len(drows)}.")
    I("trade.domestic_vs_mfg_jobs.corr", "activity", pearson([x["dom"] for x in drows], [x["j"] for x in drows]), "r", "excl. 2020-21", S2, note=f"Domestic exports growth vs manufacturing employment growth, n={len(drows)}.")
    # do jobs follow exports with a delay? exports growth at quarter q against job growth L quarters later
    byq = {x["date"]: x for x in trows}
    covid = lambda d: "2020-01-01" <= d < "2022-01-01"
    lag_rows = []
    for L in range(0, 5):
        pr = []
        for d, x in byq.items():
            d2 = add_months(d, 3 * L)
            if d2 in byq and not covid(d) and not covid(d2):
                pr.append((x["exports_yoy_pct"], byq[d2]["mfg_employment_yoy_pct"], byq[d2]["mfg_output_yoy_pct"], d2[:4]))
        drop = {k: [pearson([p[0] for p in pr if p[3] != y], [p[k] for p in pr if p[3] != y]) for y in sorted({p[3] for p in pr})] for k in (1, 2)}
        lag_rows.append({"lag_quarters": L, "corr_jobs": r(pearson([p[0] for p in pr], [p[1] for p in pr]), 4),
                         "corr_output": r(pearson([p[0] for p in pr], [p[2] for p in pr]), 4), "n": len(pr),
                         "corr_jobs_lowest_without_a_year": r(min(drop[1]), 2), "corr_jobs_highest_without_a_year": r(max(drop[1]), 2),
                         "corr_output_lowest_without_a_year": r(min(drop[2]), 2), "corr_output_highest_without_a_year": r(max(drop[2]), 2)})
    tables["an_exports_lag"] = lag_rows
    bl = max(lag_rows, key=lambda z: abs(z["corr_jobs"]))
    I("trade.exports_vs_mfg_jobs.best_lag", "activity", bl["lag_quarters"], "quarters", "excl. 2020-21", S2, note="Delay (in quarters) at which exports growth correlates most strongly with later manufacturing job growth, among 0 to 4.")
    I("trade.exports_vs_mfg_jobs.best_lag_corr", "activity", bl["corr_jobs"], "r", "excl. 2020-21", S2, note=f"Correlation at that delay, n={bl['n']}.")
    # sensitivity: does the link survive without the latest calendar year (a very large export jump) and in each half of the sample?
    cut_year = int(max(byq)[:4])
    old = [x for x in tex if int(x["date"][:4]) < cut_year]
    I("trade.exports_vs_mfg_output.corr_before_latest_year", "activity", pearson([x["exports_yoy_pct"] for x in old], [x["mfg_output_yoy_pct"] for x in old]), "r",
      f"excl. 2020-21, to {cut_year - 1}", S2, note=f"Same as the main output correlation without {cut_year}, n={len(old)}.")
    I("trade.exports_vs_mfg_jobs.corr_before_latest_year", "activity", pearson([x["exports_yoy_pct"] for x in old], [x["mfg_employment_yoy_pct"] for x in old]), "r",
      f"excl. 2020-21, to {cut_year - 1}", S2, note=f"Same as the main jobs correlation without {cut_year}, n={len(old)}.")
    for tag, keep in (("pre_covid", lambda d: d < "2020-01-01"), ("post_covid", lambda d: d >= "2022-01-01")):
        pr = [(byq[d]["exports_yoy_pct"], byq[add_months(d, 3 * bl["lag_quarters"])]["mfg_employment_yoy_pct"]) for d in byq
              if keep(d) and add_months(d, 3 * bl["lag_quarters"]) in byq and not covid(d) and not covid(add_months(d, 3 * bl["lag_quarters"]))]
        I(f"trade.exports_vs_mfg_jobs.best_lag_corr_{tag}", "activity", pearson([p[0] for p in pr], [p[1] for p in pr]), "r", "before 2020" if tag == "pre_covid" else "2022 onward", S2,
          note=f"Same delay and correlation, using only export quarters in that part of the sample, n={len(pr)}.")
    n_min = min(z["n"] for z in lag_rows)
    t_c = 2.05  # approximate two-sided 5% critical t for 25 to 35 degrees of freedom
    I("trade.corr.noise_floor", "activity", t_c / math.sqrt(n_min - 2 + t_c ** 2), "r", "excl. 2020-21", S2,
      note=f"Approximate size of correlation that could arise by chance at about 5% (n={n_min}). Rough: assumes independent quarters, but growth rates overlap in time, so the true floor is higher.")
    tg = {x["date"]: x["exports"] for x in t["trade_headline"] if x["series"] == "growth_yoy"}
    tabs = {x["date"]: x["exports"] for x in tr}
    gd = [abs(pct(tabs[add_year(d, -1)], tabs[d]) - tg[d]) for d in sorted(tg)[-24:] if d in tabs and add_year(d, -1) in tabs]
    g_gap = max(gd) if gd else None
    I("trade.exports_yoy.max_gap_to_dosm", "activity", g_gap, "pp", "last 24 months", "trade_headline", note="Largest difference between exports growth computed here and DOSM's own year-on-year series.")
    mism = [x["date"][:7] for x in tr if abs(x["exports_domestic"] + x["re_exports"] - x["exports"]) > 2 or abs(x["exports"] - x["imports"] - x["balance"]) > 2]
    add("A21", "analysis", "warning" if (mism or (g_gap or 0) > 0.2) else "info", "warn" if (mism or (g_gap or 0) > 0.2) else "pass", "Trade split adds up and joins with manufacturing quarterly data",
        (f"{len(mism)} months where domestic plus re-exports differ from total exports, or exports minus imports differ from the balance (first {mism[0]}). " if mism else
         f"Domestic plus re-exports equal total exports and exports minus imports equal the balance (within RM 2) in all {len(tr)} months. ")
        + (f"Exports growth computed here is within {g_gap:.2f} points of DOSM's own year-on-year series over the last {len(gd)} months. " if g_gap is not None else "")
        + f"Annual path covers {y0}-{y1} ({len(ys)} years), {len(trows)} quarters with year-on-year comparison, {len(drows)} excluding COVID.")

    # ---------- D. Producer prices vs consumer prices (cost pressure)
    ppiy = {x["date"]: x["index"] for x in t["ppi"] if x["series"] == "growth_yoy"}
    cp = {x["date"]: x["index"] for x in t["cpi_2d"] if x["division"] == "overall"}
    cpy = {d: 100 * (cp[d] / cp[add_months(d, -12)] - 1) for d in cp if add_months(d, -12) in cp}
    both = sorted(d for d in ppiy if d in cpy and d >= "2015-01-01")
    if len(both) > 24:
        best = []
        for L in (0, 3, 6):
            pr = [(ppiy[d], cpy[add_months(d, L)]) for d in both if add_months(d, L) in cpy]
            best.append((pearson([p[0] for p in pr], [p[1] for p in pr]), L, len(pr)))
        c, L, n = max(best, key=lambda z: z[0])
        I("ppi.vs_cpi.best_corr", "prices", c, "r", f"2015..latest, PPI leading by {L} months", "ppi,cpi_2d",
          note=f"Year-on-year producer prices vs consumer prices {L} months later, n={n}; best of lags 0/3/6. Descriptive.")
    I("ppi.yoy.latest", "prices", ppiy[max(ppiy)], "%", ym(max(ppiy)), "ppi")

    # ---------- E. Fertility and longevity
    fr = {(x["date"][:4], x["age_group"]): x["fertility_rate"] for x in t["fertility"]}
    fy = sorted({k[0] for k in fr if k[1] == "tfr"})
    frows = [{"year": int(y), "tfr": fr[(y, "tfr")]} for y in fy]
    tables["an_fertility"] = frows
    S = "fertility"
    lf_, f1 = frows[-1], frows[0]
    I("fertility.tfr.latest", "demography", lf_["tfr"], "births per woman", str(lf_["year"]), S)
    I("fertility.tfr.first", "demography", f1["tfr"], "births per woman", str(f1["year"]), S)
    REPLACEMENT = 2.1
    I("fertility.replacement_level", "demography", REPLACEMENT, "births per woman", "", S,
      note="Common replacement-level convention used as a threshold; not a DOSM figure.")
    below = next((x for x in frows if x["tfr"] < REPLACEMENT and all(z["tfr"] < REPLACEMENT for z in frows if z["year"] >= x["year"])), None)
    if below:
        I("fertility.below_replacement_since", "demography", below["year"], "year", "", S,
          note="First year from which the TFR stays below 2.1, a common replacement-level convention (not a DOSM figure).")
    peak_age = max((a for (y, a) in fr if y == str(lf_["year"]) and a != "tfr"), key=lambda a: fr[(str(lf_["year"]), a)])
    I("fertility.peak_age_group.latest", "demography", fr[(str(lf_["year"]), peak_age)], "births per 1,000 women", str(lf_["year"]), S, label=peak_age)
    # simple cohort lens: births-implied entrants. TFR 15 years ago vs now says little; use age 0-14 vs 15-64 from population
    ps = {x["year"]: x for x in tables["an_population_structure"]}
    I("pop.children_0_14.share_latest", "demography", ps[max(ps)]["share_0_14_pct"], "%", str(max(ps)), "population_malaysia",
      note="Children share; with the TFR this signals slower future labour supply growth.")
    I("pop.children_0_14.share_2010", "demography", ps[2010]["share_0_14_pct"], "%", "2010", "population_malaysia")

    le = {(x["date"][:4], x["sex"]): x["life_expectancy"] for x in t["life_expectancy"] if x["ethnicity"] == "overall"}
    ly = sorted({k[0] for k in le})
    lrows = [{"year": int(y), "both": le.get((y, "both")), "male": le.get((y, "male")), "female": le.get((y, "female"))} for y in ly]
    tables["an_life_expectancy"] = lrows
    l0 = lrows[-1]
    S = "life_expectancy"
    I("life_expectancy.both.latest", "demography", l0["both"], "years", str(l0["year"]), S, note="Life expectancy at birth.")
    I("life_expectancy.female_minus_male.latest", "demography", r(l0["female"] - l0["male"], 1), "years", str(l0["year"]), S)
    y10 = next(x for x in lrows if x["year"] == 2010)
    I("life_expectancy.gain_since_2010", "demography", r(l0["both"] - y10["both"], 1), "years", f"2010..{l0['year']}", S)
    add("A19", "analysis", "info", "pass", "Fertility and life expectancy cover the labour-market years",
        f"TFR {frows[0]['year']}..{frows[-1]['year']}, life expectancy {lrows[0]['year']}..{lrows[-1]['year']}.")


# ----------------------------------------------------------------------------- 16. what lies behind the headline figures
# Each block splits a difference into parts that add up to it exactly. A split shows where a difference sits; it does not prove a cause.
def drivers(t, tables, I, add):
    off = []  # (what, how far the parts are from the published figure, tolerance)

    # ---------- A. unemployment: which states moved the national rate (same quarter, before COVID and now)
    S = "lfs_qtr_state"
    d1 = max(x["date"] for x in t[S])
    d0 = "2019" + d1[4:]
    cell = lambda d: {x["state"]: (x["lf"], 100 * x["lf_unemployed"] / x["lf"]) for x in t[S] if x["date"] == d}
    g = split_gap(cell(d0), cell(d1))
    rows = [{"state": k, "date_start": d0, "date_end": d1, "lf_share_start_pct": r(100 * x["share_a"], 2), "lf_share_end_pct": r(100 * x["share_b"], 2),
             "u_rate_start": r(x["value_a"], 3), "u_rate_end": r(x["value_b"], 3), "own_rate_pp": r(x["within"], 4), "size_pp": r(x["mix"], 4),
             "total_pp": r(x["within"] + x["mix"], 4)} for k, x in g["parts"].items()]
    rows.sort(key=lambda x: (x["total_pp"], x["state"]))
    tables["an_why_unemployment_states"] = rows
    nat = {x["date"]: 100 * x["lf_unemployed"] / x["lf"] for x in t["lfs_qtr"]}
    off += [("unemployment start", g["a"] - nat[d0], 0.02), ("unemployment end", g["b"] - nat[d1], 0.02), ("unemployment split", g["mix"] + g["within"] - g["gap"], 1e-6)]
    pr = f"{ym(d0)}..{ym(d1)}"
    I("why.unemployment.start", "drivers", g["a"], "%", ym(d0), S)
    I("why.unemployment.end", "drivers", g["b"], "%", ym(d1), S)
    I("why.unemployment.change", "drivers", g["gap"], "pp", pr, S)
    top = max(rows, key=lambda x: (x["total_pp"] * (1 if g["gap"] > 0 else -1), x["state"]))
    I("why.unemployment.top_state", "drivers", top["total_pp"], "pp", pr, S, label=top["state"], note="The state that moved the national rate most in the direction it went.")
    top = max(rows, key=lambda x: (x["own_rate_pp"] * (1 if g["gap"] > 0 else -1), x["state"]))
    I("why.unemployment.top_rate", "drivers", top["own_rate_pp"], "pp", pr, S, label=top["state"], note="The state whose own unemployment rate moved the national rate most, leaving out changes in how large the states are.")
    I("why.unemployment.size", "drivers", g["mix"], "pp", pr, S, note="Part of the change that comes from states' shares of the labour force. The population base changed in 2024 (A35), so part of it is not a real movement.")

    # ---------- B. unemployment: young people and everyone else
    S = "lfs_month_youth,lfs_month"
    m = {x["date"]: x for x in t["lfs_month"]}
    rows = []
    for x in t["lfs_month_youth"]:
        if x["date"] not in m or not x["u_rate_15_24"]:
            continue
        al, uy = m[x["date"]], x["unemployed_15_24"]
        lfy = 100 * uy / x["u_rate_15_24"]  # the file has no youth labour force, so it is worked back from the published rate
        rows.append({"date": x["date"], "youth_points": r(100 * uy / al["lf"], 3), "older_points": r(100 * (al["lf_unemployed"] - uy) / al["lf"], 3),
                     "youth_lf_share_pct": r(100 * lfy / al["lf"], 1), "older_u_rate": r(100 * (al["lf_unemployed"] - uy) / (al["lf"] - lfy), 2),
                     "youth_u_rate": x["u_rate_15_24"]})
        off.append((f"age groups {x['date'][:7]}", rows[-1]["youth_points"] + rows[-1]["older_points"] - al["u_rate"], 0.06))
    tables["an_why_unemployment_age"] = rows
    b = rows[-1]
    for k in ("youth_points", "older_points", "youth_lf_share_pct", "older_u_rate"):
        I(f"why.age.{k}", "drivers", b[k], "%" if k.endswith(("pct", "rate")) else "pp", ym(b["date"]), S, note="Worked out from the published youth rate, which has one decimal.")

    # ---------- C. pay gap between men and women, and D. growth in mean pay
    def pay(name, col, year, sex):
        return {x[col]: (x["recipients"], x["wages_mean"]) for x in t[name]
                if x["date"][:4] == year and x["sex"] == sex and x[col] != "overall" and x["recipients"] and x["wages_mean"]}
    y1 = max(x["date"] for x in t["wages_occupation"])[:4]
    y0 = BASE_YEAR[:4]
    pub = {(x["date"][:4], x["sex"]): x["wages_mean"] for x in t["wages_state"] if x["state"] == "Malaysia"}
    rows = []
    for dim, name, col in (("occupation", "wages_occupation", "occupation"), ("industry", "wages_industry", "section"),
                           ("certificate", "wages_certificate", "certificate"), ("age", "wages_age", "age"), ("skill", "wages_skill", "skill")):
        g = split_gap(pay(name, col, y1, "male"), pay(name, col, y1, "female"))
        rows.append({"grouping": dim, "year": int(y1), "groups": len(g["parts"]), "men_mean": r(g["a"], 0), "women_mean": r(g["b"], 0),
                     "gap_rm": r(g["gap"], 0), "mix_rm": r(g["mix"], 0), "within_rm": r(g["within"], 0)})
        off += [(f"men {dim}", g["a"] - pub[(y1, "male")], 3), (f"women {dim}", g["b"] - pub[(y1, "female")], 3), (f"pay gap {dim}", g["mix"] + g["within"] - g["gap"], 1e-6)]
    tables["an_why_gender_pay"] = rows
    b, S = rows[0], "wages_occupation"
    for k in ("gap_rm", "mix_rm", "within_rm"):
        I(f"why.gender.{k}", "drivers", b[k], "RM", y1, S, note="Women's mean monthly pay minus men's, split by nine broad occupation groups. Hours and experience are not in the data.")
    I("why.gender.groupings", "drivers", len(rows), "groupings", y1, "wages_*")
    I("why.gender.groupings_within_negative", "drivers", sum(1 for x in rows if x["within_rm"] < 0), "groupings", y1, "wages_*",
      note="Ways of grouping workers in which women earn less than men inside the same group.")

    g = split_gap(pay("wages_occupation", "occupation", y0, "both"), pay("wages_occupation", "occupation", y1, "both"))
    cpi = {x["date"][:4]: x["index"] for x in t["cpi_2d_annual"] if x["division"] == "overall"}
    prices = g["a"] * (cpi[y1] / cpi[y0] - 1)
    off += [("mean pay start", g["a"] - pub[(y0, "both")], 3), ("mean pay end", g["b"] - pub[(y1, "both")], 3), ("pay growth", g["mix"] + g["within"] - g["gap"], 1e-6)]
    parts = [("prices", prices), ("mix", g["mix"]), ("beyond_prices", g["within"] - prices)]
    tables["an_why_pay_growth"] = [{"part": k, "year_start": int(y0), "year_end": int(y1), "rm": r(x, 0), "share_of_rise_pct": r(100 * x / g["gap"], 1)} for k, x in parts]
    S = "wages_occupation,cpi_2d_annual"
    for k, x in [("start", g["a"]), ("end", g["b"]), ("rise", g["gap"])] + parts:
        I(f"why.pay.{k}", "drivers", x, "RM", f"{y0}..{y1}", S)

    # ---------- E. output per worker by state: the sectors it has, or the output inside them
    have = lambda name: {x["date"] for x in t[name] if x["series"] == "abs"}
    d = max(have("productivity_state") & have("gdp_state_real_supply"))
    gdp = {(x["state"], x["sector"]): x["value"] for x in t["gdp_state_real_supply"] if x["series"] == "abs" and x["date"] == d and x["value"]}
    out = {(x["state"], x["sector"]): x["output_employment"] for x in t["productivity_state"] if x["series"] == "abs" and x["date"] == d and x["output_employment"]}
    cells = {}
    for (st, sec), v in out.items():
        if sec in ("p1", "p2", "p3", "p4", "p5") and (st, sec) in gdp and st not in ("Malaysia", "Supra"):
            cells.setdefault(st, {})[sec] = (gdp[(st, sec)] / v, v)  # jobs worked back from GDP and output per worker
    jobs, val = {}, {}
    for c in cells.values():
        for sec, (e, v) in c.items():
            jobs[sec] = jobs.get(sec, 0) + e
            val[sec] = val.get(sec, 0) + e * v
    ref = {sec: (jobs[sec], val[sec] / jobs[sec]) for sec in jobs}
    rows, far = [], []
    for st in sorted(cells):
        g = split_gap(ref, cells[st])
        off.append((f"output {st}", (g["mix"] + g["within"] - g["gap"]) / g["a"], 1e-6))
        apart = 100 * (g["b"] / out[(st, "p0")] - 1)
        if abs(apart) > 3:
            far.append(f"{st} {apart:+.1f}%")
        rows.append({"state": st, "year": int(d[:4]), "sectors_published": len(cells[st]), "output_per_worker": r(g["b"], 0), "all_states": r(g["a"], 0),
                     "gap_pct": r(100 * g["gap"] / g["a"], 1), "mix_pct": r(100 * g["mix"] / g["a"], 1), "within_pct": r(100 * g["within"] / g["a"], 1),
                     "from_published_pct": r(apart, 2)})
    tables["an_why_state_output"] = rows
    S = "productivity_state,gdp_state_real_supply"
    low = min(rows, key=lambda x: (x["gap_pct"], x["state"]))
    for k in ("gap_pct", "mix_pct", "within_pct"):
        I(f"why.output.lowest.{k}", "drivers", low[k], "%", d[:4], S, label=low["state"], note="Compared with all states together, excluding GDP not allocated to a state.")

    bad = [f"{k}: {x:+.4f}" for k, x, tol in off if abs(x) > tol]
    add("A33", "analysis", "error" if bad else "info", "fail" if bad else "pass", "The parts behind each headline figure add up to it and match the published totals",
        "; ".join(bad[:8]) if bad else f"{len(off)} comparisons: unemployment by state and by age, pay by group, output per worker by state.")
    add("A34", "analysis", "warning" if far else "info", "warn" if far else "pass", "Sector figures reproduce each state's published output per worker",
        ("More than 3% apart: " + "; ".join(far) + ". ") if far else f"{len(rows)} states within 3%.")


# ----------------------------------------------------------------------------- grocery prices beside pay, by state
# One of each: chicken leg, 30 grade C eggs, selayang, mustard greens, long beans, carrot, cucumber, tomato, onion, garlic, potato, sugar,
# packet oil, flour, instant noodles, Milo, soy sauce, milk powder (PriceCatcher item codes). A choice of common items, not a household's real shopping.
# No rice: no single rice product is reported by enough shops in every state.
GROCERIES = (1553, 1111, 2045, 1558, 98, 109, 113, 114, 1440, 1564, 1131, 1589, 918, 917, 1976, 2114, 214, 2025)
GROCERIES_NAMED = (1553, 1440, 1589)  # chicken, onion and sugar: the States page names them, so they must be in the basket
GROCERIES_MIN = 12  # fewer than this left in every state means the list needs a human look


def grocery_prices(t, tables, I, add):
    rows = t["pricecatcher_state"]
    date = rows[0]["date"]
    pay = {x["state"]: x["wages_median"] for x in t["wages_state"] if x["date"][:4] == date[:4] and x["sex"] == "both" and x["state"] != "Malaysia"}
    price = {}
    for x in rows:
        price.setdefault(int(x["item_code"]), {})[x["state"]] = x["price"]
    states = sorted(pay)
    used = [c for c in GROCERIES if c in price]
    cost = {s: sum(price[c][s] for c in used) for s in states}
    # Second opinion that does not depend on the list or on quantities: every widely sold item counts the same, each against its own middle price.
    level = {s: 100 * math.exp(mean(math.log(p[s] / _median(list(p.values()))) for p in price.values())) for s in states}
    mid_cost, mid_pay = _median(list(cost.values())), _median(list(pay.values()))
    tables["an_state_groceries"] = [{"state": s, "date": date, "basket_items": len(used), "basket_cost_rm": r(cost[s]), "basket_vs_middle_pct": r(pct(mid_cost, cost[s]), 1) + 0.0,
                                     "all_items_level": r(level[s], 1), "survey_wage_median": pay[s], "pay_vs_middle_pct": r(pct(mid_pay, pay[s]), 1) + 0.0}
                                    for s in sorted(states, key=lambda s: (-pay[s], s))]
    spread = lambda d: pct(min(d.values()), max(d.values()))
    top = lambda d, f: f(states, key=lambda s: d[s])
    P, S = ym(date), "pricecatcher_state"
    I("groceries.items", "geography", len(used), "items", P, S)
    I("groceries.items_all", "geography", len(price), "items", P, S, note="Items reported by enough shops in every state.")
    I("groceries.cost_high", "geography", cost[top(cost, max)], "RM", P, S, label=top(cost, max))
    I("groceries.cost_low", "geography", cost[top(cost, min)], "RM", P, S, label=top(cost, min))
    I("groceries.cost_spread", "geography", spread(cost), "%", P, S, note="Dearest state against the cheapest.")
    I("groceries.level_spread", "geography", spread(level), "%", P, S, note="The same, with every widely sold item counted equally.")
    I("groceries.pay_high", "geography", pay[top(pay, max)], "RM", date[:4], "wages_state", label=top(pay, max))
    I("groceries.pay_low", "geography", pay[top(pay, min)], "RM", date[:4], "wages_state", label=top(pay, min))
    I("groceries.pay_spread", "geography", spread(pay), "%", date[:4], "wages_state", note="Best-paid state against the lowest-paid.")
    full = len(used) >= GROCERIES_MIN and all(c in used for c in GROCERIES_NAMED)
    holds = full and spread(pay) > 2 * max(spread(cost), spread(level))
    add("A47", "analysis", "info" if holds else "error", "pass" if holds else "fail", "Grocery prices differ far less between states than pay does",
        f"{P}: {len(used)} of {len(GROCERIES)} listed items (at least {GROCERIES_MIN} needed) cost {spread(cost):.1f}% more in the dearest state than in the cheapest; "
        f"all {len(price)} widely sold items, counted equally, {spread(level):.1f}%. Median pay differs by {spread(pay):.1f}%. "
        "The States page says pay differs more than prices, so this must hold in both versions. Prices: KPDN PriceCatcher, groceries and household goods only, no rent.")


# ----------------------------------------------------------------------------- women in the labour force, by state
def women_by_state(t, tables, I, add):
    """Participation of women beside men in the latest year, and how it moved over the long run.
    Rates only across years: the population base changes in 2020, so head counts are used for the latest year alone.
    The two ends of the long run are three-year averages, because one survey year in a small state jumps."""
    S, SPAN = "lfs_state_sex", 3
    cell = {(x["state"], x["date"][:4], x["sex"]): x for x in t[S] if x["p_rate"] is not None}
    years, states = sorted({k[1] for k in cell}), sorted({k[0] for k in cell})
    y1, early, late = years[-1], years[:SPAN], years[-SPAN:]

    def average(state, sex, ys):
        got = [cell[(state, y, sex)]["p_rate"] for y in ys if (state, y, sex) in cell]
        return mean(got) if len(got) == len(ys) else None  # a state that joined the survey later has no early figure

    # Kuala Lumpur, Labuan and Putrajaya are cities; the yardstick for the arithmetic below is a state.
    best = max((s for s in states if not s.startswith("W.P.")), key=lambda s: cell[(s, y1, "female")]["p_rate"])
    mark = cell[(best, y1, "female")]["p_rate"]
    rows = []
    for s in states:
        w, m = cell[(s, y1, "female")], cell[(s, y1, "male")]
        a, b = average(s, "female", early), average(s, "female", late)
        rows.append({"state": s, "date": w["date"], "women_p_rate": w["p_rate"], "men_p_rate": m["p_rate"], "gap_pp": r(m["p_rate"] - w["p_rate"], 1),
                     "women_lf_k": w["lf"], "women_outside_k": w["lf_outside"], "women_early_avg": r(a, 1) if a is not None else None, "women_late_avg": r(b, 1),
                     "women_change_pp": r(b - a, 1) if a is not None else None,
                     "women_added_at_best_state_rate_k": r(max(0.0, mark / 100 * (w["lf"] + w["lf_outside"]) - w["lf"]), 1)})
    rows.sort(key=lambda x: (x["women_p_rate"], x["state"]))
    tables["an_women_state"] = rows
    nat = {x["sex"]: x for x in t["lfs_year_sex"] if x["date"][:4] == y1}
    lo, hi, men = rows[0], rows[-1], sorted(rows, key=lambda x: x["men_p_rate"])
    long_run = f"{early[0]}-{early[-1]}..{late[0]}-{late[-1]}"
    I("women.p_rate.lowest", "gender", lo["women_p_rate"], "%", y1, S, label=lo["state"])
    I("women.p_rate.highest", "gender", hi["women_p_rate"], "%", y1, S, label=hi["state"])
    I("women.men_p_rate.lowest", "gender", men[0]["men_p_rate"], "%", y1, S, label=men[0]["state"])
    I("women.men_p_rate.highest", "gender", men[-1]["men_p_rate"], "%", y1, S, label=men[-1]["state"])
    I("women.p_rate.best_state", "gender", mark, "%", y1, S, label=best, note="Highest among the 13 states; the federal territories are cities and are left out of this comparison.")
    I("women.added_at_best_state_rate", "gender", sum(x["women_added_at_best_state_rate_k"] for x in rows), "k", y1, S, label=best,
      note="Arithmetic, not a forecast: women aged 15-64 who would join if every place below that state's rate reached it.")
    moved = sorted((x for x in rows if x["women_change_pp"] is not None), key=lambda x: x["women_change_pp"])
    I("women.change.lowest", "gender", moved[0]["women_change_pp"], "pp", long_run, S, label=moved[0]["state"])
    I("women.change.highest", "gender", moved[-1]["women_change_pp"], "pp", long_run, S, label=moved[-1]["state"])
    for tag, ys in (("early", early), ("late", late)):
        I(f"women.national.{tag}", "gender", mean(x["p_rate"] for x in t["lfs_year_sex"] if x["sex"] == "female" and x["date"][:4] in ys), "%", f"{ys[0]}..{ys[-1]}", "lfs_year_sex", note="Average of three years.")
    off = max(abs(sum(cell[(s, y1, sex)][k] for s in states) - nat[sex][k]) / nat[sex][k] * 100 for sex in ("male", "female") for k in ("lf", "lf_outside"))
    rate = max(abs(100 * x["lf"] / (x["lf"] + x["lf_outside"]) - x["p_rate"]) for k, x in cell.items() if k[1] == y1)
    ok = off <= 0.5 and rate <= 0.3
    add("A49", "analysis", "info" if ok else "warning", "pass" if ok else "warn", "Women and men by state add up to the national survey",
        f"{y1}: the states add up to the national number of women and men within {off:.2f}%, and each participation rate follows from its own head counts within {rate:.2f} points.")


# ----------------------------------------------------------------------------- pay of non-citizen employees
LEVELS = ("none", "primary", "secondary", "tertiary")


def noncitizen_pay(t, tables, I, add):
    """Pay of non-citizens beside citizens, year by year, and how much of the gap in average pay goes with schooling.
    The split uses citizens' pay as the price of each education level: first what non-citizens would average if paid like citizens with the same schooling, then the rest.
    Pricing the levels at non-citizens' own pay gives a different size, so that version is kept beside it."""
    nc = {x["date"]: x for x in t["wages_noncitizen"] if x["sex"] == "both" and x["strata"] == "overall"}
    ws = {x["date"]: x for x in t["wages_state"] if x["state"] == "Malaysia" and x["sex"] == "both"}
    rows = [{"date": d, "noncitizen_median": nc[d]["wages_median"], "citizen_median": ws[d]["wages_median"], "median_ratio": r(nc[d]["wages_median"] / ws[d]["wages_median"], 3),
             "noncitizen_mean": nc[d]["wages_mean"], "citizen_mean": ws[d]["wages_mean"], "mean_ratio": r(nc[d]["wages_mean"] / ws[d]["wages_mean"], 3),
             "noncitizen_employees_k": nc[d]["recipients"]} for d in sorted(nc) if d in ws]
    tables["an_noncitizen_pay"] = rows
    S = "wages_noncitizen,wages_state"
    top = max(rows, key=lambda x: x["median_ratio"])
    for tag, x in (("first", rows[0]), ("highest", top), ("latest", rows[-1])):
        I(f"noncitizen.median_ratio.{tag}", "wages", x["median_ratio"], "ratio", x["date"][:4], S, note="Median pay of non-citizen employees divided by that of citizens.")

    na, ca = {}, {}
    for x in t["wages_noncitizen_education"]:
        na.setdefault(x["date"], {})[x["education"]] = x
    for x in t["wages_education"]:
        if x["sex"] == "both":
            ca.setdefault(x["date"], {})[x["education"]] = x
    out, worst, share = [], 0.0, {}
    for d in sorted(set(na) & set(ca)):
        a, b = na[d], ca[d]
        ta, tb = (sum(g[k]["recipients"] for k in LEVELS) for g in (a, b))
        sa, sb = ({k: g[k]["recipients"] / tot for k in LEVELS} for g, tot in ((a, ta), (b, tb)))
        built = lambda s, g: sum(s[k] * g[k]["wages_mean"] for k in LEVELS)
        A, B, like_citizens, like_schooling = built(sa, a), built(sb, b), built(sa, b), built(sb, a)
        worst = max(worst, abs(pct(a["overall"]["wages_mean"], A)), abs(pct(b["overall"]["wages_mean"], B)))
        share[d] = 100 * (B - like_citizens) / (B - A)
        for k in LEVELS:
            out.append({"date": d, "education": k, "noncitizen_employees_k": a[k]["recipients"], "noncitizen_share_pct": r(100 * sa[k], 1), "citizen_share_pct": r(100 * sb[k], 1),
                        "noncitizen_mean": a[k]["wages_mean"], "citizen_mean": b[k]["wages_mean"], "noncitizen_median": a[k]["wages_median"], "citizen_median": b[k]["wages_median"]})
    tables["an_noncitizen_education"] = out
    E, y = "wages_noncitizen_education,wages_education", d[:4]
    I("noncitizen.mean.latest", "wages", A, "RM", y, E)
    I("noncitizen.mean.citizens_latest", "wages", B, "RM", y, E)
    I("noncitizen.mean.paid_like_citizens", "wages", like_citizens, "RM", y, E, note="Average pay of non-citizens if each education level were paid the citizens' average for that level.")
    I("noncitizen.gap.schooling_share", "wages", share[d], "%", y, E, note="Part of the gap in average pay that goes with schooling, each level priced at citizens' pay. Arithmetic, not proof of cause.")
    I("noncitizen.gap.schooling_share_other_way", "wages", 100 * (like_schooling - A) / (B - A), "%", y, E, note="The same part with each level priced at non-citizens' own pay; above 100 when the few with tertiary education earn more than citizens do.")
    I("noncitizen.gap.schooling_share_min", "wages", min(share.values()), "%", f"{min(share)[:4]}..{y}", E, note="Lowest of all years, each level priced at citizens' pay.")
    I("noncitizen.gap.schooling_share_max", "wages", max(share.values()), "%", f"{min(share)[:4]}..{y}", E, note="Highest of all years, each level priced at citizens' pay.")
    for who, s in (("", sa), (".citizens", sb)):
        I(f"noncitizen.up_to_secondary{who}", "wages", 100 * (1 - s["tertiary"]), "%", y, E, note="Share of employees with no more than secondary education.")
    ok = worst <= 0.5
    add("A50", "analysis", "info" if ok else "error", "pass" if ok else "fail", "Pay by education rebuilds average pay of citizens and non-citizens",
        f"In every year from {min(share)[:4]} to {y} the four education levels, weighted by their number of employees, give the published average within {worst:.2f}%. "
        "The split of the pay gap on the page Pay by group depends on this.")
