import { useEffect, useMemo, useState } from "react";
import type { CMAReport } from "./cma-data";

const fmtMoney = (n: number) =>
  n.toLocaleString("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 });

const fmtMoneyCompact = (n: number) => {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 2)}m`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}k`;
  return fmtMoney(n);
};

const fmtDate = (iso: string) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
};

/* ─── Loading / Error ─── */

function Spinner() {
  return (
    <div className="loading">
      <div className="spinner" />
      <p>Compiling comparative market analysis…</p>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="error-state">
      <div className="error-icon">!</div>
      <strong>Couldn’t load the CMA report.</strong>
      <p>{message}</p>
    </div>
  );
}

/* ─── Primitives ─── */

function Pill({ tone, children }: { tone: "green" | "amber" | "blue" | "grey" | "terra"; children: React.ReactNode }) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}

function SectionCard({ title, subtitle, pill, children, id }: {
  title: string; subtitle?: string; pill?: React.ReactNode; children: React.ReactNode; id?: string;
}) {
  return (
    <section className="card" id={id}>
      <div className="card-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="card-sub">{subtitle}</p>}
        </div>
        {pill}
      </div>
      {children}
    </section>
  );
}

function Bar({ value, max, color = "var(--accent)" }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="bar-track">
      <div className="bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

/* ─── Hero ─── */

function Hero({ report }: { report: CMAReport }) {
  const { subject } = report;
  return (
    <header className="hero">
      {subject.imageUrl && (
        <div className="hero-bg" style={{ backgroundImage: `url(${subject.imageUrl})` }} />
      )}
      <div className="hero-overlay" />
      <div className="hero-inner">
        <div className="hero-badge">
          <span className="hero-badge-label">CMA</span>
          <span className="hero-badge-date">Prepared {fmtDate(report.generatedAt)}</span>
        </div>
        <h1>{subject.address}</h1>
        <p className="hero-loc">{subject.suburb} {subject.state} {subject.postcode}</p>
        <div className="hero-specs">
          <span><strong>{subject.specs.beds}</strong> bed</span>
          <span className="dot" />
          <span><strong>{subject.specs.baths}</strong> bath</span>
          <span className="dot" />
          <span><strong>{subject.specs.cars}</strong> car</span>
          <span className="dot" />
          <span>{subject.specs.propertyType}</span>
          <span className="dot" />
          <span><strong>{subject.specs.landSizeSqm}</strong> m² land</span>
          {subject.specs.yearBuilt && (
            <>
              <span className="dot" />
              <span>Built <strong>{subject.specs.yearBuilt}</strong></span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

/* ─── Valuation ─── */

function ValuationSection({ report }: { report: CMAReport }) {
  const { valuation } = report;
  const range = valuation.high - valuation.low;
  const medPct = range > 0 ? ((valuation.median - valuation.low) / range) * 100 : 50;

  return (
    <SectionCard
      title="Estimated Value Range"
      subtitle="Derived from the sales comparison approach, cross-referenced with automated estimates"
      pill={<Pill tone={valuation.confidence >= 80 ? "green" : "amber"}>{valuation.confidence}% confidence</Pill>}
    >
      {/* Main range visualization */}
      <div className="val-main">
        <div className="val-nodes">
          <div className="val-node">
            <span className="val-label">Low</span>
            <span className="val-value">{fmtMoney(valuation.low)}</span>
          </div>
          <div className="val-node val-mid">
            <span className="val-label">Most Likely</span>
            <span className="val-value val-value-lg">{fmtMoney(valuation.median)}</span>
          </div>
          <div className="val-node">
            <span className="val-label">High</span>
            <span className="val-value">{fmtMoney(valuation.high)}</span>
          </div>
        </div>
        <div className="val-bar-wrap">
          <div className="val-bar" />
          <div className="val-marker" style={{ left: `${medPct}%` }}>
            <div className="val-marker-pin" />
          </div>
        </div>
      </div>

      {/* Per-m² rates */}
      <div className="val-rates">
        <div className="val-rate">
          <span className="val-rate-label">Land rate</span>
          <span className="val-rate-value">{fmtMoney(valuation.perSqmLand)}/m²</span>
        </div>
        <div className="val-rate">
          <span className="val-rate-label">Building rate</span>
          <span className="val-rate-value">{fmtMoney(valuation.perSqmBuilding)}/m²</span>
        </div>
      </div>

      {/* Automated estimates comparison */}
      {valuation.automatedEstimates && valuation.automatedEstimates.length > 0 && (
        <>
          <div className="subhead">Automated estimates for comparison</div>
          <div className="auto-grid">
            {valuation.automatedEstimates.map((est) => (
              <div key={est.source} className="auto-card">
                <div className="auto-source">{est.source}</div>
                <div className="auto-range">{fmtMoneyCompact(est.low)} – {fmtMoneyCompact(est.high)}</div>
                <div className="auto-mid">Mid: {fmtMoneyCompact(est.mid)}</div>
                <div className="auto-meta">
                  <Pill tone={est.confidence === "high" ? "green" : est.confidence === "medium" ? "amber" : "grey"}>
                    {est.confidence} confidence
                  </Pill>
                  <span className="auto-updated">Updated {est.updated}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <p className="val-method">{valuation.method}</p>
    </SectionCard>
  );
}

/* ─── Subject Property ─── */

function SubjectSection({ report }: { report: CMAReport }) {
  const { subject } = report;
  const specs = [
    { icon: "🛏", label: "Bedrooms", value: subject.specs.beds },
    { icon: "🚿", label: "Bathrooms", value: subject.specs.baths },
    { icon: "🚗", label: "Car Spaces", value: subject.specs.cars },
    { icon: "📐", label: "Land Size", value: `${subject.specs.landSizeSqm} m²` },
    { icon: "🏠", label: "Building", value: `${subject.specs.buildingSizeSqm} m²` },
    { icon: "🏗", label: "Type", value: subject.specs.propertyType },
    { icon: "📅", label: "Year Built", value: subject.specs.yearBuilt ?? "—" },
    { icon: "🏛", label: "Council", value: subject.council },
  ];

  return (
    <SectionCard title="Subject Property" subtitle="10 Mackenzie Street, Rozelle NSW 2039">
      {subject.description && <p className="narrative">{subject.description}</p>}

      <div className="spec-grid">
        {specs.map((s) => (
          <div key={s.label} className="spec-card">
            <span className="spec-icon">{s.icon}</span>
            <span className="spec-label">{s.label}</span>
            <span className="spec-value">{s.value}</span>
          </div>
        ))}
      </div>

      <div className="subhead">Key Features</div>
      <div className="features-grid">
        {subject.features.map((f) => (
          <div key={f} className="feature-item">
            <span className="feature-check">✓</span>
            {f}
          </div>
        ))}
      </div>

      <div className="subhead">Sale &amp; Rental History</div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Event</th>
              <th className="num">Price</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {subject.saleHistory.slice().reverse().map((s, i) => (
              <tr key={i}>
                <td className="nowrap">{fmtDate(s.date)}</td>
                <td>
                  <Pill tone={s.type === "sale" ? "terra" : "blue"}>
                    {s.type === "sale" ? "Sold" : "Rented"}
                  </Pill>
                </td>
                <td className="num strong">
                  {s.price > 0 ? (s.type === "rental" ? `${fmtMoney(s.price)}/wk` : fmtMoney(s.price)) : "—"}
                </td>
                <td className="muted">{s.notes ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

/* ─── Comparables ─── */

function ComparablesSection({ report }: { report: CMAReport }) {
  const { comparables } = report;
  const adjPrices = comparables.map((c) => c.adjustedPrice).sort((a, b) => a - b);
  const stats = useMemo(() => {
    const min = adjPrices[0];
    const max = adjPrices[adjPrices.length - 1];
    const avg = Math.round(adjPrices.reduce((s, n) => s + n, 0) / adjPrices.length);
    const med = adjPrices[Math.floor(adjPrices.length / 2)];
    return { min, max, avg, med };
  }, [adjPrices]);

  const minDist = Math.min(...comparables.map((c) => c.distanceKm));
  const maxDist = Math.max(...comparables.map((c) => c.distanceKm));

  return (
    <SectionCard
      title="Comparable Sales"
      subtitle={`${comparables.length} recent house sales within ${minDist.toFixed(2)}–${maxDist.toFixed(2)} km`}
      pill={<Pill tone="grey">Adjusted to subject</Pill>}
    >
      <div className="comp-stats">
        <div className="stat-box"><span>Lowest</span><strong>{fmtMoney(stats.min)}</strong></div>
        <div className="stat-box"><span>Average</span><strong>{fmtMoney(stats.avg)}</strong></div>
        <div className="stat-box stat-box-accent"><span>Median</span><strong>{fmtMoney(stats.med)}</strong></div>
        <div className="stat-box"><span>Highest</span><strong>{fmtMoney(stats.max)}</strong></div>
      </div>

      <div className="table-wrap">
        <table className="table comp-table">
          <thead>
            <tr>
              <th>Property</th>
              <th className="center">B/B/C</th>
              <th className="num">Land</th>
              <th className="num">Sold</th>
              <th className="num">Price</th>
              <th className="num">Adj.</th>
              <th className="num">Adjusted</th>
              <th className="center">Match</th>
            </tr>
          </thead>
          <tbody>
            {comparables.map((c) => (
              <tr key={c.id}>
                <td>
                  <div className="comp-address">{c.address}</div>
                  <div className="comp-meta">
                    {c.suburb} · {c.propertyType} · {c.distanceKm} km
                    {c.agent && <span className="comp-agent"> · {c.agent}</span>}
                  </div>
                </td>
                <td className="center">{c.beds}/{c.baths}/{c.cars}</td>
                <td className="num">{c.landSizeSqm} m²</td>
                <td className="num nowrap">{fmtDate(c.saleDate)}</td>
                <td className="num">{fmtMoney(c.salePrice)}</td>
                <td className={`num ${c.adjustments.total >= 0 ? "pos" : "neg"}`}>
                  {c.adjustments.total >= 0 ? "+" : ""}{fmtMoney(c.adjustments.total)}
                </td>
                <td className="num strong">{fmtMoney(c.adjustedPrice)}</td>
                <td className="match-cell">
                  <Bar value={c.similarity} max={100} color={c.similarity >= 88 ? "var(--green)" : c.similarity >= 82 ? "var(--amber)" : "var(--ink-soft)"} />
                  <span className="match-pct">{c.similarity}%</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="footnote">
        Adjustments account for land area (≈$3,500/m²), building area (≈$3,000/m²), bedrooms (≈$100k),
        bathrooms (≈$50k), car spaces (≈$70k), condition, location, and time-on-market (≈5% p.a.) relative
        to the subject property.
      </p>
    </SectionCard>
  );
}

/* ─── Suburb & Market ─── */

function SuburbSection({ report }: { report: CMAReport }) {
  const { suburb } = report;
  const d = suburb.demographics;
  return (
    <SectionCard title={`Suburb Profile — ${suburb.name}`}>
      <p className="narrative">{suburb.narrative}</p>

      <div className="demo-grid">
        <div className="demo-stat"><span>Population</span><strong>{d.population.toLocaleString("en-AU")}</strong></div>
        <div className="demo-stat"><span>Median Age</span><strong>{d.medianAge}</strong></div>
        <div className="demo-stat"><span>Median Household Income</span><strong>{d.medianHouseholdIncome}</strong></div>
        <div className="demo-stat"><span>Median Rent (houses)</span><strong>{fmtMoney(d.medianRent)}/wk</strong></div>
      </div>

      <div className="subhead">Dwelling Mix</div>
      <div className="bar-row">
        <div className="bar-row-head"><span>Houses &amp; semis</span><span className="bar-pct">{d.dwellingStructure.houses}%</span></div>
        <Bar value={d.dwellingStructure.houses} max={100} color="var(--accent)" />
      </div>
      <div className="bar-row">
        <div className="bar-row-head"><span>Units &amp; apartments</span><span className="bar-pct">{d.dwellingStructure.units}%</span></div>
        <Bar value={d.dwellingStructure.units} max={100} color="var(--blue)" />
      </div>

      <div className="subhead">Tenure</div>
      <div className="bar-row">
        <div className="bar-row-head"><span>Owner-occupied</span><span className="bar-pct">{d.tenure.ownerOccupied}%</span></div>
        <Bar value={d.tenure.ownerOccupied} max={100} color="var(--green)" />
      </div>
      <div className="bar-row">
        <div className="bar-row-head"><span>Rented</span><span className="bar-pct">{d.tenure.rented}%</span></div>
        <Bar value={d.tenure.rented} max={100} color="var(--amber)" />
      </div>
    </SectionCard>
  );
}

function MarketSection({ report }: { report: CMAReport }) {
  const { market } = report;
  const conditionLabel = market.marketCondition === "seller" ? "Seller’s Market" : market.marketCondition === "buyer" ? "Buyer’s Market" : "Balanced Market";
  const conditionTone = market.marketCondition === "seller" ? "amber" : market.marketCondition === "buyer" ? "green" : "blue";

  return (
    <SectionCard title="Market Context" pill={<Pill tone={conditionTone as "amber" | "green" | "blue"}>{conditionLabel}</Pill>}>
      <div className="demo-grid">
        <div className="demo-stat"><span>Median House Price</span><strong>{fmtMoney(market.medianHousePrice)}</strong></div>
        <div className="demo-stat"><span>Median Unit Price</span><strong>{fmtMoney(market.medianUnitPrice)}</strong></div>
        <div className="demo-stat"><span>Auction Clearance</span><strong>{market.auctionClearanceRate}%</strong></div>
        <div className="demo-stat"><span>Days on Market</span><strong>{market.daysOnMarket}</strong></div>
      </div>

      <div className="subhead">House Price Growth</div>
      <div className="growth-grid">
        {[
          { label: "1 year", v: market.growth.oneYear },
          { label: "3 years", v: market.growth.threeYear },
          { label: "5 years", v: market.growth.fiveYear },
          { label: "10 years", v: market.growth.tenYear },
        ].map((g) => (
          <div key={g.label} className="growth-card">
            <span className="growth-pct">{g.v > 0 ? "+" : ""}{g.v}%</span>
            <Bar value={Math.abs(g.v)} max={80} color={g.v >= 0 ? "var(--green)" : "var(--red)"} />
            <span className="growth-label">{g.label}</span>
          </div>
        ))}
      </div>
      <p className="narrative">{market.narrative}</p>
    </SectionCard>
  );
}

/* ─── Sources ─── */

function SourcesSection({ report }: { report: CMAReport }) {
  return (
    <SectionCard title="Data Sources & Disclaimer">
      <div className="sources-grid">
        {report.sources.map((src) => (
          <a key={src.url} href={src.url} target="_blank" rel="noopener noreferrer" className="source-item">
            <div className="source-name">{src.name}</div>
            <div className="source-note">{src.note}</div>
          </a>
        ))}
      </div>
      <div className="disclaimer">
        <p>{report.disclaimer}</p>
      </div>
    </SectionCard>
  );
}

/* ─── App ─── */

function App() {
  const [report, setReport] = useState<CMAReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/cma")
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return (await r.json()) as CMAReport;
      })
      .then((data) => {
        if (!cancelled) {
          setReport(data);
          setLoading(false);
        }
      })
      .catch((e: Error) => {
        if (!cancelled) {
          setError(e.message || "Unknown error");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <Spinner />;
  if (error || !report) return <ErrorState message={error ?? "No data"} />;

  return (
    <div className="app">
      <Hero report={report} />
      <main className="container">
        <ValuationSection report={report} />
        <SubjectSection report={report} />
        <ComparablesSection report={report} />
        <div className="grid-2">
          <SuburbSection report={report} />
          <MarketSection report={report} />
        </div>
        <SourcesSection report={report} />
      </main>
      <footer className="footer">
        <p>Comparative Market Analysis · 10 Mackenzie Street, Rozelle NSW 2039</p>
        <p className="footer-sub">Data sourced from public Australian property records · Research conducted July 2026</p>
      </footer>
    </div>
  );
}

export default App;
