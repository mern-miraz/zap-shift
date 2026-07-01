import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

// Debounce hook
function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

const STATUS_COLORS = {
  paid: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  unpaid: "bg-red-100 text-red-700 border border-red-200",
  pending: "bg-amber-100 text-amber-700 border border-amber-200",
};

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
      d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
    />
  </svg>
);

const ChevronLeft = () => (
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
      d="M15 19l-7-7 7-7"
    />
  </svg>
);

const ChevronRight = () => (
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
      d="M9 5l7 7-7 7"
    />
  </svg>
);

const CheckCircle = () => (
  <svg
    className="w-5 h-5 text-emerald-500"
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

const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return {
    date: d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
  };
};

export default function CompletedDeliveries() {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["completed-deliveries", page, limit, debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams({ page, limit });
      if (debouncedSearch) params.set("search", debouncedSearch);
      const { data } = await axiosSecure.get(
        `/parcels/rider/completed-deliveries?${params}`,
      );
      return data;
    },
    keepPreviousData: true,
  });

  // ── Cashout mutation সরাসরি এখানে ──
  const { mutate: cashout } = useMutation({
    mutationFn: async (parcelId) => {
      const { data } = await axiosSecure.post(`/parcels/${parcelId}/cashout`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["completed-deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["my-deliveries"] });
      queryClient.invalidateQueries({ queryKey: ["my-earning"] });
      Swal.fire({
        icon: "success",
        title: "Cash Out Successful",
        text: "Your earning has been withdrawn.",
      });
    },
    onError: (err) => {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: err?.response?.data?.message || "Cashout failed.",
      });
    },
  });

  // ── Stale closure fix ──
  const cashoutRef = useRef(cashout);
  useEffect(() => {
    cashoutRef.current = cashout;
  }, [cashout]);

  const handleCashout = (parcel) => {
    Swal.fire({
      title: "Cash Out?",
      text: `Withdraw ৳ ${parcel?.riderEarning || 0} ?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Cash Out",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        cashoutRef.current(parcel._id); // ref থেকে call
      }
    });
  };

  const parcels = data?.data ?? [];
  const pagination = data?.pagination ?? {};

  const handleSearch = useCallback((e) => {
    setSearch(e.target.value);
    setPage(1);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
          <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 animate-spin" />
        </div>
        <p className="text-sm text-slate-500 font-medium tracking-wide">
          Loading deliveries…
        </p>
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
            Failed to load deliveries
          </h3>
          <p className="text-sm text-slate-500">{error?.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-1">
      {/* ── Page Header ─────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500 mb-1">
            Rider Dashboard
          </p>
          <h1 className="text-2xl font-bold text-slate-800 leading-tight">
            Completed Deliveries
          </h1>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 self-start sm:self-auto">
          <CheckCircle />
          <div>
            <p className="text-xs text-emerald-600 font-medium leading-none mb-0.5">
              Total Delivered
            </p>
            <p className="text-xl font-bold text-emerald-700 leading-none">
              {pagination.total ?? parcels.length}
            </p>
          </div>
        </div>
      </div>

      {/* ── Toolbar ──────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <SearchIcon />
          </span>
          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Search by tracking ID, parcel, receiver…"
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl shadow-sm placeholder:text-slate-400 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition"
          />
        </div>
        {pagination.total !== undefined && (
          <p className="text-sm text-slate-400 sm:ml-auto whitespace-nowrap">
            {pagination.total === 0
              ? "No results"
              : `${(page - 1) * limit + 1}–${Math.min(page * limit, pagination.total)} of ${pagination.total}`}
          </p>
        )}
      </div>

      {/* ── Table ────────────────────────────────────────── */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {[
                  "#",
                  "Tracking ID",
                  "Parcel",
                  "Receiver",
                  "Delivered",
                  "Fee",
                  "Earning",
                  "Payment",
                  "Status",
                  "Action",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {parcels.length === 0 ? (
                <tr>
                  <td colSpan={10}>
                    <EmptyState hasSearch={!!search} />
                  </td>
                </tr>
              ) : (
                parcels.map((parcel, idx) => {
                  const { date, time } = formatDate(parcel.deliveredAt);
                  const rowNum = (page - 1) * limit + idx + 1;
                  const payKey = (parcel.paymentStatus ?? "").toLowerCase();
                  const payClass =
                    STATUS_COLORS[payKey] ?? STATUS_COLORS.pending;

                  return (
                    <tr
                      key={parcel._id}
                      className="hover:bg-slate-50/70 transition-colors group"
                    >
                      <td className="px-4 py-3.5 text-slate-400 font-mono text-xs w-10">
                        {rowNum}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-lg px-2 py-1 whitespace-nowrap">
                          {parcel.trackingId}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 flex-shrink-0 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors">
                            <PackageIcon />
                          </div>
                          <div>
                            <p className="font-medium text-slate-800 leading-snug">
                              {parcel.parcelName}
                            </p>
                            {parcel.parcelType && (
                              <p className="text-xs text-slate-400">
                                {parcel.parcelType}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-700 leading-snug">
                          {parcel.receiver?.name ||
                            parcel.receiver?.serviceCenter ||
                            "—"}
                        </p>
                        {parcel.receiver?.address && (
                          <p className="text-xs text-slate-400 max-w-[180px] truncate">
                            {parcel.receiver.address}
                          </p>
                        )}
                        {parcel.receiver?.phone && (
                          <p className="text-xs text-slate-400">
                            {parcel.receiver.phone}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="text-slate-700 font-medium">{date}</p>
                        <p className="text-xs text-slate-400">{time}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-slate-700">
                          ৳{parcel.pricing?.totalCost ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-bold text-emerald-600">
                          ৳{parcel.riderEarning ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${payClass}`}
                        >
                          {parcel.paymentStatus || "N/A"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Delivered
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => handleCashout(parcel)}
                          disabled={parcel.cashoutStatus === "completed"}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            parcel.cashoutStatus === "completed"
                              ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                              : "bg-indigo-600 hover:bg-indigo-700 text-white"
                          }`}
                        >
                          {parcel.cashoutStatus === "completed"
                            ? "Cashed Out"
                            : "Cash Out"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ──────────────────────────────────── */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50/60">
            <p className="text-xs text-slate-500">
              Page {page} of {pagination.totalPages}
            </p>
            <div className="flex items-center gap-1">
              <PaginationBtn
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={!pagination.hasPrevPage}
                label="Previous"
              >
                <ChevronLeft />
              </PaginationBtn>
              {getPageNumbers(page, pagination.totalPages).map((p, i) =>
                p === "…" ? (
                  <span
                    key={`ellipsis-${i}`}
                    className="px-2 text-slate-400 text-sm select-none"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`min-w-[32px] h-8 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      p === page
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {p}
                  </button>
                ),
              )}
              <PaginationBtn
                onClick={() =>
                  setPage((p) => Math.min(p + 1, pagination.totalPages))
                }
                disabled={!pagination.hasNextPage}
                label="Next"
              >
                <ChevronRight />
              </PaginationBtn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PaginationBtn({ onClick, disabled, label, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition"
    >
      {children}
    </button>
  );
}

function EmptyState({ hasSearch }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4 text-slate-400">
        <svg
          className="w-8 h-8"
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
      <h3 className="text-base font-semibold text-slate-700 mb-1">
        {hasSearch ? "No matching deliveries" : "No completed deliveries yet"}
      </h3>
      <p className="text-sm text-slate-400 max-w-xs">
        {hasSearch
          ? "Try a different tracking ID, parcel name, or receiver details."
          : "Parcels you mark as delivered will appear here."}
      </p>
    </div>
  );
}

function getPageNumbers(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "…", total];
  if (current >= total - 3)
    return [1, "…", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "…", current - 1, current, current + 1, "…", total];
}
