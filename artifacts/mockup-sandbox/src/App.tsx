import React, { useState, useMemo } from "react";
import {
  BarChart, Bar, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie,
  Legend, RadialBarChart, RadialBar
} from "recharts";
import {
  Users, Repeat, Layers, TrendingUp, DollarSign,
  ArrowUpRight, ArrowDownRight, Calendar, Filter, ChevronDown,
  Grid3x3, Activity, Award, Network
} from "lucide-react";

/* ============================ THEME ============================ */
const NB = {
  blue: "#0B4DA2",      // Neighborly primary
  blueDk: "#073366",
  blueLt: "#3B7DD8",
  sky: "#7FB2EF",
  mist: "#EAF1FB",
  ink: "#11233B",
  slate: "#5A6B82",
  line: "#E3E9F2",
  bg: "#F5F8FD",
  white: "#FFFFFF",
  green: "#1E9E6A",
  amber: "#E0922F",
  red: "#D2484B",
};
const SERIES = [NB.blue, NB.blueLt, NB.sky, NB.amber, NB.green, "#8E6FC9", "#D2484B", "#2BB3C0"];

/* ============================ MOCK DATA ============================ */
const BRANDS = [
  "Mr. Rooter", "Aire Serv", "Mr. Electric", "Glass Doctor", "Molly Maid",
  "Mr. Handyman", "Rainbow Restoration", "Five Star Painting", "Mr. Appliance",
  "Window Genie", "Real Property Mgmt", "The Grounds Guys", "ProTect Painters",
  "Dryer Vent Wizard", "Junk King", "Bio-One", "Mosquito Joe", "HouseMaster",
  "Precision Door", "Lawn Pride",
];

const kpis = {
  newCustomers: { value: 642, delta: 12.4, spark: [410,448,471,502,540,571,608,642] },
  sbc: { value: 1840, delta: 3.1, spark: [1690,1715,1738,1762,1781,1799,1820,1840] },
  mbc: { value: 386, delta: 18.7, spark: [255,278,298,318,335,352,370,386] },
  sbcToMbc: { value: 174, delta: 21.3, spark: [98,112,124,138,149,158,167,174] },
  newBrandByMbc: { value: 263, delta: 9.8, spark: [190,205,215,228,237,248,256,263] },
  platformRevenue: { value: 35.2, delta: 14.1, spark: [21,24,26,29,31,33,34,35.2] },
};

const portalRevenueByBrand = [
  { brand: "Mr. Rooter", collected: 6400, booked: 2800 },
  { brand: "Aire Serv", collected: 5300, booked: 2300 },
  { brand: "Molly Maid", collected: 4500, booked: 1900 },
  { brand: "Mr. Electric", collected: 3300, booked: 1800 },
  { brand: "Glass Doctor", collected: 2700, booked: 1300 },
  { brand: "Five Star Painting", collected: 2300, booked: 1100 },
  { brand: "Mr. Handyman", collected: 1900, booked: 1000 },
  { brand: "Mr. Appliance", collected: 1600, booked: 800 },
  { brand: "Rainbow Restoration", collected: 1400, booked: 700 },
  { brand: "Window Genie", collected: 1100, booked: 600 },
];

const topBrandsOverall = [
  { brand: "Mr. Rooter", bookings: 178 }, { brand: "Aire Serv", bookings: 149 },
  { brand: "Molly Maid", bookings: 131 }, { brand: "Mr. Electric", bookings: 116 },
  { brand: "Glass Doctor", bookings: 97 }, { brand: "Mr. Handyman", bookings: 84 },
  { brand: "Five Star Painting", bookings: 71 }, { brand: "Mr. Appliance", bookings: 62 },
];

const topBrandsByType = [
  { brand: "Mr. Rooter", SBC: 112, MBC: 66 },
  { brand: "Aire Serv", SBC: 98, MBC: 51 },
  { brand: "Molly Maid", SBC: 83, MBC: 48 },
  { brand: "Mr. Electric", SBC: 71, MBC: 45 },
  { brand: "Glass Doctor", SBC: 58, MBC: 39 },
  { brand: "Mr. Handyman", SBC: 49, MBC: 35 },
];

// Affinity: rows = current brand, cols = newly booked brand. value = % of crossover.
const affinityBrands = ["Rooter", "Aire Serv", "Electric", "Molly Maid", "Handyman", "Glass Dr"];
function makeAffinity(seed) {
  return affinityBrands.map((from, i) =>
    affinityBrands.map((to, j) => {
      if (i === j) return null;
      const base = ((i * 7 + j * 13 + seed * 5) % 38) + 4;
      return base;
    })
  );
}
const affinityNew = makeAffinity(1);
const affinitySBC = makeAffinity(3);
const affinityMBC = makeAffinity(6);

/* ---- Neighborly App lead-to-job lifecycle (App-sourced; lives on Revenue & Bookings) ---- */
const appFunnel = {
  // Generic
  leadsTotal: 1487,          // leads generated to date from the App
  jobsConverted: 812,        // leads converted to a job
  jobsCompleted: 571,        // converted jobs completed
  jobsScheduled: 193,        // converted jobs scheduled (not yet completed)
  // Before submission — who submitted leads
  submittedMBC: 284,
  submittedSBC: 479,
  // (remaining lead submitters are brand-new, not yet SBC/MBC)
  // After submission — outcomes
  firstLeadInApp: 348,       // customers who submitted their FIRST lead in the App
  sbcBecameMbc: 174,         // existing SBCs that became MBC
  newToMbcViaApp: 46,        // new customers who became MBC by booking all jobs from the App
  sbcSameBrand: 291,         // SBCs who booked a job with the same brand
  mbcSameBrand: 218,         // MBCs who booked a job with one of their existing brands
  // Revenue ($, absolute)
  revenueCollected: 35200,   // collected from Customer Portal jobs (to date)
  revenueBooked: 52400,      // booked (contracted) from Customer Portal jobs
};
const submittedTotal = appFunnel.submittedMBC + appFunnel.submittedSBC;
const pct = (part, whole) => `${((part / whole) * 100).toFixed(1)}%`;

// Brand success: converted / completed / booked jobs by brand
const brandSuccess = [
  { brand: "Mr. Rooter", converted: 142, completed: 101, booked: 178 },
  { brand: "Aire Serv", converted: 121, completed: 86, booked: 149 },
  { brand: "Molly Maid", converted: 108, completed: 82, booked: 131 },
  { brand: "Mr. Electric", converted: 94, completed: 64, booked: 116 },
  { brand: "Glass Doctor", converted: 78, completed: 55, booked: 97 },
  { brand: "Mr. Handyman", converted: 66, completed: 47, booked: 84 },
  { brand: "Five Star Painting", converted: 54, completed: 37, booked: 71 },
  { brand: "Mr. Appliance", converted: 49, completed: 36, booked: 62 },
];

/* ============================ HELPERS ============================ */
const fmt = (n) => n >= 1000 ? n.toLocaleString("en-US") : `${n}`;
const fmtAbs = (n) => n.toLocaleString("en-US");
const money = (n) => {
  if (n >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
  return "$" + n.toLocaleString("en-US");
};
const fmtCompact = (n) => {
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(0) + "K";
  return `${n}`;
};

/* ============================ SMALL COMPONENTS ============================ */
function Spark({ data, color = NB.blue }) {
  const pts = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={36}>
      <AreaChart data={pts} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`g-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2}
          fill={`url(#g-${color})`} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function Kpi({ icon: Icon, label, value, suffix, delta, spark, accent = NB.blue, prefix, sub }) {
  const up = delta >= 0;
  return (
    <div style={S.kpi}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ ...S.kpiIcon, background: accent + "14", color: accent }}>
          <Icon size={18} strokeWidth={2.2} />
        </div>
        <div style={{ ...S.delta, color: up ? NB.green : NB.red, background: (up ? NB.green : NB.red) + "12" }}>
          {up ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {Math.abs(delta)}%
        </div>
      </div>
      <div style={S.kpiLabel}>{label}</div>
      <div style={S.kpiValue}>
        {prefix}{value}{suffix}
        {sub && <span style={{ ...S.kpiSub, color: accent }}>{sub}</span>}
      </div>
      <div style={{ marginTop: 6 }}><Spark data={spark} color={accent} /></div>
    </div>
  );
}

function Stat({ label, value, pct, accent = NB.blue, hint }) {
  return (
    <div style={S.stat}>
      <div style={S.statLabel}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: "auto" }}>
        <div style={{ ...S.statValue, color: accent }}>{value}</div>
        {pct && <div style={{ ...S.statPct, background: accent + "14", color: accent }}>{pct}</div>}
      </div>
      {hint && <div style={S.statHint}>{hint}</div>}
    </div>
  );
}

function Card({ title, subtitle, children, span = 1, badge }) {
  return (
    <div style={{ ...S.card, gridColumn: `span ${span}` }}>
      <div style={S.cardHead}>
        <div>
          <div style={S.cardTitle}>{title}</div>
          {subtitle && <div style={S.cardSub}>{subtitle}</div>}
        </div>
        {badge && <span style={S.badge}>{badge}</span>}
      </div>
      {children}
    </div>
  );
}

function ChartTooltip({ active, payload, label, unit = "", moneyAxis = false }) {
  if (!active || !payload?.length) return null;
  const fmtVal = (v) => {
    if (moneyAxis && typeof v === "number") {
      if (v >= 1e6) return "$" + (v / 1e6).toFixed(2) + "M";
      if (v >= 1e3) return "$" + (v / 1e3).toFixed(0) + "K";
      return "$" + v.toLocaleString();
    }
    return typeof v === "number" ? v.toLocaleString() : v;
  };
  return (
    <div style={S.tip}>
      {label && <div style={S.tipLabel}>{label}</div>}
      {payload.map((p, i) => (
        <div key={i} style={S.tipRow}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: p.color || p.fill }} />
          <span style={{ color: NB.slate }}>{p.name}</span>
          <span style={{ marginLeft: "auto", fontWeight: 700, color: NB.ink }}>
            {moneyAxis ? "" : (unit === "$" ? "$" : "")}{fmtVal(p.value)}{unit === "%" ? "%" : ""}{unit === "M" ? "M" : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

function Affinity({ matrix }) {
  const max = 42;
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 360 }}>
        <thead>
          <tr>
            <th style={S.afCorner}>from \ to</th>
            {affinityBrands.map((b) => (
              <th key={b} style={S.afColHead}>{b}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i}>
              <td style={S.afRowHead}>{affinityBrands[i]}</td>
              {row.map((v, j) => {
                if (v === null) return <td key={j} style={{ ...S.afCell, background: NB.bg }} />;
                const a = Math.min(v / max, 1);
                return (
                  <td key={j} style={{ ...S.afCell, background: `rgba(11,77,162,${0.08 + a * 0.82})`, color: a > 0.5 ? "#fff" : NB.ink }}>
                    {v}%
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ============================ PAGES ============================ */
function PageOverview() {
  const convStory = [
    { stage: "Leads generated", count: appFunnel.leadsTotal },
    { stage: "Converted to job", count: appFunnel.jobsConverted },
    { stage: "Completed", count: appFunnel.jobsCompleted },
    { stage: "Scheduled", count: appFunnel.jobsScheduled },
  ];
  return (
    <>
      <p style={S.note}>
        The story of every Customer Portal lead, start to finish: how many leads come in, how many become
        jobs, and how those jobs split between completed and scheduled. Then who is submitting — single-brand
        (SBC) vs multi-brand (MBC) customers — and what they do next.
      </p>

      <div style={S.trustBanner}>
        <span style={S.trustDot} />
        <span><strong>97.8%</strong> CUP identity match rate</span>
        <span style={S.trustNote}>customers reliably unified across all 20 brands</span>
      </div>

      {/* ============ ACT 1 — LEADS TO JOBS ============ */}
      <div style={S.divider}>
        <span style={S.dividerLine} />
        <span style={S.dividerText}>1 · From leads to completed jobs</span>
        <span style={S.dividerLine} />
      </div>

      <div style={S.statGrid}>
        <Stat label="Leads generated" value={fmtAbs(appFunnel.leadsTotal)} accent={NB.blue} hint="From the Customer Portal, to date" />
        <Stat label="Converted to a job" value={fmtAbs(appFunnel.jobsConverted)} pct={pct(appFunnel.jobsConverted, appFunnel.leadsTotal)} accent={NB.blueLt} hint="of all leads" />
        <Stat label="Jobs completed" value={fmtAbs(appFunnel.jobsCompleted)} pct={pct(appFunnel.jobsCompleted, appFunnel.jobsConverted)} accent={NB.green} hint="of converted jobs" />
        <Stat label="Jobs scheduled" value={fmtAbs(appFunnel.jobsScheduled)} pct={pct(appFunnel.jobsScheduled, appFunnel.jobsConverted)} accent={NB.amber} hint="of converted jobs · upcoming" />
      </div>

      <div style={S.grid2}>
        <Card title="The lead-to-job funnel" subtitle="Each step as leads progress to completed work">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={convStory} layout="vertical" margin={{ top: 4, right: 40, left: 8, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={NB.line} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12, fill: NB.slate }} axisLine={false} tickLine={false} tickFormatter={fmtAbs} />
              <YAxis type="category" dataKey="stage" tick={{ fontSize: 12, fill: NB.ink }} axisLine={false} tickLine={false} width={108} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="count" name="Count" radius={[0, 5, 5, 0]} barSize={30} label={{ position: "right", fontSize: 12, fill: NB.ink, formatter: fmtAbs }}>
                {convStory.map((e, i) => <Cell key={i} fill={[NB.blue, NB.blueLt, NB.green, NB.amber][i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Converted jobs — completed vs scheduled" subtitle="Where converted jobs stand today">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={[
                { name: "Completed", value: appFunnel.jobsCompleted },
                { name: "Scheduled (future)", value: appFunnel.jobsScheduled },
              ]} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2}>
                {[NB.green, NB.amber].map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ============ ACT 2 — BEFORE SUBMISSION ============ */}
      <div style={S.divider}>
        <span style={S.dividerLine} />
        <span style={S.dividerText}>2 · Who's Booking — the audience submitting leads</span>
        <span style={S.dividerLine} />
      </div>

      <div style={S.grid2}>
        <div>
          <div style={S.statGrid}>
            <Stat label="Submitters who are SBC" value={fmtAbs(appFunnel.submittedSBC)} pct={pct(appFunnel.submittedSBC, submittedTotal)} accent={NB.blueLt} hint="Single-brand customers" />
            <Stat label="Submitters who are MBC" value={fmtAbs(appFunnel.submittedMBC)} pct={pct(appFunnel.submittedMBC, submittedTotal)} accent={NB.amber} hint="Multi-brand customers" />
          </div>
        </div>
        <Card title="Lead submitters — SBC vs MBC" subtitle="Share of known customers submitting CP leads">
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie data={[
                { name: "SBC", value: appFunnel.submittedSBC },
                { name: "MBC", value: appFunnel.submittedMBC },
              ]} dataKey="value" nameKey="name" innerRadius={56} outerRadius={90} paddingAngle={2}>
                {[NB.blueLt, NB.amber].map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* ============ ACT 3 — AFTER SUBMISSION ============ */}
      <div style={S.divider}>
        <span style={S.dividerLine} />
        <span style={S.dividerText}>3 · How They Engage — customers acting on the portal</span>
        <span style={S.dividerLine} />
      </div>

      <div style={S.statGrid}>
        <Stat label="Submitted their first lead in the Portal" value={fmtAbs(appFunnel.firstLeadInApp)} accent={NB.blue} hint="First-ever Portal submission" />
        <Stat label="Existing SBCs who became MBC" value={fmtAbs(appFunnel.sbcBecameMbc)} accent={NB.green} hint="Crossed into a second brand" />
        <Stat label="New customers who became MBC via the Portal" value={fmtAbs(appFunnel.newToMbcViaApp)} accent="#8E6FC9" hint="All their jobs booked in the Portal" />
        <Stat label="SBCs who booked with their same brand" value={fmtAbs(appFunnel.sbcSameBrand)} accent={NB.blueLt} hint="Stayed within their brand" />
        <Stat label="MBCs who booked with one of their brands" value={fmtAbs(appFunnel.mbcSameBrand)} accent={NB.blueDk} hint="Repeat within their portfolio" />
      </div>

      {/* ============ BRAND SUCCESS ============ */}
      <div style={S.divider}>
        <span style={S.dividerLine} />
        <span style={S.dividerText}>Brand success — jobs by brand</span>
        <span style={S.dividerLine} />
      </div>

      <div style={S.grid1}>
        <Card title="Booked, converted & completed jobs by brand" subtitle="Customer Portal job performance per brand">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={brandSuccess} margin={{ top: 8, right: 8, left: -8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={NB.line} vertical={false} />
              <XAxis dataKey="brand" tick={{ fontSize: 10.5, fill: NB.slate }} axisLine={false} tickLine={false} angle={-22} textAnchor="end" height={68} interval={0} />
              <YAxis tick={{ fontSize: 12, fill: NB.slate }} axisLine={false} tickLine={false} tickFormatter={fmtCompact} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="booked" name="Booked" radius={[4, 4, 0, 0]} barSize={16} fill={NB.sky} />
              <Bar dataKey="converted" name="Converted" radius={[4, 4, 0, 0]} barSize={16} fill={NB.blue} />
              <Bar dataKey="completed" name="Completed" radius={[4, 4, 0, 0]} barSize={16} fill={NB.green} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </>
  );
}

function PageRevenue() {
  const totalRev = appFunnel.revenueBooked;            // total contracted value
  const collected = appFunnel.revenueCollected;        // cash received
  const outstanding = totalRev - collected;            // booked but not yet collected
  const collectedPct = pct(collected, totalRev);
  const outstandingPct = pct(outstanding, totalRev);
  return (
    <>
      <div style={S.sectionLabel}>Revenue & Booking Performance</div>
      <div style={S.kpiGrid}>
        <Kpi icon={DollarSign} label="Total revenue" value={money(totalRev)} delta={19.2} spark={[32,36,40,44,47,49,51,52.4]} accent={NB.blue} />
        <Kpi icon={DollarSign} label="Collected" value={money(collected)} sub={collectedPct} delta={16.8} spark={[21,24,26,29,31,33,34,35.2]} accent={NB.green} />
        <Kpi icon={Award} label="Booked (outstanding)" value={money(outstanding)} sub={outstandingPct} delta={9.4} spark={[11,12,14,15,16,16.5,17,17.2]} accent={NB.amber} />
        <Kpi icon={TrendingUp} label="Avg. revenue / job" value="$65" delta={6.4} spark={[57,59,60,61,62,63,64,65]} accent={NB.blueLt} />
        <Kpi icon={Activity} label="Jobs booked" value={fmtAbs(812)} delta={11.0} spark={[580,630,670,710,750,780,800,812]} accent={NB.blueDk} />
        <Kpi icon={Repeat} label="MBC vs SBC spend" value={2.3} suffix="x" delta={8.1} spark={[1.9,2,2.05,2.1,2.15,2.2,2.25,2.3]} accent="#8E6FC9" />
      </div>

      <div style={S.sectionLabel}>Total revenue — collected vs booked</div>
      <div style={S.grid2}>
        <Card title="Revenue breakdown" subtitle="Share of total contracted value">
          <div style={S.revBar}>
            <div style={{ ...S.revSeg, width: collectedPct, background: NB.green }}>
              <span style={S.revSegLabel}>{collectedPct}</span>
            </div>
            <div style={{ ...S.revSeg, width: outstandingPct, background: NB.amber }}>
              <span style={S.revSegLabel}>{outstandingPct}</span>
            </div>
          </div>
          <div style={S.revLegend}>
            <div style={S.revLegItem}>
              <span style={{ ...S.revDot, background: NB.green }} />
              <div>
                <div style={S.revLegLabel}>Collected</div>
                <div style={S.revLegVal}>{money(collected)} <span style={S.revLegPct}>· {collectedPct} of total</span></div>
              </div>
            </div>
            <div style={S.revLegItem}>
              <span style={{ ...S.revDot, background: NB.amber }} />
              <div>
                <div style={S.revLegLabel}>Booked (outstanding)</div>
                <div style={S.revLegVal}>{money(outstanding)} <span style={S.revLegPct}>· {outstandingPct} of total</span></div>
              </div>
            </div>
            <div style={{ ...S.revLegItem, borderTop: `1px solid ${NB.line}`, paddingTop: 10, marginTop: 2 }}>
              <span style={{ ...S.revDot, background: NB.blue }} />
              <div>
                <div style={S.revLegLabel}>Total revenue</div>
                <div style={S.revLegVal}>{money(totalRev)} <span style={S.revLegPct}>· 100%</span></div>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Collected vs booked" subtitle="Of total contracted value">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={[
                { name: "Collected", value: collected },
                { name: "Booked (outstanding)", value: outstanding },
              ]} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2}>
                {[NB.green, NB.amber].map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip content={<ChartTooltip moneyAxis />} />
              <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={S.grid2}>
        <Card title="Revenue from Customer Portal leads" subtitle="By brand · collected vs booked">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={portalRevenueByBrand} margin={{ top: 8, right: 8, left: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={NB.line} vertical={false} />
              <XAxis dataKey="brand" tick={{ fontSize: 10, fill: NB.slate }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={70} interval={0} />
              <YAxis tick={{ fontSize: 12, fill: NB.slate }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(1)}K`} />
              <Tooltip content={<ChartTooltip moneyAxis />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="collected" name="Collected" stackId="rev" barSize={28} fill={NB.green} />
              <Bar dataKey="booked" name="Booked (outstanding)" stackId="rev" radius={[5, 5, 0, 0]} barSize={28} fill={NB.amber} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Top brands booked overall" subtitle="Total bookings across all customers">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topBrandsOverall} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={NB.line} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12, fill: NB.slate }} axisLine={false} tickLine={false} tickFormatter={fmtCompact} />
              <YAxis type="category" dataKey="brand" tick={{ fontSize: 11, fill: NB.ink }} axisLine={false} tickLine={false} width={120} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="bookings" name="Bookings" radius={[0, 5, 5, 0]} barSize={20} fill={NB.blueLt} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={S.grid1}>
        <Card title="Top brands booked — SBC vs MBC" subtitle="Single-brand vs multi-brand customer demand">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topBrandsByType} margin={{ top: 8, right: 8, left: -8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={NB.line} vertical={false} />
              <XAxis dataKey="brand" tick={{ fontSize: 12, fill: NB.slate }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: NB.slate }} axisLine={false} tickLine={false} tickFormatter={fmtCompact} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="SBC" name="Single-brand" radius={[5, 5, 0, 0]} barSize={26} fill={NB.blueLt} />
              <Bar dataKey="MBC" name="Multi-brand" radius={[5, 5, 0, 0]} barSize={26} fill={NB.amber} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </>
  );
}

function PageAffinity() {
  return (
    <>
      <div style={S.sectionLabel}>Cross-Brand Affinity</div>
      <p style={S.note}>
        Each matrix reads <strong>row → column</strong>: of customers currently doing business with the
        row brand, the percentage who booked the column brand next. Darker cells signal stronger cross-brand pull —
        the prime targets for Neighborly marketplace recommendations.
      </p>

      <div style={S.grid3}>
        <Card title="New customers" subtitle="First cross-brand booking" badge="Cohort A">
          <Affinity matrix={affinityNew} />
        </Card>
        <Card title="Single-brand customers" subtitle="SBC expanding outward" badge="Cohort B">
          <Affinity matrix={affinitySBC} />
        </Card>
        <Card title="Multi-brand customers" subtitle="MBC adding more brands" badge="Cohort C">
          <Affinity matrix={affinityMBC} />
        </Card>
      </div>

      <div style={S.grid2}>
        <Card title="Strongest brand pairings" subtitle="Highest crossover propensity">
          <div style={S.pairList}>
            {[
              ["Mr. Rooter", "Aire Serv", 38],
              ["Molly Maid", "Mr. Handyman", 34],
              ["Mr. Electric", "Glass Doctor", 31],
              ["Aire Serv", "Mr. Electric", 29],
              ["Glass Doctor", "Window Genie", 26],
              ["Mr. Handyman", "Five Star Painting", 24],
            ].map(([a, b, v], i) => (
              <div key={i} style={S.pairRow}>
                <span style={S.pairRank}>{i + 1}</span>
                <span style={S.pairName}>{a}</span>
                <ArrowUpRight size={14} color={NB.slate} />
                <span style={S.pairName}>{b}</span>
                <div style={S.pairBarTrack}>
                  <div style={{ ...S.pairBarFill, width: `${(v / 38) * 100}%` }} />
                </div>
                <span style={S.pairVal}>{v}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Cross-brand opportunity index" subtitle="Untapped recommendation potential">
          <ResponsiveContainer width="100%" height={260}>
            <RadialBarChart innerRadius="30%" outerRadius="100%" data={[
              { name: "New", v: 28, fill: NB.blue },
              { name: "SBC", v: 54, fill: NB.blueLt },
              { name: "MBC", v: 78, fill: NB.amber },
            ]} startAngle={90} endAngle={-270}>
              <RadialBar background dataKey="v" cornerRadius={8} />
              <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
              <Tooltip content={<ChartTooltip unit="%" />} />
            </RadialBarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </>
  );
}

/* ============================ APP SHELL ============================ */
const PAGES = [
  { id: "overview", label: "Customer Overview", icon: Grid3x3, comp: PageOverview },
  { id: "revenue", label: "Revenue & Bookings", icon: DollarSign, comp: PageRevenue },
  { id: "affinity", label: "Cross-Brand Affinity", icon: Network, comp: PageAffinity },
];

export default function App() {
  const [page, setPage] = useState("overview");
  const [range, setRange] = useState("Last 90 days");
  const [brand, setBrand] = useState("All brands");
  const [brandOpen, setBrandOpen] = useState(false);
  const [rangeOpen, setRangeOpen] = useState(false);
  const Active = PAGES.find((p) => p.id === page).comp;
  const ranges = ["Last 7 days", "Last 30 days", "Last 90 days", "Year to date", "Last 12 months"];

  return (
    <div style={S.app}>
      {/* Sidebar */}
      <aside style={S.sidebar}>
        <div style={S.brandBlock}>
          <div style={S.logoMark}>N</div>
          <div>
            <div style={S.logoText}>Neighborly</div>
            <div style={S.logoSub}>CUP Intelligence</div>
          </div>
        </div>
        <nav style={S.nav}>
          {PAGES.map((p) => {
            const on = p.id === page;
            return (
              <button key={p.id} onClick={() => setPage(p.id)}
                style={{ ...S.navItem, ...(on ? S.navItemActive : {}) }}>
                <p.icon size={17} strokeWidth={2.2} />
                <span>{p.label}</span>
              </button>
            );
          })}
        </nav>
        <div style={S.sideFoot}>
          <div style={S.sideFootTitle}>20 brands · 1 identity</div>
          <div style={S.sideFootText}>Customers resolved to a single CUP ID across every Neighborly brand.</div>
        </div>
      </aside>

      {/* Main */}
      <main style={S.main}>
        <header style={S.header}>
          <div>
            <div style={S.crumb}>Multi-brand customer analytics</div>
            <h1 style={S.h1}>{PAGES.find((p) => p.id === page).label}</h1>
          </div>
          <div style={S.controls}>
            {/* Brand filter */}
            <div style={{ position: "relative" }}>
              <button style={S.control} onClick={() => { setBrandOpen(!brandOpen); setRangeOpen(false); }}>
                <Filter size={15} /> {brand} <ChevronDown size={14} />
              </button>
              {brandOpen && (
                <div style={S.dropdown}>
                  {["All brands", ...BRANDS].map((b) => (
                    <button key={b} style={{ ...S.ddItem, ...(b === brand ? S.ddItemActive : {}) }}
                      onClick={() => { setBrand(b); setBrandOpen(false); }}>{b}</button>
                  ))}
                </div>
              )}
            </div>
            {/* Date range */}
            <div style={{ position: "relative" }}>
              <button style={S.control} onClick={() => { setRangeOpen(!rangeOpen); setBrandOpen(false); }}>
                <Calendar size={15} /> {range} <ChevronDown size={14} />
              </button>
              {rangeOpen && (
                <div style={S.dropdown}>
                  {ranges.map((r) => (
                    <button key={r} style={{ ...S.ddItem, ...(r === range ? S.ddItemActive : {}) }}
                      onClick={() => { setRange(r); setRangeOpen(false); }}>{r}</button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {(brand !== "All brands" || range !== "Last 90 days") && (
          <div style={S.filterStrip}>
            Showing <strong>{brand}</strong> · <strong>{range}</strong>
            <button style={S.clear} onClick={() => { setBrand("All brands"); setRange("Last 90 days"); }}>Reset</button>
          </div>
        )}

        <div style={S.content}>
          <Active />
        </div>

        <footer style={S.footer}>
          Neighborly CUP Intelligence · Demonstration data · {range}{brand !== "All brands" ? ` · ${brand}` : ""}
        </footer>
      </main>
    </div>
  );
}

/* ============================ STYLES ============================ */
const S = {
  app: { display: "flex", minHeight: "100vh", background: NB.bg, color: NB.ink,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },

  /* sidebar */
  sidebar: { width: 244, background: NB.blueDk, color: "#fff", display: "flex", flexDirection: "column",
    padding: "22px 16px", position: "sticky", top: 0, height: "100vh", flexShrink: 0 },
  brandBlock: { display: "flex", alignItems: "center", gap: 11, padding: "0 6px 22px" },
  logoMark: { width: 38, height: 38, borderRadius: 10, background: "#fff", color: NB.blueDk,
    display: "grid", placeItems: "center", fontWeight: 800, fontSize: 20, fontFamily: "Georgia, serif" },
  logoText: { fontWeight: 700, fontSize: 15.5, letterSpacing: "-0.01em" },
  logoSub: { fontSize: 11, color: NB.sky, fontWeight: 500, letterSpacing: "0.04em", textTransform: "uppercase" },
  nav: { display: "flex", flexDirection: "column", gap: 4, marginTop: 8 },
  navItem: { display: "flex", alignItems: "center", gap: 11, padding: "11px 12px", borderRadius: 9,
    border: "none", background: "transparent", color: "#B9CEEC", fontSize: 13.5, fontWeight: 500,
    cursor: "pointer", textAlign: "left", width: "100%", transition: "all .15s" },
  navItemActive: { background: NB.blue, color: "#fff", fontWeight: 600, boxShadow: "0 2px 10px rgba(0,0,0,0.2)" },
  sideFoot: { marginTop: "auto", padding: 14, background: "rgba(255,255,255,0.06)", borderRadius: 11 },
  sideFootTitle: { fontSize: 12.5, fontWeight: 700, marginBottom: 5 },
  sideFootText: { fontSize: 11.5, color: "#A9C2E6", lineHeight: 1.5 },

  /* main */
  main: { flex: 1, display: "flex", flexDirection: "column", minWidth: 0 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap",
    gap: 16, padding: "26px 30px 18px", background: NB.white, borderBottom: `1px solid ${NB.line}`,
    position: "sticky", top: 0, zIndex: 20 },
  crumb: { fontSize: 11.5, color: NB.blueLt, fontWeight: 600, letterSpacing: "0.05em",
    textTransform: "uppercase", marginBottom: 5 },
  h1: { fontSize: 25, fontWeight: 700, letterSpacing: "-0.02em", margin: 0, color: NB.ink },
  controls: { display: "flex", gap: 10 },
  control: { display: "flex", alignItems: "center", gap: 7, padding: "9px 13px", borderRadius: 9,
    border: `1px solid ${NB.line}`, background: NB.white, color: NB.ink, fontSize: 13, fontWeight: 500,
    cursor: "pointer", whiteSpace: "nowrap" },
  dropdown: { position: "absolute", top: "calc(100% + 6px)", right: 0, background: NB.white,
    border: `1px solid ${NB.line}`, borderRadius: 11, boxShadow: "0 12px 34px rgba(11,51,102,0.16)",
    padding: 6, minWidth: 190, maxHeight: 300, overflowY: "auto", zIndex: 50 },
  ddItem: { display: "block", width: "100%", textAlign: "left", padding: "8px 11px", borderRadius: 7,
    border: "none", background: "transparent", fontSize: 13, color: NB.ink, cursor: "pointer" },
  ddItemActive: { background: NB.mist, color: NB.blue, fontWeight: 600 },
  filterStrip: { padding: "10px 30px", background: NB.mist, fontSize: 13, color: NB.blueDk,
    display: "flex", alignItems: "center", gap: 6, borderBottom: `1px solid ${NB.line}` },
  clear: { marginLeft: 10, border: "none", background: NB.blue, color: "#fff", padding: "4px 12px",
    borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: "pointer" },

  content: { padding: "24px 30px", flex: 1 },
  sectionLabel: { fontSize: 12, fontWeight: 700, color: NB.slate, textTransform: "uppercase",
    letterSpacing: "0.07em", margin: "4px 0 14px" },
  note: { fontSize: 13.5, color: NB.slate, lineHeight: 1.6, margin: "0 0 18px", maxWidth: 880 },
  trustBanner: { display: "flex", alignItems: "center", gap: 9, flexWrap: "wrap",
    background: NB.mist, border: `1px solid ${NB.line}`, borderRadius: 10,
    padding: "10px 14px", margin: "0 0 22px", fontSize: 13.5, color: NB.ink },
  trustDot: { width: 9, height: 9, borderRadius: "50%", background: NB.green, flexShrink: 0 },
  trustNote: { color: NB.slate, fontSize: 12.5 },

  kpiGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 14, marginBottom: 22 },
  kpi: { background: NB.white, border: `1px solid ${NB.line}`, borderRadius: 14, padding: "16px 16px 12px",
    boxShadow: "0 1px 3px rgba(11,51,102,0.04)" },
  kpiIcon: { width: 34, height: 34, borderRadius: 9, display: "grid", placeItems: "center" },
  delta: { display: "flex", alignItems: "center", gap: 2, fontSize: 12, fontWeight: 700,
    padding: "3px 7px", borderRadius: 7 },
  kpiLabel: { fontSize: 12.5, color: NB.slate, fontWeight: 500, marginTop: 14 },
  kpiValue: { fontSize: 27, fontWeight: 700, letterSpacing: "-0.02em", marginTop: 3, color: NB.ink },
  kpiSub: { fontSize: 14, fontWeight: 700, marginLeft: 7, letterSpacing: 0 },

  revBar: { display: "flex", width: "100%", height: 46, borderRadius: 10, overflow: "hidden",
    marginBottom: 18 },
  revSeg: { display: "flex", alignItems: "center", justifyContent: "center", minWidth: 0 },
  revSegLabel: { color: "#fff", fontWeight: 700, fontSize: 14 },
  revLegend: { display: "flex", flexDirection: "column", gap: 12 },
  revLegItem: { display: "flex", alignItems: "center", gap: 11 },
  revDot: { width: 13, height: 13, borderRadius: 4, flexShrink: 0 },
  revLegLabel: { fontSize: 12.5, color: NB.slate, fontWeight: 500 },
  revLegVal: { fontSize: 17, fontWeight: 700, color: NB.ink, marginTop: 1 },
  revLegPct: { fontSize: 12.5, fontWeight: 600, color: NB.slate },

  statGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(196px, 1fr))",
    gap: 12, marginBottom: 22 },
  stat: { background: NB.white, border: `1px solid ${NB.line}`, borderRadius: 12, padding: "14px 15px",
    display: "flex", flexDirection: "column", minHeight: 96, boxShadow: "0 1px 3px rgba(11,51,102,0.04)" },
  statLabel: { fontSize: 12.5, color: NB.slate, fontWeight: 500, lineHeight: 1.4 },
  statValue: { fontSize: 23, fontWeight: 700, letterSpacing: "-0.02em" },
  statPct: { fontSize: 12, fontWeight: 700, padding: "2px 8px", borderRadius: 6 },
  statHint: { fontSize: 11, color: NB.slate, marginTop: 4 },

  divider: { display: "flex", alignItems: "center", margin: "10px 0 20px", gap: 14 },
  dividerText: { fontSize: 13, fontWeight: 700, color: NB.blueDk, background: NB.mist,
    padding: "7px 14px", borderRadius: 20, whiteSpace: "nowrap", letterSpacing: "0.01em" },
  dividerLine: { flex: 1, height: 1, background: NB.line },

  grid1: { display: "grid", gridTemplateColumns: "1fr", gap: 16, marginBottom: 16 },
  grid2: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 16, marginBottom: 16 },
  grid3: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, marginBottom: 16 },

  card: { background: NB.white, border: `1px solid ${NB.line}`, borderRadius: 14, padding: 18,
    boxShadow: "0 1px 3px rgba(11,51,102,0.04)" },
  cardHead: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 },
  cardTitle: { fontSize: 15, fontWeight: 700, color: NB.ink, letterSpacing: "-0.01em" },
  cardSub: { fontSize: 12.5, color: NB.slate, marginTop: 2 },
  badge: { fontSize: 11, fontWeight: 700, color: NB.blue, background: NB.mist, padding: "4px 9px",
    borderRadius: 7, whiteSpace: "nowrap" },

  tip: { background: NB.white, border: `1px solid ${NB.line}`, borderRadius: 10, padding: "10px 12px",
    boxShadow: "0 8px 24px rgba(11,51,102,0.14)", fontSize: 12.5, minWidth: 150 },
  tipLabel: { fontWeight: 700, marginBottom: 6, color: NB.ink },
  tipRow: { display: "flex", alignItems: "center", gap: 7, padding: "2px 0" },

  /* affinity */
  afCorner: { fontSize: 10.5, color: NB.slate, fontWeight: 600, textAlign: "left", padding: "6px 8px",
    fontStyle: "italic" },
  afColHead: { fontSize: 10.5, color: NB.slate, fontWeight: 600, padding: "6px 4px", textAlign: "center",
    whiteSpace: "nowrap" },
  afRowHead: { fontSize: 11, color: NB.ink, fontWeight: 600, padding: "6px 8px", textAlign: "left",
    whiteSpace: "nowrap" },
  afCell: { textAlign: "center", padding: "9px 4px", fontSize: 11.5, fontWeight: 600,
    border: `2px solid ${NB.white}`, borderRadius: 4, minWidth: 42 },

  /* pair list */
  pairList: { display: "flex", flexDirection: "column", gap: 9 },
  pairRow: { display: "flex", alignItems: "center", gap: 9, fontSize: 12.5 },
  pairRank: { width: 20, height: 20, borderRadius: 6, background: NB.mist, color: NB.blue,
    display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 },
  pairName: { color: NB.ink, fontWeight: 500, whiteSpace: "nowrap" },
  pairBarTrack: { flex: 1, height: 6, background: NB.line, borderRadius: 4, marginLeft: 4, minWidth: 30 },
  pairBarFill: { height: "100%", background: NB.blue, borderRadius: 4 },
  pairVal: { fontWeight: 700, color: NB.blue, width: 34, textAlign: "right" },

  /* table */
  sortBtn: { padding: "7px 13px", borderRadius: 8, border: `1px solid ${NB.line}`, background: NB.white,
    fontSize: 12.5, fontWeight: 600, color: NB.slate, cursor: "pointer" },
  sortBtnActive: { background: NB.blue, color: "#fff", borderColor: NB.blue },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13 },
  th: { textAlign: "left", padding: "10px 12px", fontSize: 11, fontWeight: 700, color: NB.slate,
    textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: `2px solid ${NB.line}`,
    whiteSpace: "nowrap" },
  tr: { borderBottom: `1px solid ${NB.line}` },
  td: { padding: "12px", color: NB.ink, whiteSpace: "nowrap" },
  pill: { padding: "3px 10px", borderRadius: 20, fontSize: 11.5, fontWeight: 700 },

  footer: { padding: "16px 30px", fontSize: 12, color: NB.slate, borderTop: `1px solid ${NB.line}`,
    background: NB.white },
};
