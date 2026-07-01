import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  FaBox,
  FaChevronLeft,
  FaChevronRight,
  FaEye,
  FaMoneyBillWave,
  FaPlus,
  FaSearch,
  FaSort,
  FaSortDown,
  FaSortUp,
  FaTrash,
} from "react-icons/fa";
import { Link, useNavigate } from "react-router";
import Swal from "sweetalert2";
import { useAuth } from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";

// ── constants ─────────────────────────────────────────────────────────────────
const PAGE_SIZE_OPTIONS = [5, 10, 20];

const STATUS_CONFIG = {
  delivered: {
    cls: "bg-success/15 text-success border-success/30",
    dot: "bg-success",
  },
  pending: {
    cls: "bg-warning/15 text-warning border-warning/30",
    dot: "bg-warning",
  },
  in_transit: { cls: "bg-info/15 text-info border-info/30", dot: "bg-info" },
  cancelled: { cls: "bg-error/15 text-error border-error/30", dot: "bg-error" },
};

const PAYMENT_CONFIG = {
  paid: { cls: "bg-success/15 text-success border-success/30" },
  unpaid: { cls: "bg-error/15 text-error border-error/30" },
};

const STATUS_FILTERS = [
  "all",
  "pending",
  "in_transit",
  "delivered",
  "cancelled",
];

// shared Swal theme — keeps dialogs on-brand with DaisyUI
const swalTheme = {
  background: "oklch(var(--b1))",
  color: "oklch(var(--bc))",
};

// ── helpers ───────────────────────────────────────────────────────────────────
const StatusBadge = ({ value, config }) => {
  const cfg = config[value] ?? {
    cls: "bg-base-300 text-base-content border-base-300",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${cfg.cls}`}
    >
      {cfg.dot && <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />}
      {value?.replace("_", " ")}
    </span>
  );
};

const SortIcon = ({ field, sortField, sortDir }) => {
  if (sortField !== field) return <FaSort className="opacity-30" />;
  return sortDir === "asc" ? (
    <FaSortUp className="text-primary" />
  ) : (
    <FaSortDown className="text-primary" />
  );
};

// ── skeleton ──────────────────────────────────────────────────────────────────
const SkeletonRow = () => (
  <tr className="border-b border-base-200">
    {Array.from({ length: 9 }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <div
          className="skeleton h-4 rounded-lg"
          style={{ width: `${[32, 80, 72, 72, 64, 56, 48, 56, 80][i]}px` }}
        />
      </td>
    ))}
  </tr>
);

// ── empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({ filtered }) => (
  <tr>
    <td colSpan={10}>
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-base-content/50">
        <div className="h-16 w-16 rounded-2xl bg-base-200 flex items-center justify-center">
          <FaBox className="text-2xl" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-base-content/70">
            {filtered ? "No parcels match your filters" : "No parcels yet"}
          </p>
          <p className="text-sm mt-1">
            {filtered
              ? "Try adjusting your search or filter."
              : "Send your first parcel to get started."}
          </p>
        </div>
        {!filtered && (
          <Link
            to="/dashboard/send-parcel"
            className="btn btn-primary btn-sm gap-2"
          >
            <FaPlus className="text-xs" /> Send a Parcel
          </Link>
        )}
      </div>
    </td>
  </tr>
);

// ── main component ────────────────────────────────────────────────────────────
const MyParcel = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // ── state ──
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortField, setSortField] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState(new Set());

  const { data: parcels = [], isLoading } = useQuery({
    queryKey: ["my-parcels", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(`/parcels?email=${user?.email}`);
      return res?.data?.data ?? [];
    },
  });

  // ── delete mutation ───────────────────────────────────────────────────────
  const {
    mutate: deleteParcel,
    isPending: isDeleting,
    variables: deletingId,
  } = useMutation({
    mutationFn: (parcelId) => axiosSecure.delete(`/parcels/${parcelId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-parcels", user?.email] });
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "The parcel has been removed.",
        timer: 1800,
        showConfirmButton: false,
        ...swalTheme,
      });
    },
    onError: () => {
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text: "Something went wrong. Please try again.",
        confirmButtonColor: "oklch(var(--p))",
        ...swalTheme,
      });
    },
  });

  const handleDelete = async (parcel) => {
    const result = await Swal.fire({
      title: "Delete this parcel?",
      html: `
        <p style="margin:0 0 4px;font-size:12px;opacity:.5">Tracking ID</p>
        <code style="font-size:13px;font-weight:600">${parcel.trackingId}</code>
        <p style="margin:12px 0 0;font-size:12px;opacity:.4">This cannot be undone.</p>
      `,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      confirmButtonColor: "oklch(var(--er))",
      cancelButtonColor: "oklch(var(--b3))",
      reverseButtons: true, // Cancel left, Confirm right
      focusCancel: true, // safer default focus
      ...swalTheme,
    });

    if (result.isConfirmed) {
      deleteParcel(parcel._id);
    }
  };

  // ── derived data ──────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let list = [...parcels];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.trackingId?.toLowerCase().includes(q) ||
          p.receiver?.district?.toLowerCase().includes(q) ||
          p.sender?.district?.toLowerCase().includes(q),
      );
    }

    if (statusFilter !== "all") {
      list = list.filter((p) => p.deliveryStatus === statusFilter);
    }

    list.sort((a, b) => {
      let av = a[sortField],
        bv = b[sortField];
      if (sortField === "pricing.totalCost") {
        av = a.pricing?.totalCost ?? 0;
        bv = b.pricing?.totalCost ?? 0;
      }
      if (sortField === "createdAt") {
        av = new Date(av);
        bv = new Date(bv);
      }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return list;
  }, [parcels, search, statusFilter, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === paginated.length) setSelected(new Set());
    else setSelected(new Set(paginated.map((p) => p._id)));
  };

  const SortableTh = ({ field, children }) => (
    <th
      onClick={() => toggleSort(field)}
      className="cursor-pointer select-none whitespace-nowrap px-4 py-3"
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/60 hover:text-base-content transition-colors">
        {children}
        <SortIcon field={field} sortField={sortField} sortDir={sortDir} />
      </span>
    </th>
  );

  const stats = useMemo(
    () => ({
      total: parcels.length,
      pending: parcels.filter((p) => p.deliveryStatus === "pending").length,
      delivered: parcels.filter((p) => p.deliveryStatus === "delivered").length,
      unpaid: parcels.filter((p) => p.paymentStatus !== "paid").length,
    }),
    [parcels],
  );

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">
      {/* page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">My Parcels</h1>
          <p className="text-sm text-base-content/50 mt-0.5">
            {isLoading ? "Loading…" : `${parcels.length} total parcels`}
          </p>
        </div>
        <Link to="/send-parcel" className="btn btn-primary btn-sm gap-2">
          <FaPlus className="text-xs" /> New Parcel
        </Link>
      </div>

      {/* stats strip */}
      {!isLoading && parcels.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total", value: stats.total, cls: "text-base-content" },
            { label: "Pending", value: stats.pending, cls: "text-warning" },
            { label: "Delivered", value: stats.delivered, cls: "text-success" },
            { label: "Unpaid", value: stats.unpaid, cls: "text-error" },
          ].map(({ label, value, cls }) => (
            <div
              key={label}
              className="rounded-xl border border-base-300/60 bg-base-200/50 px-4 py-3"
            >
              <p className={`text-2xl font-bold ${cls}`}>{value}</p>
              <p className="text-xs text-base-content/50 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-base-content/40" />
          <input
            type="text"
            placeholder="Search by tracking ID or district…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input input-bordered input-sm w-full pl-8 rounded-xl"
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-base-200 p-1 text-xs font-medium overflow-x-auto">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => {
                setStatusFilter(s);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg capitalize whitespace-nowrap transition-all
                ${statusFilter === s ? "bg-base-100 shadow text-base-content" : "text-base-content/50 hover:text-base-content"}`}
            >
              {s.replace("_", " ")}
            </button>
          ))}
        </div>

        {selected.size > 0 && (
          <button className="btn btn-error btn-sm gap-2 ml-auto">
            <FaTrash className="text-xs" /> Delete {selected.size}
          </button>
        )}
      </div>

      {/* table card */}
      <div className="rounded-2xl border border-base-300/60 bg-base-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-base-200/60 border-b border-base-300/60">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm"
                    checked={
                      paginated.length > 0 && selected.size === paginated.length
                    }
                    onChange={toggleAll}
                  />
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-base-content/60 text-left">
                  #
                </th>
                <SortableTh field="trackingId">Tracking</SortableTh>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-base-content/60 text-left">
                  Receiver
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-base-content/60 text-left">
                  Route
                </th>
                <SortableTh field="deliveryStatus">Status</SortableTh>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-base-content/60 text-left">
                  Payment
                </th>
                <SortableTh field="pricing.totalCost">Price</SortableTh>
                <SortableTh field="createdAt">Date</SortableTh>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-base-content/60 text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-base-200">
              {isLoading &&
                Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonRow key={i} />
                ))}

              {!isLoading && paginated.length === 0 && (
                <EmptyState
                  filtered={search.trim() !== "" || statusFilter !== "all"}
                />
              )}

              {!isLoading &&
                paginated.map((parcel, index) => {
                  const rowDeleting = isDeleting && deletingId === parcel._id;
                  return (
                    <tr
                      key={parcel._id}
                      className={`transition-colors hover:bg-base-200/30
                      ${selected.has(parcel._id) ? "bg-primary/5" : ""}
                      ${rowDeleting ? "opacity-50 pointer-events-none" : ""}`}
                    >
                      {/* checkbox */}
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          className="checkbox checkbox-sm"
                          checked={selected.has(parcel._id)}
                          onChange={() => toggleSelect(parcel._id)}
                        />
                      </td>

                      {/* row number */}
                      <td className="px-4 py-3 text-base-content/40 font-mono text-xs">
                        {(page - 1) * pageSize + index + 1}
                      </td>

                      {/* tracking */}
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs bg-base-200 px-2 py-1 rounded-lg tracking-tight">
                          {parcel.trackingId}
                        </span>
                      </td>

                      {/* receiver */}
                      <td className="px-4 py-3">
                        <p className="font-semibold text-sm leading-tight">
                          {parcel.receiver?.district}
                        </p>
                        <p className="text-xs text-base-content/50 mt-0.5">
                          {parcel.receiver?.contact}
                        </p>
                      </td>

                      {/* route */}
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-0.5 text-xs">
                          <span className="text-base-content/50">
                            <span className="font-medium text-base-content/70">
                              From
                            </span>{" "}
                            {parcel.sender?.district}
                          </span>
                          <span className="text-base-content/50">
                            <span className="font-medium text-base-content/70">
                              To
                            </span>{" "}
                            {parcel.receiver?.district}
                          </span>
                        </div>
                      </td>

                      {/* delivery status */}
                      <td className="px-4 py-3">
                        <StatusBadge
                          value={parcel.deliveryStatus}
                          config={STATUS_CONFIG}
                        />
                      </td>

                      {/* payment */}
                      <td className="px-4 py-3">
                        <StatusBadge
                          value={parcel.paymentStatus}
                          config={PAYMENT_CONFIG}
                        />
                      </td>

                      {/* price */}
                      <td className="px-4 py-3 font-semibold tabular-nums">
                        ৳{parcel.pricing?.totalCost?.toLocaleString("en-BD")}
                      </td>

                      {/* date */}
                      <td className="px-4 py-3 text-xs text-base-content/50 whitespace-nowrap">
                        {new Date(parcel.createdAt).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </td>

                      {/* actions */}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            className="btn btn-ghost btn-xs rounded-lg text-info hover:bg-info/10"
                            title="View details"
                          >
                            <FaEye className="text-xs" />
                          </button>
                          <button
                            onClick={() =>
                              navigate(`/dashboard/payment/${parcel._id}`)
                            }
                            className="btn btn-ghost btn-xs rounded-lg text-success hover:bg-success/10 font-semibold"
                            title="Pay for parcel"
                            disabled={
                              parcel.deliveryStatus === "delivered" ||
                              parcel.paymentStatus === "paid"
                            }
                          >
                            <FaMoneyBillWave className="text-xs" />
                            <span className="text-xs">Pay</span>
                          </button>
                          <button
                            onClick={() => handleDelete(parcel)}
                            className="btn btn-ghost btn-xs rounded-lg text-error hover:bg-error/10"
                            title="Delete parcel"
                            disabled={
                              parcel.deliveryStatus === "in_transit" ||
                              rowDeleting
                            }
                          >
                            {rowDeleting ? (
                              <span className="loading loading-spinner loading-xs" />
                            ) : (
                              <FaTrash className="text-xs" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* pagination */}
        {!isLoading && filtered.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-base-300/60 bg-base-200/30">
            <div className="flex items-center gap-2 text-xs text-base-content/50">
              <span>Rows per page</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="select select-xs select-bordered rounded-lg"
              >
                {PAGE_SIZE_OPTIONS.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <span className="ml-2">
                {(page - 1) * pageSize + 1}–
                {Math.min(page * pageSize, filtered.length)} of{" "}
                {filtered.length}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                className="btn btn-ghost btn-xs rounded-lg"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <FaChevronLeft className="text-xs" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
                )
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push("…");
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === "…" ? (
                    <span
                      key={`ellipsis-${i}`}
                      className="px-2 text-xs text-base-content/40"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`btn btn-xs rounded-lg min-w-[2rem] ${page === p ? "btn-primary" : "btn-ghost"}`}
                    >
                      {p}
                    </button>
                  ),
                )}

              <button
                className="btn btn-ghost btn-xs rounded-lg"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <FaChevronRight className="text-xs" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyParcel;
