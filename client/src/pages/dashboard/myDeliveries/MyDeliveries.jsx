import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

/* ── Icons ─────────────────────────────────────────────────── */
const TruckIcon = () => (
  <svg
    className="w-5 h-5"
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
const PackageIcon = () => (
  <svg
    className="w-5 h-5"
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
const ClockIcon = () => (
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
      d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
    />
  </svg>
);
const CheckIcon = () => (
  <svg
    className="w-8 h-8"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
    />
  </svg>
);

/* ── Helpers ────────────────────────────────────────────────── */
const formatPickedUp = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const diffH = Math.floor((Date.now() - d) / 36e5);
  const diffD = Math.floor(diffH / 24);
  if (diffH < 1) return "Just picked up";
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
          <div className="h-4 w-36 bg-slate-100 rounded" />
          <div className="h-3 w-24 bg-slate-100 rounded" />
        </div>
      </div>
      <div className="h-6 w-20 bg-slate-100 rounded-full" />
    </div>
    <div className="space-y-2">
      <div className="h-3 w-48 bg-slate-100 rounded" />
      <div className="h-3 w-32 bg-slate-100 rounded" />
    </div>
    <div className="mt-4 h-9 bg-slate-100 rounded-xl" />
  </div>
);

/* ── Confirm Modal ──────────────────────────────────────────── */
const ConfirmModal = ({ parcel, onConfirm, onCancel, isPending }) => {
  if (!parcel) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onCancel}
      />
      {/* Dialog */}
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
            <CheckIcon />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Confirm Delivery
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Mark{" "}
              <span className="font-semibold text-slate-700">
                {parcel.parcelName}
              </span>{" "}
              as delivered to{" "}
              <span className="font-semibold text-slate-700">
                {parcel.receiver?.name ||
                  parcel.receiver?.serviceCenter ||
                  "receiver"}
              </span>
              ?
            </p>
          </div>
          {/* Tracking pill */}
          <span className="font-mono text-xs bg-slate-100 text-slate-500 border border-slate-200 rounded-lg px-3 py-1">
            {parcel.trackingId}
          </span>
        </div>

        <div className="flex gap-3 pt-1">
          <button
            onClick={onCancel}
            disabled={isPending}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold border border-slate-200
                       text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold
                       bg-blue-600 hover:bg-blue-700 text-white shadow-sm
                       disabled:opacity-60 transition-all active:scale-[0.98]
                       focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
          >
            {isPending ? (
              <span className="flex items-center justify-center gap-2">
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
                    d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Updating…
              </span>
            ) : (
              "Yes, Delivered"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Toast ──────────────────────────────────────────────────── */
const Toast = ({ message, type = "success" }) => {
  const colors =
    type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white";
  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${colors} animate-[slideUp_0.25s_ease]`}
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
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      )}
      {message}
    </div>
  );
};

/* ── Hook: mark as delivered ────────────────────────────────── */
const useMarkDelivered = (onSuccess, onError) => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (parcelId) => axiosSecure.patch(`/parcels/${parcelId}/deliver`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["completed-deliveries"] });
      onSuccess?.();
    },
    onError: (err) => {
      onError?.(err?.response?.data?.message || "Failed to update. Try again.");
    },
  });
};

/* ── Page Header ────────────────────────────────────────────── */
const PageHeader = ({ count }) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest text-blue-500 mb-1">
        Rider Dashboard
      </p>
      <h1 className="text-2xl font-bold text-slate-800 leading-tight">
        My Deliveries
      </h1>
    </div>
    {count !== null && (
      <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5 self-start sm:self-auto">
        <span className="text-blue-500">
          <TruckIcon />
        </span>
        <div>
          <p className="text-xs text-blue-600 font-medium leading-none mb-0.5">
            In Transit
          </p>
          <p className="text-xl font-bold text-blue-700 leading-none">
            {count}
          </p>
        </div>
      </div>
    )}
  </div>
);

/* ── Delivery Card ──────────────────────────────────────────── */
const DeliveryCard = ({ parcel, onMarkDelivered }) => {
  const pickedUpLabel = formatPickedUp(parcel.pickedUpAt);
  const receiver = parcel.receiver ?? {};

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200 flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between p-5 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 flex-shrink-0">
            <PackageIcon />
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
        <span className="ml-2 flex-shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          In Transit
        </span>
      </div>

      <div className="mx-5 border-t border-slate-100" />

      {/* Body */}
      <div className="p-5 pt-4 space-y-3 flex-1">
        {/* Tracking ID */}
        <span className="font-mono text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-lg px-2 py-1 inline-block">
          {parcel.trackingId}
        </span>

        {/* Receiver name */}
        {receiver.name && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <svg
              className="w-4 h-4 text-slate-400 flex-shrink-0"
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
            <span className="font-medium">{receiver.name}</span>
          </div>
        )}

        {/* Phone */}
        {receiver.phone && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="text-slate-400 flex-shrink-0">
              <PhoneIcon />
            </span>
            <a
              href={`tel:${receiver.phone}`}
              className="hover:text-blue-600 transition-colors"
            >
              {receiver.phone}
            </a>
          </div>
        )}

        {/* Address */}
        {(receiver.address || receiver.serviceCenter) && (
          <div className="flex items-start gap-2 text-sm text-slate-500">
            <span className="text-slate-400 flex-shrink-0 mt-0.5">
              <MapPinIcon />
            </span>
            <div>
              {receiver.serviceCenter && (
                <p className="font-medium text-slate-700">
                  {receiver.serviceCenter}
                </p>
              )}
              {receiver.address && (
                <p className="text-xs text-slate-400 leading-relaxed">
                  {receiver.address}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Picked up */}
        {pickedUpLabel && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="flex-shrink-0">
              <ClockIcon />
            </span>
            <span>Picked up {pickedUpLabel}</span>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="px-5 pb-5">
        <button
          onClick={() => onMarkDelivered(parcel)}
          className="w-full py-2.5 rounded-xl text-sm font-semibold
                     bg-blue-600 hover:bg-blue-700 active:scale-[0.98]
                     text-white shadow-sm transition-all duration-150
                     focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
        >
          Mark as Delivered
        </button>
      </div>
    </div>
  );
};

/* ── Main ───────────────────────────────────────────────────── */
const MyDeliveries = () => {
  const axiosSecure = useAxiosSecure();
  const [confirmParcel, setConfirmParcel] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const { mutate: markDelivered, isPending } = useMarkDelivered(
    () => {
      setConfirmParcel(null);
      showToast("Delivery confirmed successfully!");
    },
    (msg) => {
      setConfirmParcel(null);
      showToast(msg, "error");
    },
  );

  const {
    data: deliveries = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["my-deliveries"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/parcels/rider/my-deliveries");
      return data.data;
    },
  });
  console.log("Deliveries", deliveries);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader count={null} />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      </div>
    );
  }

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
            Couldn't load deliveries
          </h3>
          <p className="text-sm text-slate-500">{error?.message}</p>
        </div>
      </div>
    );
  }

  if (deliveries.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader count={0} />
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mb-4 text-blue-400">
            <TruckIcon />
          </div>
          <h3 className="text-base font-semibold text-slate-700 mb-1">
            No active deliveries
          </h3>
          <p className="text-sm text-slate-400 max-w-xs">
            Parcels assigned to you and picked up will appear here while they're
            in transit.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <PageHeader count={deliveries.length} />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {deliveries.map((parcel) => (
            <DeliveryCard
              key={parcel._id}
              parcel={parcel}
              onMarkDelivered={setConfirmParcel}
            />
          ))}
        </div>
      </div>

      {/* Confirm modal */}
      <ConfirmModal
        parcel={confirmParcel}
        onCancel={() => setConfirmParcel(null)}
        onConfirm={() => markDelivered(confirmParcel._id)}
        isPending={isPending}
      />

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} />}

      {/* Slide-up keyframe */}
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

export default MyDeliveries;
