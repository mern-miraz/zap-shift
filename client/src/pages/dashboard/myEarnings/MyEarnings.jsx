import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────
const TABS = [
  { key: "today", label: "Today" },
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "all", label: "All time" },
];

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// ─────────────────────────────────────────────
// Utilities
// ─────────────────────────────────────────────
function fmt(n = 0) {
  return "৳" + Number(n).toLocaleString("en-BD");
}

function toDate(val) {
  if (!val) return null;
  if (typeof val === "string") return new Date(val);
  if (val.$date) return new Date(val.$date);
  return new Date(val);
}

function fmtDate(val) {
  const d = toDate(val);
  if (!d) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function fmtTime(val) {
  const d = toDate(val);
  if (!d) return "";
  return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function getPeriodStart(key) {
  const now = new Date();
  if (key === "today") {
    const s = new Date(now);
    s.setHours(0, 0, 0, 0);
    return s;
  }
  if (key === "week") {
    const s = new Date(now);
    s.setDate(now.getDate() - now.getDay());
    s.setHours(0, 0, 0, 0);
    return s;
  }
  if (key === "month") return new Date(now.getFullYear(), now.getMonth(), 1);
  return null;
}

function filterByPeriod(deliveries, key) {
  if (key === "all") return deliveries;
  const start = getPeriodStart(key);
  const now = new Date();
  return deliveries.filter((d) => {
    const t = toDate(d.deliveredAt);
    return t && t >= start && t <= now;
  });
}

function buildBars(deliveries, key) {
  if (!deliveries.length) return { bars: [], labels: [] };

  if (key === "today") {
    const buckets = Array(8).fill(0);
    const now = new Date();
    const baseHour = Math.max(0, now.getHours() - 7);
    deliveries.forEach((d) => {
      const h = toDate(d.deliveredAt)?.getHours();
      if (h == null) return;
      const idx = h - baseHour;
      if (idx >= 0 && idx < 8) buckets[idx] += d.riderEarning || 0;
    });
    const labels = Array.from({ length: 8 }, (_, i) => {
      const h = (baseHour + i) % 24;
      return h === 0
        ? "12am"
        : h < 12
          ? `${h}am`
          : h === 12
            ? "12pm"
            : `${h - 12}pm`;
    });
    return { bars: buckets, labels };
  }

  if (key === "week") {
    const days = Array(7).fill(0);
    deliveries.forEach((d) => {
      const day = toDate(d.deliveredAt)?.getDay();
      if (day != null) days[day] += d.riderEarning || 0;
    });
    return {
      bars: days,
      labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    };
  }

  if (key === "month") {
    const weeks = Array(4).fill(0);
    deliveries.forEach((d) => {
      const date = toDate(d.deliveredAt)?.getDate();
      if (date != null) {
        const w = Math.min(Math.floor((date - 1) / 7), 3);
        weeks[w] += d.riderEarning || 0;
      }
    });
    return { bars: weeks, labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"] };
  }

  const monthMap = {};
  deliveries.forEach((d) => {
    const m = toDate(d.deliveredAt)?.getMonth();
    if (m != null) monthMap[m] = (monthMap[m] || 0) + (d.riderEarning || 0);
  });
  const sortedKeys = Object.keys(monthMap).sort((a, b) => a - b);
  return {
    bars: sortedKeys.map((k) => monthMap[k]),
    labels: sortedKeys.map((k) => MONTH_SHORT[k]),
  };
}

// ─────────────────────────────────────────────
// Cashout Modal
// ─────────────────────────────────────────────
function CashoutModal({ amount, onConfirm, onCancel, isLoading }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        {/* Green header stripe */}
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-6 pt-8 pb-10 text-white text-center">
          <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <p className="text-sm text-white/75 font-medium mb-1">
            Cashout request
          </p>
          <p className="text-4xl font-bold tracking-tight">{fmt(amount)}</p>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm text-slate-600 text-center mb-1">
            All pending earnings will be marked as withdrawn.
          </p>
          <p className="text-xs text-slate-400 text-center mb-5">
            This action cannot be undone.
          </p>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg
                    className="w-4 h-4 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  Processing…
                </>
              ) : (
                "Confirm cashout"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Bar Chart
// ─────────────────────────────────────────────
function BarChart({ bars, labels }) {
  const max = Math.max(...bars, 1);
  return (
    <div>
      <div className="flex items-end gap-1.5" style={{ height: 80 }}>
        {bars.map((v, i) => {
          const pct = Math.round((v / max) * 100);
          const isLast = i === bars.length - 1;
          return (
            <div key={i} className="flex-1 flex items-end group/bar relative">
              {v > 0 && (
                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none z-10">
                  {fmt(v)}
                </div>
              )}
              <div
                className={`w-full rounded-t-md transition-all duration-500 ${isLast ? "bg-emerald-500" : "bg-emerald-100 group-hover/bar:bg-emerald-200"}`}
                style={{
                  height: `${Math.max(pct, v > 0 ? 6 : 2)}%`,
                  minHeight: 3,
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex mt-1.5">
        {labels.map((l, i) => (
          <span
            key={i}
            className="flex-1 text-center text-[10px] text-slate-400"
          >
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Skeleton
// ─────────────────────────────────────────────
function Skeleton({ className = "" }) {
  return (
    <div className={`animate-pulse bg-slate-100 rounded-xl ${className}`} />
  );
}

// ─────────────────────────────────────────────
// Delivery Row
// ─────────────────────────────────────────────
function DeliveryRow({ d }) {
  const from = d.sender?.serviceCenter || d.sender?.address || "—";
  const to = d.receiver?.serviceCenter || d.receiver?.address || "—";
  const isCashed =
    d.cashoutStatus === "completed" || d.cashoutStatus === "cashed";
  const earning = d.riderEarning || 0;

  return (
    <div className="flex items-center gap-4 px-4 py-3.5 bg-white border border-slate-100 rounded-xl hover:border-slate-200 hover:shadow-sm transition-all group">
      {/* Icon */}
      <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-100 transition-colors">
        <svg
          className="w-4 h-4 text-emerald-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-medium text-slate-800 truncate">
            {from} → {to}
          </p>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100 flex-shrink-0">
            <span className="w-1 h-1 rounded-full bg-emerald-500 inline-block" />
            Delivered
          </span>
          {isCashed ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 flex-shrink-0">
              <span className="w-1 h-1 rounded-full bg-indigo-500 inline-block" />
              Cashed out
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-100 flex-shrink-0">
              <span className="w-1 h-1 rounded-full bg-amber-500 inline-block" />
              Pending
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          <span className="font-mono">{d.trackingId || "—"}</span>
          {" · "}
          {d.parcelName || "Parcel"}
          {d.parcelType ? ` · ${d.parcelType}` : ""}
          {" · "}
          {fmtDate(d.deliveredAt)}{" "}
          <span className="text-slate-300">{fmtTime(d.deliveredAt)}</span>
        </p>
      </div>

      {/* Amount */}
      <div className="text-right flex-shrink-0">
        <p
          className={`text-sm font-bold ${isCashed ? "text-indigo-600" : "text-emerald-600"}`}
        >
          {fmt(earning)}
        </p>
        <p className="text-[10px] text-slate-400 mt-0.5">
          {isCashed ? "withdrawn" : "available"}
        </p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main: MyEarnings
// ─────────────────────────────────────────────
export default function MyEarnings() {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("week");
  const [showModal, setShowModal] = useState(false);

  // ── Fetch ────────────────────────────────────
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["riderEarnings"],
    queryFn: async () => {
      const res = await axiosSecure.get("/rider/my-earnings");
      return res.data;
    },
  });

  // ── Cashout mutation ─────────────────────────
  // PATCH /rider/cashout  →  sets cashoutStatus="cashed" on all pending parcels for this rider
  const cashoutMutation = useMutation({
    mutationFn: async () => {
      const { data } = await axiosSecure.post("/rider/cashout-all");
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["riderEarnings"] });
      setShowModal(false);
    },
  });

  // ── Derived values ───────────────────────────
  const summary = data?.summary || {};
  console.log("Data", data);
  const deliveries = data?.deliveries || [];

  const periodDeliveries = filterByPeriod(deliveries, activeTab);
  const periodEarned = periodDeliveries.reduce(
    (s, d) => s + (d.riderEarning || 0),
    0,
  );
  const { bars, labels } = buildBars(periodDeliveries, activeTab);
  const periodLabel = TABS.find((t) => t.key === activeTab)?.label;

  // Cashout figures — prefer summary endpoint, fall back to delivery scan
  const cashedOut =
    summary.totalWithdrawn ??
    deliveries
      .filter(
        (d) => d.cashoutStatus === "completed" || d.cashoutStatus === "cashed",
      )
      .reduce((s, d) => s + (d.riderEarning || 0), 0);
  const pending =
    summary.availableBalance ??
    deliveries
      .filter(
        (d) => d.cashoutStatus !== "completed" && d.cashoutStatus !== "cashed",
      )
      .reduce((s, d) => s + (d.riderEarning || 0), 0);
  const totalEarned =
    summary.totalEarned ??
    deliveries.reduce((s, d) => s + (d.riderEarning || 0), 0);
  const totalDeliveries = summary.totalDeliveries ?? deliveries.length;

  // ── Error state ──────────────────────────────
  if (isError) {
    return (
      <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
          <svg
            className="w-6 h-6 text-red-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z"
            />
          </svg>
        </div>
        <p className="text-sm text-slate-600 font-medium">
          Failed to load earnings
        </p>
        <button
          onClick={() => refetch()}
          className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
        >
          Try again →
        </button>
      </div>
    );
  }

  // ── Render ───────────────────────────────────
  return (
    <>
      {showModal && (
        <CashoutModal
          amount={pending}
          onConfirm={() => cashoutMutation.mutate()}
          onCancel={() => setShowModal(false)}
          isLoading={cashoutMutation.isPending}
        />
      )}

      <div className=" mx-auto space-y-6 px-1 py-2">
        {/* ── Header ──────────────────────────── */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 leading-tight">
              My Earnings
            </h1>
          </div>
          {isLoading ? (
            <Skeleton className="w-32 h-10" />
          ) : (
            <button
              onClick={() => setShowModal(true)}
              disabled={pending <= 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 shadow-sm disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed transition flex-shrink-0"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Cash out
            </button>
          )}
        </div>

        {/* ── Cashout feedback banners ─────────── */}
        {cashoutMutation.isSuccess && (
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
            <svg
              className="w-5 h-5 text-emerald-500 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-sm text-emerald-700 font-medium">
              Cashout requested — your earnings are being processed.
            </p>
          </div>
        )}
        {cashoutMutation.isError && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            <svg
              className="w-5 h-5 text-red-400 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z"
              />
            </svg>
            <p className="text-sm text-red-700">
              Cashout failed:{" "}
              {cashoutMutation.error?.message ?? "Please try again."}
            </p>
          </div>
        )}

        {/* ── KPI cards ───────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))
          ) : (
            <>
              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm col-span-2 sm:col-span-1">
                <p className="text-xs text-slate-500 font-medium mb-1.5">
                  Total earned
                </p>
                <p className="text-xl font-bold text-slate-800">
                  {fmt(totalEarned)}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {totalDeliveries} deliveries
                </p>
              </div>
              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                <p className="text-xs text-slate-500 font-medium mb-1.5">
                  Cashed out
                </p>
                <p className="text-xl font-bold text-indigo-600">
                  {fmt(cashedOut)}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">Withdrawn</p>
              </div>
              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                <p className="text-xs text-slate-500 font-medium mb-1.5">
                  Available
                </p>
                <p className="text-xl font-bold text-emerald-600">
                  {fmt(pending)}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ready to withdraw
                </p>
              </div>
              {/* Available balance action card */}
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl p-4 shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1">
                <p className="text-xs text-emerald-100 font-medium mb-1">
                  Balance
                </p>
                <p className="text-xl font-bold text-white">{fmt(pending)}</p>
                <button
                  onClick={() => setShowModal(true)}
                  disabled={pending <= 0}
                  className="mt-2 text-xs font-semibold text-emerald-700 bg-white/90 hover:bg-white rounded-lg py-1.5 px-3 disabled:opacity-50 disabled:cursor-not-allowed transition w-full"
                >
                  {pending > 0 ? "Cash out now →" : "Nothing to withdraw"}
                </button>
              </div>
            </>
          )}
        </div>

        {/* ── Period earnings chart ────────────── */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
          {/* Tab row */}
          <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100 flex-wrap gap-2">
            <p className="text-sm font-semibold text-slate-700">
              Earnings by period
            </p>
            <div className="flex gap-1">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    activeTab === t.key
                      ? "bg-emerald-600 text-white"
                      : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="px-5 py-4">
            {isLoading ? (
              <Skeleton className="h-28 w-full" />
            ) : (
              <>
                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-3xl font-bold text-slate-800">
                    {fmt(periodEarned)}
                  </span>
                  <span className="text-sm text-slate-400">{periodLabel}</span>
                  <span className="text-xs text-slate-400">
                    · {periodDeliveries.length}{" "}
                    {periodDeliveries.length === 1 ? "delivery" : "deliveries"}
                  </span>
                </div>
                {bars.length > 0 ? (
                  <BarChart bars={bars} labels={labels} />
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <svg
                      className="w-10 h-10 text-slate-200 mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                    <p className="text-sm text-slate-400">
                      No deliveries in this period
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* ── Recent deliveries ────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-slate-700">
              Recent deliveries
            </p>
            {!isLoading && deliveries.length > 0 && (
              <span className="text-xs text-slate-400">
                {deliveries.length} total
              </span>
            )}
          </div>

          <div className="space-y-2">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))
            ) : deliveries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 bg-white border border-slate-100 rounded-2xl">
                <svg
                  className="w-10 h-10 text-slate-200 mb-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
                <p className="text-sm font-medium text-slate-500">
                  No deliveries yet
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Completed deliveries will appear here
                </p>
              </div>
            ) : (
              deliveries.map((d, i) => (
                <DeliveryRow key={d._id?.$oid || d._id || i} d={d} />
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
