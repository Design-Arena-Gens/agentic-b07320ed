\"use client\";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from \"chart.js\";
import { Bar, Doughnut } from \"react-chartjs-2\";
import {
  absoluteTraffic,
  bands,
  calculateNetworkBandPercentages,
  calculateVendorBandPercentages,
  vendorTotals,
  vendors,
} from \"@/data/voiceData\";
import React from \"react\";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const palette = [
  \"#2563eb\", // blue
  \"#16a34a\", // green
  \"#ea580c\", // orange
  \"#9333ea\", // purple
] as const;

function formatNumber(n: number): string {
  return new Intl.NumberFormat().format(n);
}

function formatPercent(n: number): string {
  return `${n.toFixed(1)}%`;
}

export default function VoiceTrafficCharts() {
  const vendorBandPercent = calculateVendorBandPercentages();
  const networkBandPercent = calculateNetworkBandPercentages();

  const absoluteBarData = {
    labels: bands,
    datasets: vendors.map((v, i) => ({
      label: v,
      data: bands.map(
        (b) => absoluteTraffic.find((r) => r.band === b)?.perVendor[v] ?? 0,
      ),
      backgroundColor: palette[i % palette.length],
      borderRadius: 6,
    })),
  };

  const absoluteBarOptions = {
    responsive: true,
    plugins: {
      legend: { position: \"top\" as const },
      title: { display: true, text: \"Voice Traffic (Erlang) per Tech/Band by Vendor (24HRS)\" },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.dataset.label}: ${formatNumber(ctx.parsed.y ?? ctx.parsed.x)}`,
        },
      },
    },
    interaction: { mode: \"index\" as const, intersect: false },
    scales: {
      x: { stacked: true },
      y: { stacked: true, ticks: { callback: (v: any) => formatNumber(Number(v)) } },
    },
  };

  const networkDoughnutData = {
    labels: bands,
    datasets: [
      {
        label: \"% of Network Voice Traffic\",
        data: bands.map((b) => networkBandPercent[b]),
        backgroundColor: [\"#1d4ed8\", \"#0ea5e9\", \"#22c55e\", \"#a855f7\", \"#f97316\"],
      },
    ],
  };

  const vendorSplitBars = vendors.map((vendor, idx) => {
    const data = {
      labels: bands,
      datasets: [
        {
          label: `${vendor} band split %`,
          data: bands.map((b) => vendorBandPercent[b][vendor]),
          backgroundColor: palette[idx % palette.length],
          borderRadius: 6,
        },
      ],
    };
    const options = {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: { display: true, text: `${vendor} Voice Traffic Split by Band (%)` },
        tooltip: {
          callbacks: {
            label: (ctx: any) => `${formatPercent(ctx.parsed.y ?? ctx.parsed.x)}`,
          },
        },
      },
      scales: {
        y: {
          max: 100,
          ticks: { callback: (v: any) => `${v}%` },
        },
      },
    };
    return { vendor, data, options };
  });

  return (
    <div style={{ display: \"flex\", flexDirection: \"column\", gap: 24 }}>
      <section>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>
          Voice Traffic Split per Tech/Band ? W47
        </h1>
        <p style={{ color: \"#555\", marginBottom: 16 }}>
          Vendors: {vendors.join(\", \")}. Units: Erlang. Period: 24 HRS.
        </p>
      </section>

      <section style={{ background: \"#fff\", padding: 16, borderRadius: 12, boxShadow: \"0 1px 4px rgba(0,0,0,0.06)\" }}>
        <Bar options={absoluteBarOptions as any} data={absoluteBarData} />
      </section>

      <section style={{ display: \"grid\", gridTemplateColumns: \"1fr 1fr\", gap: 16 }}>
        <div style={{ background: \"#fff\", padding: 16, borderRadius: 12, boxShadow: \"0 1px 4px rgba(0,0,0,0.06)\" }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Network Split by Band (%)</h2>
          <Doughnut data={networkDoughnutData} />
        </div>

        <div style={{ background: \"#fff\", padding: 16, borderRadius: 12, boxShadow: \"0 1px 4px rgba(0,0,0,0.06)\" }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Vendor Totals (Erlang)</h2>
          <table style={{ width: \"100%\", borderCollapse: \"collapse\" }}>
            <thead>
              <tr>
                <th style={{ textAlign: \"left\", padding: 8 }}>Vendor</th>
                <th style={{ textAlign: \"right\", padding: 8 }}>Total Erlang</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((v) => (
                <tr key={v} style={{ borderTop: \"1px solid #eee\" }}>
                  <td style={{ padding: 8 }}>{v}</td>
                  <td style={{ padding: 8, textAlign: \"right\" }}>{formatNumber(vendorTotals[v])}</td>
                </tr>
              ))}
              <tr style={{ borderTop: \"2px solid #ddd\", fontWeight: 600 }}>
                <td style={{ padding: 8 }}>Network Total</td>
                <td style={{ padding: 8, textAlign: \"right\" }}>
                  {formatNumber(
                    Object.values(vendorTotals).reduce((a, b) => a + b, 0),
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section style={{ display: \"grid\", gridTemplateColumns: \"1fr 1fr\", gap: 16 }}>
        {vendorSplitBars.map(({ vendor, data, options }) => (
          <div
            key={vendor}
            style={{ background: \"#fff\", padding: 16, borderRadius: 12, boxShadow: \"0 1px 4px rgba(0,0,0,0.06)\" }}
          >
            <Bar data={data as any} options={options as any} />
          </div>
        ))}
      </section>
    </div>
  );
}

