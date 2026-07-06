import { useEffect, useMemo, useState } from "react";
import type { CMAReport } from "./cma-data";

const fmtMoney = (n: number) =>
  n.toLocaleString("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 });

const fmtDate = (iso: string) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
};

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
      <strong>Couldn’t load the CMA report.</strong>
      <p>{message}</p>
    </div>
  );
}

function Pill({ tone, children }: { tone: "green" | "amber" | "blue" | "grey"; children: React.ReactNode }) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}

function SpecCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="spec-card">
      <span className="spec-label">{label}</span>
      <span className="spec-value">{value}</span>
    </div>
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

  // Stats for the comparables table. This hook MUST run on every render to
  // obey the Rules of Hooks, so it lives BEFORE any early return and guards
  // against a null report internally. (Previously it sat after the loading/error
  // returns, which caused React error #310 -> blank page once data arrived.)
  const compStats = useMemo(() => {
    if (!report) return null;
    const adjPrices = report.comparables.map((c) => c.adjustedPrice).sort((a, b) => a - b);
    const min = adjPrices[0];
    const max = adjPrices[adjPrices.length - 1];
    const avg = Math.round(adjPrices.reduce((s, n) => s + n, 0) / adjPrices.length);
    const med = adjPrices[Math.floor(adjPrices.length / 2)];
    return { min, max, avg, med };
  }, [report]);

  if (loading) return <Spinner />;
  if (error || !report || !compStats) return <ErrorState message={error ?? "No data"} />;

  const { subject, comparables, valuation, suburb, market } = report;

  return (
    <div className="app">
      {/* ---- Header ---- */}
      <header className="hero">
        <div className="hero-inner">
          <Pill tone="blue">Comparative Market Analysis</Pill>
          <h1>{subject.address}, {subject.suburb} {subject.state} {subject.postcode}</h1>
          <p className="hero-sub">
            {subject.specs.beds} bed · {subject.specs.baths} bath · {subject.specs.cars} car ·{" "}
            {subject.specs.propertyType} · {subject.specs.landSizeSqm} m² land
          </p>
          <p className="hero-meta">
            Prepared {fmtDate(report.generatedAt)} · {subject.council} · Zoned {subject.zoning}
          </p>
        </div>
      </header>

      <main className="container">
        {/* ---- Estimated value range ---- */}
        <section className="card valuation">
          <div className="valuation-head">
            <h2>Estimated value range</h2>
            <Pill tone={valuation.confidence >= 80 ? "green" : "amber"}>
              {valuation.confidence}% confidence
            </Pill>
          </div>
          <div className="valuation-range">
            <div className="range-node">
              <span className="range-label">Low</span>
              <span className="range-value">{fmtMoney(valuation.low)}</span>
            </div>
            <div className="range-node range-median">
              <span className="range-label">Most likely</span>
              <span className="range-value">{fmtMoney(valuation.median)}</span>
            </div>
            <div className="range-node">
              <span className="range-label">High</span>
              <span className="range-value">{fmtMoney(valuation.high)}</span>
            </div>
          </div>
          <div className="valuation-bar">
            <div className="vbar-fill" />
          </div>
          <div className="valuation-rates">
            <span>≈ {fmtMoney(valuation.perSqmLand)}/m² land</span>
            <span>≈ {fmtMoney(valuation.perSqmBuilding)}/m² building</span>
          </div>
          <p className="valuation-method">{valuation.method}</p>
        </section>

        {/* ---- Subject property ---- */}
        <section className="card">
          <h2>Subject property</h2>
          <div className="spec-grid">
            <SpecCard label="Bedrooms" value={subject.specs.beds} />
            <SpecCard label="Bathrooms" value={subject.specs.baths} />
            <SpecCard label="Car spaces" value={subject.specs.cars} />
            <SpecCard label="Land size" value={`${subject.specs.landSizeSqm} m²`} />
            <SpecCard label="Building size" value={`${subject.specs.buildingSizeSqm} m²`} />
            <SpecCard label="Type" value={subject.specs.propertyType} />
            <SpecCard label="Year built" value={subject.specs.yearBuilt ?? "—"} />
            <SpecCard label="Council" value={subject.council} />
          </div>
          <h3 className="subhead">Key features</h3>
          <ul className="features">
            {subject.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>

          <h3 className="subhead">Sale history</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Event</th>
                <th className="num">Price</th>
              </tr>
            </thead>
            <tbody>
              {subject.saleHistory
                .slice()
                .reverse()
                .map((s, i) => (
                  <tr key={i}>
                    <td>{fmtDate(s.date)}</td>
                    <td className="cap">{s.type}</td>
                    <td className="num">{fmtMoney(s.price)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </section>

        {/* ---- Comparables ---- */}
        <section className="card">
          <div className="section-head">
            <h2>Comparable sales</h2>
            <Pill tone="grey">{comparables.length} properties · {Math.min(...comparables.map((c) => c.distanceKm)).toFixed(2)}–{Math.max(...comparables.map((c) => c.distanceKm)).toFixed(2)} km away</Pill>
          </div>

          <div className="comp-stats">
            <div><span>Lowest adj.</span><strong>{fmtMoney(compStats.min)}</strong></div>
            <div><span>Average adj.</span><strong>{fmtMoney(compStats.avg)}</strong></div>
            <div><span>Median adj.</span><strong>{fmtMoney(compStats.med)}</strong></div>
            <div><span>Highest adj.</span><strong>{fmtMoney(compStats.max)}</strong></div>
          </div>

          <div className="table-wrap">
            <table className="table comp-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>B/B/C</th>
                  <th className="num">Land</th>
                  <th className="num">Sale date</th>
                  <th className="num">Sale price</th>
                  <th className="num">Adjust.</th>
                  <th className="num">Adjusted</th>
                  <th>Match</th>
                </tr>
              </thead>
              <tbody>
                {comparables.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="comp-address">{c.address}</div>
                      <div className="comp-sub">{c.suburb} · {c.propertyType} · {c.distanceKm} km</div>
                    </td>
                    <td>{c.beds}/{c.baths}/{c.cars}</td>
                    <td className="num">{c.landSizeSqm} m²</td>
                    <td className="num">{fmtDate(c.saleDate)}</td>
                    <td className="num">{fmtMoney(c.salePrice)}</td>
                    <td className={`num ${c.adjustments.total >= 0 ? "pos" : "neg"}`}>
                      {c.adjustments.total >= 0 ? "+" : ""}{fmtMoney(c.adjustments.total)}
                    </td>
                    <td className="num strong">{fmtMoney(c.adjustedPrice)}</td>
                    <td className="match-cell">
                      <Bar value={c.similarity} max={100} color={c.similarity >= 85 ? "var(--green)" : "var(--amber)"} />
                      <span className="match-pct">{c.similarity}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="footnote">
            Adjustments account for land area, building area, beds, baths, car spaces, condition, location and time on market
            relative to the subject property.
          </p>
        </section>

        {/* ---- Suburb + market context ---- */}
        <div className="grid-2">
          <section className="card">
            <h2>Suburb profile — {suburb.name}</h2>
            <p className="narrative">{suburb.narrative}</p>
            <div className="demo-grid">
              <div className="demo-stat"><span>Population</span><strong>{suburb.demographics.population.toLocaleString("en-AU")}</strong></div>
              <div className="demo-stat"><span>Median age</span><strong>{suburb.demographics.medianAge}</strong></div>
              <div className="demo-stat"><span>Median household income</span><strong>{suburb.demographics.medianHouseholdIncome}</strong></div>
              <div className="demo-stat"><span>Median rent</span><strong>{fmtMoney(suburb.demographics.medianRent)}/wk</strong></div>
            </div>

            <h3 className="subhead">Dwelling mix</h3>
            <div className="bar-row">
              <span>Houses {suburb.demographics.dwellingStructure.houses}%</span>
              <Bar value={suburb.demographics.dwellingStructure.houses} max={100} color="var(--accent)" />
            </div>
            <div className="bar-row">
              <span>Units {suburb.demographics.dwellingStructure.units}%</span>
              <Bar value={suburb.demographics.dwellingStructure.units} max={100} color="var(--blue)" />
            </div>

            <h3 className="subhead">Tenure</h3>
            <div className="bar-row">
              <span>Owner-occupied {suburb.demographics.tenure.ownerOccupied}%</span>
              <Bar value={suburb.demographics.tenure.ownerOccupied} max={100} color="var(--green)" />
            </div>
            <div className="bar-row">
              <span>Rented {suburb.demographics.tenure.rented}%</span>
              <Bar value={suburb.demographics.tenure.rented} max={100} color="var(--amber)" />
            </div>
          </section>

          <section className="card">
            <h2>Market context</h2>
            <div className="market-condition">
              <Pill tone={market.marketCondition === "seller" ? "amber" : market.marketCondition === "buyer" ? "green" : "blue"}>
                {market.marketCondition === "seller" ? "Seller’s market" : market.marketCondition === "buyer" ? "Buyer’s market" : "Balanced market"}
              </Pill>
            </div>
            <div className="demo-grid">
              <div className="demo-stat"><span>Median house price</span><strong>{fmtMoney(market.medianHousePrice)}</strong></div>
              <div className="demo-stat"><span>Median unit price</span><strong>{fmtMoney(market.medianUnitPrice)}</strong></div>
              <div className="demo-stat"><span>Auction clearance</span><strong>{market.auctionClearanceRate}%</strong></div>
              <div className="demo-stat"><span>Days on market</span><strong>{market.daysOnMarket}</strong></div>
            </div>

            <h3 className="subhead">Price growth (houses)</h3>
            <div className="growth-grid">
              {[
                { label: "1 year", v: market.growth.oneYear },
                { label: "3 years", v: market.growth.threeYear },
                { label: "5 years", v: market.growth.fiveYear },
                { label: "10 years", v: market.growth.tenYear },
              ].map((g) => (
                <div key={g.label} className="growth-node">
                  <span className="growth-pct">{g.v > 0 ? "+" : ""}{g.v}%</span>
                  <Bar value={Math.abs(g.v)} max={80} color={g.v >= 0 ? "var(--green)" : "var(--red)"} />
                  <span className="growth-label">{g.label}</span>
                </div>
              ))}
            </div>
            <p className="narrative">{market.narrative}</p>
          </section>
        </div>

        {/* ---- Disclaimer ---- */}
        <section className="card disclaimer-card">
          <h2>⚠️ Demo data — read me</h2>
          <p>{report.disclaimer}</p>
        </section>
      </main>

      <footer className="footer">
        <p>Cloudflare Workers + React demo · Comparative Market Analysis report</p>
      </footer>
    </div>
  );
}

export default App;
