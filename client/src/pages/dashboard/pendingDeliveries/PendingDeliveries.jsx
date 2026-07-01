import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useAuth } from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

/* ── Icons ─────────────────────────────────────────────────── */
const PackageIcon = ({ className = "w-5 h-5" }) => (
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
const TruckIcon = ({ className = "w-5 h-5" }) => (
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
      d="M13 16V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1m8-1a1 1 0 0 1-1 1H9m4-1V8a1 1 0 0 1 1-1h2.586a1 1 0 0 1 .707.293l3.414 3.414A1 1 0 0 1 21 11.414V16a1 1 0 0 1-1 1h-1m-6-1a1 1 0 0 0 1 1h1M5 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0zm10 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0z"
    />
  </svg>
);
const MapPinIcon = () => (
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
      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"
    />
  </svg>
);
const PhoneIcon = () => (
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
      d="M3 5a2 2 0 0 1 2-2h3.28a1 1 0 0 1 .948.684l1.498 4.493a1 1 0 0 1-.502 1.21l-2.257 1.13a11.042 11.042 0 0 0 5.516 5.516l1.13-2.257a1 1 0 0 1 1.21-.502l4.493 1.498A1 1 0 0 1 21 15.72V19a2 2 0 0 1-2 2h-1C9.716 21 3 14.284 3 6V5z"
    />
  </svg>
);
const WeightIcon = () => (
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
      d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 0 0 6.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 0 0 6.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
    />
  </svg>
);
const EyeIcon = () => (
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
      d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
    />
  </svg>
);
const XIcon = () => (
  <svg
    className="w-5 h-5"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);
const UserIcon = () => (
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
      d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 14a7 7 0 0 0-7 7h14a7 7 0 0 0-7-7z"
    />
  </svg>
);
const SearchIcon = () => (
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
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>
);

/* ── Status config ──────────────────────────────────────────── */
const STATUS = {
  assigned: {
    label: "Assigned",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-400",
    icon: <PackageIcon className="w-5 h-5" />,
    iconBg: "bg-amber-50 text-amber-500",
    cardBorder: "hover:border-amber-200",
  },
  in_transit: {
    label: "In Transit",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500 animate-pulse",
    icon: <TruckIcon className="w-5 h-5" />,
    iconBg: "bg-blue-50 text-blue-500",
    cardBorder: "hover:border-blue-200",
  },
  delivered: {
    label: "Delivered",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    icon: null,
    iconBg: "bg-emerald-50 text-emerald-500",
    cardBorder: "hover:border-emerald-200",
  },
};

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "assigned", label: "Assigned" },
  { key: "in_transit", label: "In Transit" },
];

/* ── Helpers ────────────────────────────────────────────────── */
const relativeDate = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const diffH = Math.floor((Date.now() - d) / 36e5);
  const diffD = Math.floor(diffH / 24);
  if (diffH < 1) return "Just now";
  if (diffH < 24) return `${diffH}h ago`;
  if (diffD === 1) return "Yesterday";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
};

/* ── Skeleton ───────────────────────────────────────────────── */
const SkeletonCard = () => (
  <div className="bg-white border border-slate-200 rounded-2xl p-5 animate-pulse">
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-100" />
        <div className="space-y-2">
          <div className="h-4 w-32 bg-slate-100 rounded" />
          <div className="h-3 w-20 bg-slate-100 rounded" />
        </div>
      </div>
      <div className="h-6 w-20 bg-slate-100 rounded-full" />
    </div>
    <div className="space-y-2 mt-3">
      <div className="h-3 w-44 bg-slate-100 rounded" />
      <div className="h-3 w-28 bg-slate-100 rounded" />
    </div>
    <div className="mt-4 flex gap-2">
      <div className="h-9 flex-1 bg-slate-100 rounded-xl" />
      <div className="h-9 flex-1 bg-slate-100 rounded-xl" />
    </div>
  </div>
);

/* ── Toast ──────────────────────────────────────────────────── */
const Toast = ({ message, type = "success" }) => (
  <div
    className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-[slideUp_0.25s_ease]
    ${type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}
  >
    {type === "success" ? (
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
          d="M5 13l4 4L19 7"
        />
      </svg>
    ) : (
      <XIcon />
    )}
    {message}
  </div>
);

/* ── Spinner ────────────────────────────────────────────────── */
const Spinner = () => (
  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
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
      d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
    />
  </svg>
);

/* ── Detail Modal ───────────────────────────────────────────── */
const DetailModal = ({ parcel, onClose }) => {
  if (!parcel) return null;
  const st = STATUS[parcel.deliveryStatus] ?? STATUS.assigned;

  const InfoRow = ({ icon, label, value }) =>
    value ? (
      <div className="flex items-start gap-2.5 text-sm">
        <span className="text-slate-400 mt-0.5 flex-shrink-0">{icon}</span>
        <div>
          <p className="text-xs text-slate-400 leading-none mb-0.5">{label}</p>
          <p className="text-slate-700 font-medium">{value}</p>
        </div>
      </div>
    ) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${st.iconBg}`}
            >
              {st.icon ?? <PackageIcon className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="font-bold text-slate-800 leading-none">
                {parcel.parcelName}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {parcel.parcelType}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition"
          >
            <XIcon />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-lg px-2.5 py-1">
              {parcel.trackingId}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${st.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
              {st.label}
            </span>
          </div>

          {parcel.weight && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span className="text-slate-400">
                <WeightIcon />
              </span>
              <span>{parcel.weight} kg</span>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Receiver
            </p>
            <div className="space-y-2.5">
              <InfoRow
                icon={<UserIcon />}
                label="Name"
                value={parcel.receiver?.name}
              />
              <InfoRow
                icon={<PhoneIcon />}
                label="Phone"
                value={parcel.receiver?.contact || parcel.receiver?.phone}
              />
              <InfoRow
                icon={<MapPinIcon />}
                label="Address"
                value={parcel.receiver?.address}
              />
              <InfoRow
                icon={<MapPinIcon />}
                label="District"
                value={parcel.receiver?.district}
              />
              {parcel.receiver?.serviceCenter && (
                <InfoRow
                  icon={<MapPinIcon />}
                  label="Service Centre"
                  value={parcel.receiver.serviceCenter}
                />
              )}
            </div>
          </div>

          <div className="border-t border-slate-100" />

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Sender
            </p>
            <div className="space-y-2.5">
              <InfoRow
                icon={<UserIcon />}
                label="Name"
                value={parcel.sender?.name}
              />
              <InfoRow
                icon={<PhoneIcon />}
                label="Phone"
                value={parcel.sender?.contact || parcel.sender?.phone}
              />
              <InfoRow
                icon={<MapPinIcon />}
                label="Address"
                value={parcel.sender?.address}
              />
              <InfoRow
                icon={<MapPinIcon />}
                label="District"
                value={parcel.sender?.district}
              />
            </div>
          </div>

          {(parcel.assignedAt || parcel.pickedUpAt) && (
            <>
              <div className="border-t border-slate-100" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  Timeline
                </p>
                <div className="space-y-2">
                  {parcel.assignedAt && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
                      Assigned {relativeDate(parcel.assignedAt)}
                    </div>
                  )}
                  {parcel.pickedUpAt && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                      Picked up {relativeDate(parcel.pickedUpAt)}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-100">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Search + Filter bar ────────────────────────────────────── */
const SearchFilterBar = ({
  search,
  onSearch,
  activeFilter,
  onFilter,
  counts,
}) => (
  <div className="flex flex-col sm:flex-row gap-3">
    {/* Search input */}
    <div className="relative flex-1">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
        <SearchIcon />
      </span>
      <input
        type="text"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search parcel name, tracking ID, district…"
        className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 bg-white
                   text-sm text-slate-700 placeholder-slate-400
                   focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent
                   shadow-sm transition"
      />
      {search && (
        <button
          onClick={() => onSearch("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
        >
          <XIcon />
        </button>
      )}
    </div>

    {/* Status filter tabs */}
    <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 flex-shrink-0">
      {FILTER_TABS.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onFilter(tab.key)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5
            ${
              activeFilter === tab.key
                ? "bg-white shadow-sm text-slate-800"
                : "text-slate-500 hover:text-slate-700"
            }`}
        >
          {tab.label}
          {counts[tab.key] > 0 && (
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold
              ${activeFilter === tab.key ? "bg-amber-100 text-amber-700" : "bg-slate-200 text-slate-500"}`}
            >
              {counts[tab.key]}
            </span>
          )}
        </button>
      ))}
    </div>
  </div>
);

/* ── Parcel Card ────────────────────────────────────────────── */
const ParcelCard = ({
  parcel,
  onView,
  onPickup,
  onDeliver,
  isPickupPending,
  isDeliverPending,
}) => {
  const st = STATUS[parcel.deliveryStatus] ?? STATUS.assigned;
  const isAssigned = parcel.deliveryStatus === "assigned";
  const isInTransit = parcel.deliveryStatus === "in_transit";
  const assignedLabel = relativeDate(parcel.assignedAt);

  return (
    <div
      className={`bg-white border border-slate-200 rounded-2xl shadow-sm transition-all duration-200 hover:shadow-md flex flex-col ${st.cardBorder}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between p-5 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${st.iconBg}`}
          >
            {st.icon ?? <PackageIcon />}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-800 truncate leading-snug">
              {parcel.parcelName}
            </p>
            {parcel.parcelType && (
              <p className="text-xs text-slate-400">{parcel.parcelType}</p>
            )}
          </div>
        </div>
        <span
          className={`ml-2 flex-shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${st.badge}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
          {st.label}
        </span>
      </div>

      <div className="mx-5 border-t border-slate-100" />

      {/* Body */}
      <div className="p-5 pt-4 space-y-3 flex-1">
        {/* Tracking ID */}
        <span className="font-mono text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-lg px-2 py-1 inline-block">
          {parcel.trackingId}
        </span>

        {/* Receiver */}
        {(parcel.receiver?.name ||
          parcel.receiver?.address ||
          parcel.receiver?.serviceCenter) && (
          <div className="flex items-start gap-2 text-sm text-slate-500">
            <span className="text-slate-400 flex-shrink-0 mt-0.5">
              <MapPinIcon />
            </span>
            <div>
              {parcel.receiver?.name && (
                <p className="font-medium text-slate-700">
                  {parcel.receiver.name}
                </p>
              )}
              {parcel.receiver?.serviceCenter && (
                <p className="text-xs text-slate-500">
                  {parcel.receiver.serviceCenter}
                </p>
              )}
              {parcel.receiver?.address && (
                <p className="text-xs text-slate-400 leading-relaxed">
                  {parcel.receiver.address}
                </p>
              )}
              {parcel.receiver?.district && (
                <p className="text-xs text-slate-400">
                  {parcel.receiver.district}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Contact */}
        {(parcel.receiver?.contact || parcel.receiver?.phone) && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="text-slate-400 flex-shrink-0">
              <PhoneIcon />
            </span>
            <a
              href={`tel:${parcel.receiver?.contact || parcel.receiver?.phone}`}
              className="hover:text-blue-600 transition-colors"
            >
              {parcel.receiver?.contact || parcel.receiver?.phone}
            </a>
          </div>
        )}

        {/* Weight */}
        {parcel.weight && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="flex-shrink-0">
              <WeightIcon />
            </span>
            <span>{parcel.weight} kg</span>
          </div>
        )}

        {/* Assigned time */}
        {assignedLabel && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
              />
            </svg>
            <span>Assigned {assignedLabel}</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 flex gap-2">
        <button
          onClick={() => onView(parcel)}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold
                     border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300
                     transition-all flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <EyeIcon />
          <span className="hidden sm:inline">Details</span>
        </button>

        {isAssigned && (
          <button
            onClick={() => onPickup(parcel._id)}
            disabled={isPickupPending}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold
                       bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white shadow-sm
                       disabled:opacity-60 transition-all focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            {isPickupPending ? (
              <Spinner />
            ) : (
              <>
                <PackageIcon className="w-4 h-4" />
                Pick Up
              </>
            )}
          </button>
        )}

        {isInTransit && (
          <button
            onClick={() => onDeliver(parcel._id)}
            disabled={isDeliverPending}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold
                       bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white shadow-sm
                       disabled:opacity-60 transition-all focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            {isDeliverPending ? (
              <Spinner />
            ) : (
              <>
                <TruckIcon className="w-4 h-4" />
                Mark Delivered
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

/* ── Page header ────────────────────────────────────────────── */
const PageHeader = ({ assigned, inTransit }) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-500 mb-1">
        Rider Dashboard
      </p>
      <h1 className="text-2xl font-bold text-slate-800 leading-tight">
        Pending Deliveries
      </h1>
    </div>
    {(assigned !== null || inTransit !== null) && (
      <div className="flex items-center gap-2 self-start sm:self-auto">
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
          <span className="text-amber-500">
            <PackageIcon />
          </span>
          <div>
            <p className="text-xs text-amber-600 font-medium leading-none mb-0.5">
              Assigned
            </p>
            <p className="text-xl font-bold text-amber-700 leading-none">
              {assigned ?? "–"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5">
          <span className="text-blue-500">
            <TruckIcon />
          </span>
          <div>
            <p className="text-xs text-blue-600 font-medium leading-none mb-0.5">
              In Transit
            </p>
            <p className="text-xl font-bold text-blue-700 leading-none">
              {inTransit ?? "–"}
            </p>
          </div>
        </div>
      </div>
    )}
  </div>
);

/* ── Main ───────────────────────────────────────────────────── */
const PendingDeliveries = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const riderEmail = user?.email;

  const [detailParcel, setDetailParcel] = useState(null);
  const [toast, setToast] = useState(null);
  const [pendingPickupId, setPendingPickupId] = useState(null);
  const [pendingDeliverId, setPendingDeliverId] = useState(null);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  /* ── Query ── */
  const {
    data: parcels = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["pending-parcels", riderEmail],
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/parcels/rider/pending?riderEmail=${riderEmail}`,
      );
      return res.data.data;
    },
    enabled: !!riderEmail,
  });

  /* ── Mutations ── */
  const pickupMutation = useMutation({
    mutationFn: (id) => axiosSecure.patch(`/parcels/${id}/pickup`),
    onMutate: (id) => setPendingPickupId(id),
    onSettled: () => setPendingPickupId(null),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pending-parcels", riderEmail],
      });
      queryClient.invalidateQueries({ queryKey: ["my-deliveries"] });
      showToast("Parcel picked up — now in transit!");
    },
    onError: (err) =>
      showToast(err?.response?.data?.message || "Pickup failed.", "error"),
  });

  const deliverMutation = useMutation({
    mutationFn: (id) => axiosSecure.patch(`/parcels/${id}/deliver`),
    onMutate: (id) => setPendingDeliverId(id),
    onSettled: () => setPendingDeliverId(null),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pending-parcels", riderEmail],
      });
      queryClient.invalidateQueries({ queryKey: ["my-deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["completed-deliveries"] });
      showToast("Delivery confirmed!");
    },
    onError: (err) =>
      showToast(
        err?.response?.data?.message || "Delivery update failed.",
        "error",
      ),
  });

  /* ── Derived ── */
  const assignedCount = parcels.filter(
    (p) => p.deliveryStatus === "assigned",
  ).length;
  const inTransitCount = parcels.filter(
    (p) => p.deliveryStatus === "in_transit",
  ).length;

  const tabCounts = {
    all: parcels.length,
    assigned: assignedCount,
    in_transit: inTransitCount,
  };

  // Search + filter combined
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return parcels.filter((p) => {
      // status filter
      if (activeFilter !== "all" && p.deliveryStatus !== activeFilter)
        return false;
      // search filter
      if (!q) return true;
      return (
        p.parcelName?.toLowerCase().includes(q) ||
        p.trackingId?.toLowerCase().includes(q) ||
        p.parcelType?.toLowerCase().includes(q) ||
        p.receiver?.district?.toLowerCase().includes(q) ||
        p.receiver?.serviceCenter?.toLowerCase().includes(q) ||
        p.receiver?.address?.toLowerCase().includes(q) ||
        p.sender?.district?.toLowerCase().includes(q) ||
        p.sender?.serviceCenter?.toLowerCase().includes(q)
      );
    });
  }, [parcels, search, activeFilter]);

  /* ── Loading ── */
  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader assigned={null} inTransit={null} />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      </div>
    );
  }

  /* ── Error ── */
  if (isError) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="text-center space-y-3 max-w-sm">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto">
            <svg
              className="w-7 h-7 text-red-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01M12 3a9 9 0 1 0 0 18A9 9 0 0 0 12 3z"
              />
            </svg>
          </div>
          <h3 className="font-semibold text-slate-800">
            Couldn't load pending deliveries
          </h3>
          <p className="text-sm text-slate-500">{error?.message}</p>
        </div>
      </div>
    );
  }

  /* ── Empty (no parcels at all) ── */
  if (parcels.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader assigned={0} inTransit={0} />
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center mb-4 text-amber-400">
            <PackageIcon className="w-8 h-8" />
          </div>
          <h3 className="text-base font-semibold text-slate-700 mb-1">
            No pending deliveries
          </h3>
          <p className="text-sm text-slate-400 max-w-xs">
            Parcels assigned to you will appear here, ready to pick up.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-5">
        <PageHeader assigned={assignedCount} inTransit={inTransitCount} />

        {/* ── Search + filter bar ── */}
        <SearchFilterBar
          search={search}
          onSearch={setSearch}
          activeFilter={activeFilter}
          onFilter={setActiveFilter}
          counts={tabCounts}
        />

        {/* ── Result count ── */}
        {(search || activeFilter !== "all") && (
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filtered.length}
            </span>{" "}
            of {parcels.length} parcels
            {search && (
              <>
                {" "}
                for{" "}
                <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded ml-1">
                  "{search}"
                </span>
              </>
            )}
          </p>
        )}

        {/* ── No results from search ── */}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center bg-white border border-slate-100 rounded-2xl">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mb-3 text-slate-300">
              <SearchIcon />
            </div>
            <p className="text-sm font-semibold text-slate-600 mb-1">
              No parcels matched
            </p>
            <p className="text-xs text-slate-400">
              Try a different search term or filter
            </p>
            <button
              onClick={() => {
                setSearch("");
                setActiveFilter("all");
              }}
              className="mt-3 text-xs text-amber-600 hover:text-amber-700 font-semibold"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* ── Cards grid ── */}
        {filtered.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((parcel) => (
              <ParcelCard
                key={parcel._id}
                parcel={parcel}
                onView={setDetailParcel}
                onPickup={(id) => pickupMutation.mutate(id)}
                onDeliver={(id) => deliverMutation.mutate(id)}
                isPickupPending={pendingPickupId === parcel._id}
                isDeliverPending={pendingDeliverId === parcel._id}
              />
            ))}
          </div>
        )}
      </div>

      <DetailModal
        parcel={detailParcel}
        onClose={() => setDetailParcel(null)}
      />
      {toast && <Toast message={toast.message} type={toast.type} />}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

export default PendingDeliveries;
