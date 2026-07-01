import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import useAxiosSecure from "../../hooks/useAxiosSecure";

// ── helpers ───────────────────────────────────────────────────

function toDate(val) {
  if (!val) return null;
  if (typeof val === "string") return new Date(val);
  if (val.$date) return new Date(val.$date);
  return new Date(val);
}

function fmtDateTime(val) {
  const d = toDate(val);
  if (!d) return null;
  return {
    date: d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
  };
}

const STATUS_STEPS = [
  {
    key: "pending",
    label: "Parcel Booked",
    icon: BookIcon,
    dateField: "createdAt",
  },
  {
    key: "assigned",
    label: "Rider Assigned",
    icon: RiderIcon,
    dateField: "assignedAt",
  },
  {
    key: "in_transit",
    label: "Picked Up & In Transit",
    icon: TruckIcon,
    dateField: "pickedUpAt",
  },
  {
    key: "delivered",
    label: "Delivered",
    icon: CheckIcon,
    dateField: "deliveredAt",
  },
];

const STATUS_ORDER = ["pending", "assigned", "in_transit", "delivered"];

function getStepState(stepKey, currentStatus) {
  const stepIdx = STATUS_ORDER.indexOf(stepKey);
  const currentIdx = STATUS_ORDER.indexOf(currentStatus);
  if (stepIdx < currentIdx) return "done";
  if (stepIdx === currentIdx) return "active";
  return "upcoming";
}

const STATUS_META = {
  pending: {
    label: "Booked",
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  assigned: {
    label: "Assigned",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    dot: "bg-blue-500",
  },
  in_transit: {
    label: "In Transit",
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200",
    dot: "bg-violet-500",
  },
  delivered: {
    label: "Delivered",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
};

// ── icons ─────────────────────────────────────────────────────

function BookIcon({ className }) {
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
        strokeWidth={1.8}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0121 9.414V19a2 2 0 01-2 2z"
      />
    </svg>
  );
}
function RiderIcon({ className }) {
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
        strokeWidth={1.8}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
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
        strokeWidth={1.8}
        d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414A1 1 0 0121 11.414V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0 2 2 0 00-4 0zm10 0a2 2 0 104 0 2 2 0 00-4 0z"
      />
    </svg>
  );
}
function CheckIcon({ className }) {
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
        strokeWidth={1.8}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}
function SearchIcon({ className }) {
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
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );
}
function PackageIcon({ className }) {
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
        strokeWidth={1.8}
        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
      />
    </svg>
  );
}
function ArrowIcon({ className }) {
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
        d="M17 8l4 4m0 0l-4 4m4-4H3"
      />
    </svg>
  );
}

// ── sub-components ────────────────────────────────────────────

function SearchBar({ value, onChange, onSearch, isLoading }) {
  const handleKey = (e) => e.key === "Enter" && onSearch();
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            onKeyDown={handleKey}
            placeholder="Enter tracking ID e.g. TRK-MQP3LAZ4-H6SH"
            className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 bg-white
                       text-sm font-mono text-slate-700 placeholder-slate-400
                       focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent
                       shadow-sm transition"
          />
        </div>
        <button
          onClick={onSearch}
          disabled={!value.trim() || isLoading}
          className="px-6 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-700
                     text-white text-sm font-semibold shadow-sm
                     disabled:opacity-50 disabled:cursor-not-allowed
                     transition-all active:scale-[0.98] flex items-center gap-2 flex-shrink-0"
        >
          {isLoading ? (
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
          ) : (
            <SearchIcon className="w-4 h-4" />
          )}
          Track
        </button>
      </div>
    </div>
  );
}

function ParcelInfoCard({ parcel }) {
  const meta = STATUS_META[parcel.deliveryStatus] || STATUS_META.pending;
  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
      {/* top accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-violet-500 to-indigo-500" />
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 flex-shrink-0">
              <PackageIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-slate-800 text-base leading-snug">
                {parcel.parcelName}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {parcel.parcelType}
                {parcel.weight ? ` · ${parcel.weight} kg` : ""}
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${meta.bg} ${meta.color} ${meta.border}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${meta.dot} ${parcel.deliveryStatus === "in_transit" ? "animate-pulse" : ""}`}
            />
            {meta.label}
          </span>
        </div>

        {/* Route */}
        <div className="mt-5 flex items-center gap-3">
          <div className="flex-1 bg-slate-50 rounded-xl px-4 py-3 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-0.5">
              From
            </p>
            <p className="text-sm font-semibold text-slate-700">
              {parcel.sender?.serviceCenter || parcel.sender?.district || "—"}
            </p>
            <p className="text-xs text-slate-400">{parcel.sender?.district}</p>
          </div>
          <div className="flex-shrink-0 text-slate-300">
            <ArrowIcon className="w-5 h-5" />
          </div>
          <div className="flex-1 bg-slate-50 rounded-xl px-4 py-3 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-0.5">
              To
            </p>
            <p className="text-sm font-semibold text-slate-700">
              {parcel.receiver?.serviceCenter ||
                parcel.receiver?.district ||
                "—"}
            </p>
            <p className="text-xs text-slate-400">
              {parcel.receiver?.district}
            </p>
          </div>
        </div>

        {/* Tracking ID */}
        <div className="mt-4 flex items-center justify-between bg-slate-50 rounded-xl px-4 py-2.5">
          <span className="text-xs text-slate-400 font-medium">
            Tracking ID
          </span>
          <span className="font-mono text-xs font-semibold text-slate-700">
            {parcel.trackingId}
          </span>
        </div>
      </div>
    </div>
  );
}

function TimelineStep({ step, state, parcel, isLast }) {
  const dt = fmtDateTime(parcel[step.dateField]);
  const Icon = step.icon;

  const iconStyle = {
    done: "bg-emerald-500 border-emerald-500 text-white",
    active:
      "bg-violet-600 border-violet-600 text-white shadow-lg shadow-violet-200",
    upcoming: "bg-white border-slate-200 text-slate-300",
  }[state];

  const lineStyle = state === "done" ? "bg-emerald-400" : "bg-slate-100";

  const labelStyle = {
    done: "text-slate-700",
    active: "text-violet-700 font-semibold",
    upcoming: "text-slate-400",
  }[state];

  return (
    <div className="flex gap-4">
      {/* Left: icon + line */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div
          className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${iconStyle}`}
        >
          {state === "done" ? (
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M5 13l4 4L19 7"
              />
            </svg>
          ) : (
            <Icon className="w-4 h-4" />
          )}
        </div>
        {!isLast && (
          <div
            className={`w-0.5 flex-1 mt-1 min-h-[2rem] rounded-full transition-all ${lineStyle}`}
          />
        )}
      </div>

      {/* Right: content */}
      <div className={`pb-8 flex-1 ${isLast ? "pb-0" : ""}`}>
        <div className="flex items-start justify-between gap-4 flex-wrap min-h-[40px]">
          <div>
            <p className={`text-sm transition-all ${labelStyle}`}>
              {step.label}
            </p>
            {state === "active" && (
              <p className="text-xs text-violet-500 font-medium mt-0.5 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse inline-block" />
                Current status
              </p>
            )}
            {state === "upcoming" && (
              <p className="text-xs text-slate-300 mt-0.5">Pending</p>
            )}
          </div>
          {dt && (
            <div className="text-right flex-shrink-0">
              <p className="text-xs font-semibold text-slate-600">{dt.date}</p>
              <p className="text-xs text-slate-400">{dt.time}</p>
            </div>
          )}
        </div>

        {/* history messages if available */}
        {state !== "upcoming" && parcel._historyMap?.[step.key] && (
          <div className="mt-2 bg-slate-50 rounded-lg px-3 py-2">
            <p className="text-xs text-slate-500">
              {parcel._historyMap[step.key]}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function NotFoundState({ trackingId }) {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-10 text-center">
      <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
        <svg
          className="w-7 h-7 text-red-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-1">
        Parcel not found
      </h3>
      <p className="text-sm text-slate-400 max-w-xs mx-auto">
        No parcel matched{" "}
        <span className="font-mono font-semibold text-slate-600">
          {trackingId}
        </span>
        . Check the ID and try again.
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <div className="w-16 h-16 rounded-2xl bg-violet-50 flex items-center justify-center mx-auto mb-4 text-violet-400">
        <PackageIcon className="w-7 h-7" />
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-1">
        Track your parcel
      </h3>
      <p className="text-sm text-slate-400 max-w-xs mx-auto">
        Enter your tracking ID above to see real-time status and delivery
        updates.
      </p>
    </div>
  );
}

// ── main component ────────────────────────────────────────────

const Tracking = () => {
  const [searchParams] = useSearchParams();
  const paramId = searchParams.get("trackingId");
  const navigate = useNavigate();
  const axiosSecure = useAxiosSecure();

  const [inputId, setInputId] = useState(paramId || "");
  const [searchId, setSearchId] = useState(paramId || "");

  const handleSearch = () => {
    const id = inputId.trim();
    if (!id) return;
    setSearchId(id);
    navigate(`/tracking?trackingId=${id}`, { replace: true });
  };

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["tracking", searchId],
    queryFn: async () => {
      const res = await axiosSecure.get(`/track/${searchId}`);
      return res.data;
    },
    enabled: !!searchId,
    retry: false,
  });

  const parcel = data?.data?.parcel || null;
  const history = data?.data?.history || [];

  console.log(parcel, history);

  // Build a map of status → message from history array (Approach 2 support)
  const historyMap = history.reduce((acc, h) => {
    acc[h.status] = h.message;
    return acc;
  }, {});

  // Attach historyMap to parcel for timeline steps
  const parcelWithHistory = parcel
    ? { ...parcel, _historyMap: historyMap }
    : null;

  const is404 = isError && error?.response?.status === 404;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Hero header ── */}
      <div className="bg-gradient-to-br from-violet-600 via-violet-700 to-indigo-700 px-4 pt-12 pb-20">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-violet-300 text-xs font-semibold uppercase tracking-widest mb-3">
            Real-time tracking
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2 leading-tight">
            Where's my parcel?
          </h1>
          <p className="text-violet-300 text-sm mb-8">
            Enter your tracking ID to get live delivery updates
          </p>
          <SearchBar
            value={inputId}
            onChange={setInputId}
            onSearch={handleSearch}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* ── Content (pulls up over hero) ── */}
      <div className="max-w-2xl mx-auto px-4 -mt-10 pb-16 space-y-4">
        {/* Loading */}
        {isLoading && (
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-8 text-center animate-pulse">
            <div className="w-12 h-12 rounded-full bg-slate-100 mx-auto mb-4" />
            <div className="h-3 w-48 bg-slate-100 rounded mx-auto mb-2" />
            <div className="h-3 w-32 bg-slate-100 rounded mx-auto" />
          </div>
        )}

        {/* Not found */}
        {is404 && !isLoading && <NotFoundState trackingId={searchId} />}

        {/* Other error */}
        {isError && !is404 && !isLoading && (
          <div className="bg-white border border-red-100 rounded-2xl shadow-sm p-6 text-center">
            <p className="text-sm font-semibold text-red-600 mb-1">
              Something went wrong
            </p>
            <p className="text-xs text-slate-400">
              {error?.message || "Please try again."}
            </p>
          </div>
        )}

        {/* Results */}
        {parcelWithHistory && !isLoading && (
          <>
            {/* Parcel info card */}
            <ParcelInfoCard parcel={parcelWithHistory} />

            {/* Timeline card */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 pt-5 pb-3 border-b border-slate-50 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-700">
                  Delivery timeline
                </p>
                <span className="text-xs text-slate-400">
                  {
                    STATUS_STEPS.filter((s) => parcelWithHistory[s.dateField])
                      .length
                  }{" "}
                  of {STATUS_STEPS.length} steps
                </span>
              </div>
              <div className="px-5 pt-5 pb-4">
                {STATUS_STEPS.map((step, i) => (
                  <TimelineStep
                    key={step.key}
                    step={step}
                    state={getStepState(
                      step.key,
                      parcelWithHistory.deliveryStatus,
                    )}
                    parcel={parcelWithHistory}
                    isLast={i === STATUS_STEPS.length - 1}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {/* Empty state (no search yet) */}
        {!searchId && !isLoading && <EmptyState />}
      </div>
    </div>
  );
};

export default Tracking;
