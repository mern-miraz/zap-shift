import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

// ─── Status config ────────────────────────────────────────────
const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    icon: ClockIcon,
    gradient: "from-amber-400 to-orange-500",
    lightBg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    dot: "bg-amber-500",
    activeBorder: "border-amber-500",
    description: "Awaiting pickup assignment",
  },
  assigned: {
    label: "Assigned",
    icon: UserCheckIcon,
    gradient: "from-blue-400 to-indigo-500",
    lightBg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    dot: "bg-blue-500",
    activeBorder: "border-blue-500",
    description: "Rider assigned, not picked up yet",
  },
  in_transit: {
    label: "In Transit",
    icon: TruckIcon,
    gradient: "from-violet-400 to-purple-600",
    lightBg: "bg-violet-50",
    border: "border-violet-200",
    text: "text-violet-700",
    dot: "bg-violet-500",
    activeBorder: "border-violet-500",
    description: "Rider picked up, on the way",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    icon: MapPinIcon,
    gradient: "from-cyan-400 to-teal-500",
    lightBg: "bg-cyan-50",
    border: "border-cyan-200",
    text: "text-cyan-700",
    dot: "bg-cyan-500",
    activeBorder: "border-cyan-500",
    description: "Last-mile delivery in progress",
  },
  delivered: {
    label: "Delivered",
    icon: CheckCircleIcon,
    gradient: "from-emerald-400 to-green-600",
    lightBg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
    activeBorder: "border-emerald-500",
    description: "Successfully delivered",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircleIcon,
    gradient: "from-red-400 to-rose-600",
    lightBg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    dot: "bg-red-500",
    activeBorder: "border-red-500",
    description: "Order was cancelled",
  },
};

const FALLBACK_CONFIG = {
  label: "Unknown",
  icon: BoxIcon,
  gradient: "from-slate-400 to-slate-600",
  lightBg: "bg-slate-50",
  border: "border-slate-200",
  text: "text-slate-600",
  dot: "bg-slate-400",
  activeBorder: "border-slate-500",
  description: "Unknown status",
};

// ─── Icons ────────────────────────────────────────────────────
function ClockIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z"
      />
    </svg>
  );
}
function UserCheckIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 10l2 2 4-4"
      />
    </svg>
  );
}
function TruckIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10l2 2h10l2-2zM13 8h4l3 5v3h-7V8z"
      />
    </svg>
  );
}
function MapPinIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}
function CheckCircleIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}
function XCircleIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}
function BoxIcon({ className }) {
  return (
    <svg
      className={className}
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
  );
}
function ChevronRightIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 5l7 7-7 7"
      />
    </svg>
  );
}
function ArrowLeftIcon({ className }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10 19l-7-7m0 0l7-7m-7 7h18"
      />
    </svg>
  );
}

// ─── Helpers ──────────────────────────────────────────────────
function fmtDate(val) {
  if (!val) return "—";
  const d = new Date(val?.$date ?? val);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Skeleton({ className }) {
  return (
    <div className={`animate-pulse bg-slate-100 rounded-xl ${className}`} />
  );
}

// ─── Status Card ──────────────────────────────────────────────
function StatusCard({ status, count, total, isActive, onClick }) {
  const cfg = STATUS_CONFIG[status] ?? FALLBACK_CONFIG;
  const Icon = cfg.icon;
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-2xl border-2 p-5 transition-all duration-200 group
        bg-white hover:shadow-md hover:-translate-y-0.5
        ${isActive ? `${cfg.activeBorder} shadow-md -translate-y-0.5` : "border-slate-100 hover:border-slate-200"}`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between mb-4">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br ${cfg.gradient}`}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full ${cfg.lightBg} ${cfg.text}`}
          >
            {pct}%
          </span>
          <ChevronRightIcon
            className={`w-4 h-4 transition-transform ${isActive ? `${cfg.text} translate-x-0.5` : "text-slate-300 group-hover:text-slate-400"}`}
          />
        </div>
      </div>

      {/* Count */}
      <p className="text-3xl font-bold text-slate-800 mb-0.5 leading-none">
        {count.toLocaleString()}
      </p>
      <p className="text-sm font-semibold text-slate-600 mb-1">{cfg.label}</p>
      <p className="text-xs text-slate-400 leading-snug">{cfg.description}</p>

      {/* Progress bar */}
      <div className="mt-4 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${cfg.gradient} transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </button>
  );
}

// ─── Detail Panel ─────────────────────────────────────────────
function DetailPanel({ status, onClose, axiosSecure }) {
  const cfg = STATUS_CONFIG[status] ?? FALLBACK_CONFIG;
  const Icon = cfg.icon;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["parcels-by-status", status],
    queryFn: async () => {
      const { data } = await axiosSecure.get(
        `/parcels?deliveryStatus=${status}`,
      );
      return data;
    },
    enabled: !!status,
  });

  const parcels = data?.data ?? [];

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
      {/* Header */}
      <div
        className={`px-5 py-4 bg-gradient-to-r ${cfg.gradient} flex items-center justify-between`}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
            <Icon className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{cfg.label}</p>
            <p className="text-white/70 text-xs">
              {isLoading ? "Loading…" : `${parcels.length} parcels`}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 text-white/80 hover:text-white text-xs font-medium transition-colors"
        >
          <ArrowLeftIcon className="w-3.5 h-3.5" />
          Back
        </button>
      </div>

      {/* Body */}
      <div className="p-4">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <XCircleIcon className="w-10 h-10 text-red-300 mb-2" />
            <p className="text-sm text-slate-500 font-medium">
              Failed to load parcels
            </p>
          </div>
        ) : parcels.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <BoxIcon className="w-10 h-10 text-slate-200 mb-2" />
            <p className="text-sm text-slate-500 font-medium">
              No parcels in this status
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1 custom-scroll">
            {parcels.map((parcel) => (
              <div
                key={parcel._id}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/60 transition-all"
              >
                {/* Icon */}
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${cfg.lightBg}`}
                >
                  <BoxIcon className={`w-4 h-4 ${cfg.text}`} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 rounded px-1.5 py-0.5">
                      {parcel.trackingId || "—"}
                    </span>
                    <span className="text-xs text-slate-400 font-medium truncate">
                      {parcel.parcelName}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {parcel.sender?.serviceCenter ||
                      parcel.sender?.district ||
                      "—"}
                    {" → "}
                    {parcel.receiver?.serviceCenter ||
                      parcel.receiver?.district ||
                      "—"}
                    {" · "}
                    {fmtDate(parcel.createdAt)}
                  </p>
                </div>

                {/* Right */}
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-slate-800">
                    ৳{parcel.pricing?.totalCost ?? "—"}
                  </p>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                      parcel.paymentStatus === "paid"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {parcel.paymentStatus || "unpaid"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────
const AdminDashboard = () => {
  const axiosSecure = useAxiosSecure();
  const [activeStatus, setActiveStatus] = useState(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["delivery-status-count"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/parcels/delivery/status-count");
      return data;
    },
  });

  const statusCounts = data ?? [];
  const total = statusCounts.reduce((s, item) => s + item.count, 0);

  // Sort by a preferred order
  const ORDER = [
    "pending",
    "assigned",
    "in_transit",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ];
  const sorted = [...statusCounts].sort(
    (a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status),
  );

  const handleCardClick = (status) => {
    setActiveStatus((prev) => (prev === status ? null : status));
  };

  return (
    <div className="space-y-6 px-1 py-2">
      {/* ── Header ─────────────────────────────── */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 leading-tight">
            Delivery Overview
          </h1>
        </div>

        {!isLoading && !isError && (
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5">
            <BoxIcon className="w-4 h-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500 leading-none mb-0.5">
                Total parcels
              </p>
              <p className="text-lg font-bold text-slate-800 leading-none">
                {total.toLocaleString()}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Error ──────────────────────────────── */}
      {isError && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <XCircleIcon className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-700">Failed to load statistics.</p>
          <button
            onClick={refetch}
            className="ml-auto text-sm font-semibold text-red-700 hover:text-red-900 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* ── Status Cards Grid ───────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-44" />
            ))
          : sorted.map((item) => (
              <StatusCard
                key={item.status}
                status={item.status}
                count={item.count}
                total={total}
                isActive={activeStatus === item.status}
                onClick={() => handleCardClick(item.status)}
              />
            ))}
      </div>

      {/* ── Detail Panel ────────────────────────── */}
      {activeStatus && (
        <DetailPanel
          status={activeStatus}
          onClose={() => setActiveStatus(null)}
          axiosSecure={axiosSecure}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
