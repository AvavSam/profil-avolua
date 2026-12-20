"use client";

import { useEffect, useRef } from "react";
import {
  Chart,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  DoughnutController,
  PieController,
  BarController,
  LineController,
} from "chart.js";
import { statistics as fallbackStatistics } from "@/data/statistics";
import { cn } from "@/lib/utils";

export type StatisticsData = typeof fallbackStatistics;

Chart.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  DoughnutController,
  PieController,
  BarController,
  LineController
);

const COLORS = {
  primary: "#0e7490",
  primaryLight: "#22d3ee",
  secondary: "#0d9488",
  secondaryLight: "#5eead4",
  accent: "#2563eb",
  accentLight: "#60a5fa",
  teal: "#14b8a6",
  tealLight: "#99f6e4",
  emerald: "#059669",
  emeraldLight: "#6ee7b7",
  slate: "#475569",
  slateLight: "#94a3b8",
};

const PALETTE = [
  COLORS.primary,
  COLORS.secondary,
  COLORS.accent,
  COLORS.teal,
  COLORS.emerald,
  COLORS.slate,
  "#6366f1",
  "#a855f7",
  "#ec4899",
  "#f97316",
];

function useChart(
  ref: React.RefObject<HTMLCanvasElement | null>,
  createChart: (canvas: HTMLCanvasElement) => Chart
) {
  useEffect(() => {
    if (!ref.current) return;
    const chart = createChart(ref.current);
    return () => chart.destroy();
  }, [ref, createChart]);
}

function KpiCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-gradient-to-br from-blue-900/80 to-teal-800/80 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-center hover:border-white/20 transition-colors">
      <div className="text-3xl md:text-4xl font-bold text-white mb-2">
        {value.toLocaleString("id-ID")}
      </div>
      <div className="text-sm text-blue-100">{label}</div>
    </div>
  );
}

function ChartCard({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl shadow-lg border border-gray-100 p-6 flex flex-col",
        className
      )}
    >
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="flex-1 flex items-center justify-center min-h-0">
        {children}
      </div>
    </div>
  );
}

function GenderDonutChart({ statistics }: { statistics: StatisticsData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useChart(canvasRef, (canvas) =>
    new Chart(canvas, {
      type: "doughnut",
      data: {
        labels: ["Laki-Laki", "Perempuan"],
        datasets: [
          {
            data: [statistics.lakiLaki, statistics.perempuan],
            backgroundColor: [COLORS.primary, COLORS.secondaryLight],
            borderColor: ["#ffffff", "#ffffff"],
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { padding: 16, usePointStyle: true },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const total =
                  statistics.totalPenduduk ||
                  statistics.lakiLaki + statistics.perempuan;
                const value = ctx.raw as number;
                const pct =
                  total > 0 ? ((value / total) * 100).toFixed(1) : "0.0";
                return `${ctx.label}: ${value.toLocaleString("id-ID")} (${pct}%)`;
              },
            },
          },
        },
        cutout: "60%",
      },
    })
  );

  return (
    <ChartCard title="Komposisi Gender">
      <canvas ref={canvasRef} className="w-full max-w-xs h-64" />
    </ChartCard>
  );
}

function DusunBarChart({ statistics }: { statistics: StatisticsData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useChart(canvasRef, (canvas) =>
    new Chart(canvas, {
      type: "bar",
      data: {
        labels: statistics.perDusun.map((d) => d.nama),
        datasets: [
          {
            label: "Penduduk",
            data: statistics.perDusun.map((d) => d.penduduk),
            backgroundColor: COLORS.primary,
            borderRadius: 6,
          },
          {
            label: "Jumlah KK",
            data: statistics.perDusun.map((d) => d.kk),
            backgroundColor: COLORS.secondaryLight,
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: "y",
        plugins: {
          legend: {
            position: "bottom",
            labels: { padding: 16, usePointStyle: true },
          },
        },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { display: false } },
        },
      },
    })
  );

  return (
    <ChartCard title="Penduduk per Dusun">
      <canvas ref={canvasRef} className="w-full h-64" />
    </ChartCard>
  );
}

function AgePyramidChart({ statistics }: { statistics: StatisticsData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useChart(canvasRef, (canvas) =>
    new Chart(canvas, {
      type: "bar",
      data: {
        labels: statistics.kelompokUsia.map((k) => k.range),
        datasets: [
          {
            label: "Laki-Laki",
            data: statistics.kelompokUsia.map((k) => -k.lakiLaki),
            backgroundColor: COLORS.primary,
            borderRadius: 4,
          },
          {
            label: "Perempuan",
            data: statistics.kelompokUsia.map((k) => k.perempuan),
            backgroundColor: COLORS.secondaryLight,
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: "y",
        plugins: {
          legend: {
            position: "bottom",
            labels: { padding: 16, usePointStyle: true },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const value = Math.abs(ctx.raw as number);
                return `${ctx.dataset.label}: ${value}`;
              },
            },
          },
        },
        scales: {
          x: {
            stacked: true,
            grid: { display: false },
            ticks: {
              callback: (v) => Math.abs(v as number),
            },
          },
          y: {
            stacked: true,
            grid: { display: false },
          },
        },
      },
    })
  );

  return (
    <ChartCard title="Piramida Penduduk" className="md:col-span-2">
      <canvas ref={canvasRef} className="w-full h-80" />
    </ChartCard>
  );
}

// function TrendLineChart() {
//   const canvasRef = useRef<HTMLCanvasElement>(null);

//   useChart(canvasRef, (canvas) =>
//     new Chart(canvas, {
//       type: "line",
//       data: {
//         labels: statistics.trenPenduduk.map((t) => t.tahun.toString()),
//         datasets: [
//           {
//             label: "Jumlah Penduduk",
//             data: statistics.trenPenduduk.map((t) => t.penduduk),
//             borderColor: COLORS.primary,
//             backgroundColor: `${COLORS.primary}20`,
//             fill: true,
//             tension: 0.4,
//             pointBackgroundColor: COLORS.primary,
//             pointRadius: 5,
//             pointHoverRadius: 7,
//           },
//         ],
//       },
//       options: {
//         responsive: true,
//         maintainAspectRatio: false,
//         plugins: {
//           legend: {
//             position: "bottom",
//             labels: { padding: 16, usePointStyle: true },
//           },
//         },
//         scales: {
//           x: { grid: { display: false } },
//           y: {
//             grid: { color: "#f1f5f9" },
//             ticks: {
//               callback: (v) => (v as number).toLocaleString("id-ID"),
//             },
//           },
//         },
//       },
//     })
//   );

//   return (
//     <ChartCard title="Tren Penduduk Tahunan">
//       <canvas ref={canvasRef} className="w-full h-64" />
//     </ChartCard>
//   );
// }

function PendidikanBarChart({ statistics }: { statistics: StatisticsData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useChart(canvasRef, (canvas) =>
    new Chart(canvas, {
      type: "bar",
      data: {
        labels: statistics.pendidikan.map((p) => p.jenjang),
        datasets: [
          {
            label: "Jumlah",
            data: statistics.pendidikan.map((p) => p.jumlah),
            backgroundColor: PALETTE.slice(0, statistics.pendidikan.length),
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { maxRotation: 45, minRotation: 25 },
          },
          y: {
            grid: { color: "#f1f5f9" },
            ticks: {
              callback: (v) => (v as number).toLocaleString("id-ID"),
            },
          },
        },
      },
    })
  );

  return (
    <ChartCard title="Tingkat Pendidikan">
      <canvas ref={canvasRef} className="w-full h-64" />
    </ChartCard>
  );
}

function MataPencaharianPieChart({ statistics }: { statistics: StatisticsData }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useChart(canvasRef, (canvas) =>
    new Chart(canvas, {
      type: "pie",
      data: {
        labels: statistics.mataPencaharian.map((m) => m.jenis),
        datasets: [
          {
            data: statistics.mataPencaharian.map((m) => m.jumlah),
            backgroundColor: PALETTE.slice(
              0,
              statistics.mataPencaharian.length
            ),
            borderColor: "#ffffff",
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { padding: 12, usePointStyle: true },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const total = statistics.mataPencaharian.reduce(
                  (s, m) => s + m.jumlah,
                  0
                );
                const value = ctx.raw as number;
                const pct =
                  total > 0 ? ((value / total) * 100).toFixed(1) : "0.0";
                return `${ctx.label}: ${value} (${pct}%)`;
              },
            },
          },
        },
      },
    })
  );

  return (
    <ChartCard title="Mata Pencaharian">
      <canvas ref={canvasRef} className="w-full max-w-xs h-64" />
    </ChartCard>
  );
}

// function AgamaDonutChart() {
//   const canvasRef = useRef<HTMLCanvasElement>(null);

//   useChart(canvasRef, (canvas) =>
//     new Chart(canvas, {
//       type: "doughnut",
//       data: {
//         labels: statistics.agama.map((a) => a.nama),
//         datasets: [
//           {
//             data: statistics.agama.map((a) => a.jumlah),
//             backgroundColor: PALETTE.slice(0, statistics.agama.length),
//             borderColor: "#ffffff",
//             borderWidth: 2,
//           },
//         ],
//       },
//       options: {
//         responsive: true,
//         maintainAspectRatio: false,
//         plugins: {
//           legend: {
//             position: "bottom",
//             labels: { padding: 12, usePointStyle: true },
//           },
//           tooltip: {
//             callbacks: {
//               label: (ctx) => {
//                 const total = statistics.agama.reduce(
//                   (s, a) => s + a.jumlah,
//                   0
//                 );
//                 const value = ctx.raw as number;
//                 const pct = ((value / total) * 100).toFixed(1);
//                 return `${ctx.label}: ${value} (${pct}%)`;
//               },
//             },
//           },
//         },
//         cutout: "55%",
//       },
//     })
//   );

//   return (
//     <ChartCard title="Agama">
//       <canvas ref={canvasRef} className="w-full max-w-xs h-64" />
//     </ChartCard>
//   );
// }

export function Statistics({
  statistics = fallbackStatistics,
}: {
  statistics?: StatisticsData;
}) {
  const kpis = [
    { label: "Total Penduduk", value: statistics.totalPenduduk },
    { label: "Laki-Laki", value: statistics.lakiLaki },
    { label: "Perempuan", value: statistics.perempuan },
    { label: "Jumlah KK", value: statistics.jumlahKK },
  ];

  return (
    <section id="statistik" className="bg-gray-50 py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
            Statistik Penduduk
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Data kependudukan desa berdasarkan sensus terbaru
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto mb-12">
          {kpis.map((kpi) => (
            <KpiCard key={kpi.label} label={kpi.label} value={kpi.value} />
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          <GenderDonutChart statistics={statistics} />
          <DusunBarChart statistics={statistics} />
          <AgePyramidChart statistics={statistics} />
          {/* <TrendLineChart /> */}
          <PendidikanBarChart statistics={statistics} />
          <MataPencaharianPieChart statistics={statistics} />
          {/* <AgamaDonutChart /> */}
        </div>
      </div>
    </section>
  );
}
