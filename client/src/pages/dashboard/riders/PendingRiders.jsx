import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  FaBicycle,
  FaCar,
  FaCheck,
  FaEye,
  FaMotorcycle,
  FaSearch,
  FaTimes,
} from "react-icons/fa";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

// ── Vehicle icon helper ───────────────────────────────────────
function VehicleIcon({ type }) {
  const t = type?.toLowerCase() || "";
  if (t.includes("bicycle") || t.includes("bike"))
    return <FaBicycle className="inline mr-1" />;
  if (t.includes("motor")) return <FaMotorcycle className="inline mr-1" />;
  if (t.includes("car")) return <FaCar className="inline mr-1" />;
  return null;
}

// ── Avatar initials ───────────────────────────────────────────
function Avatar({ name }) {
  const initials =
    name
      ?.split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";
  return (
    <div className="w-9 h-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
      {initials}
    </div>
  );
}

// ── Detail row inside modal ───────────────────────────────────
function DetailRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between items-start py-2.5 border-b border-slate-100 last:border-0">
      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide w-32 flex-shrink-0">
        {label}
      </span>
      <span className="text-sm text-slate-700 text-right">{value}</span>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────
const PendingRiders = () => {
  const axiosSecure = useAxiosSecure();
  const [selectedRider, setSelectedRider] = useState(null);
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState(null);

  const {
    data: riders = [],
    isPending,
    refetch,
  } = useQuery({
    queryKey: ["pending-riders"],
    queryFn: async () => {
      const res = await axiosSecure.get("/riders?status=pending");
      return res.data;
    },
  });

  // ── Filter: name · email · phone · district · vehicle ──
  const filtered = riders.filter((r) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      r.name?.toLowerCase().includes(q) ||
      r.email?.toLowerCase().includes(q) ||
      r.phone?.includes(q) ||
      r.district?.toLowerCase().includes(q) ||
      r.vehicleType?.toLowerCase().includes(q) ||
      r.region?.toLowerCase().includes(q)
    );
  });

  const updateStatus = async (id, status, email) => {
    // Confirm before rejecting
    if (status === "rejected") {
      const result = await Swal.fire({
        icon: "warning",
        title: "Reject this rider?",
        text: "This action cannot be undone.",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        confirmButtonText: "Yes, reject",
      });
      if (!result.isConfirmed) return;
    }

    try {
      setLoadingId(id);
      await axiosSecure.patch(`/riders/${id}/status`, { status, email });
      await Swal.fire({
        icon: "success",
        title: status === "active" ? "Rider approved!" : "Rider rejected",
        timer: 1200,
        showConfirmButton: false,
      });
      setSelectedRider(null);
      refetch();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed", text: err.message });
    } finally {
      setLoadingId(null);
    }
  };

  // ── Loading ───────────────────────────────────────────────
  if (isPending) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <span className="loading loading-spinner loading-lg text-orange-500" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Pending Riders</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            {riders.length} application{riders.length !== 1 ? "s" : ""} awaiting
            review
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-80">
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
          <input
            type="text"
            className="input input-bordered w-full pl-9 pr-4 text-sm"
            placeholder="Search name, email, phone, district…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              onClick={() => setSearch("")}
            >
              <FaTimes className="text-xs" />
            </button>
          )}
        </div>
      </div>

      {/* ── Search result count ── */}
      {search && (
        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-700">
            {filtered.length}
          </span>{" "}
          of {riders.length} riders
        </p>
      )}

      {/* ── Empty state ── */}
      {filtered.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-3">
            <FaSearch className="text-slate-300 text-xl" />
          </div>
          <p className="text-sm font-semibold text-slate-600 mb-1">
            {search
              ? "No riders matched your search"
              : "No pending applications"}
          </p>
          <p className="text-xs text-slate-400">
            {search
              ? `Try a different keyword`
              : "New rider applications will appear here"}
          </p>
        </div>
      )}

      {/* ── Table ── */}
      {filtered.length > 0 && (
        <div className="overflow-x-auto bg-white shadow-sm rounded-2xl border border-slate-100">
          <table className="table">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
              <tr>
                <th>Rider</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Vehicle</th>
                <th>Applied</th>
                <th>Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50 transition-colors">
                  {/* Rider */}
                  <td>
                    <div className="flex items-center gap-3">
                      <Avatar name={r.name} />
                      <div>
                        <p className="font-semibold text-slate-800 text-sm">
                          {r.name}
                        </p>
                        <p className="text-xs text-slate-400">{r.email}</p>
                      </div>
                    </div>
                  </td>

                  {/* Phone */}
                  <td className="text-sm text-slate-600">{r.phone || "—"}</td>

                  {/* Location */}
                  <td>
                    <p className="text-sm text-slate-700">
                      {r.district || "—"}
                    </p>
                    {r.region && (
                      <p className="text-xs text-slate-400">{r.region}</p>
                    )}
                  </td>

                  {/* Vehicle */}
                  <td className="text-sm text-slate-600">
                    <VehicleIcon type={r.vehicleType} />
                    {r.vehicleType || "—"}
                  </td>

                  {/* Applied date */}
                  <td className="text-xs text-slate-400">
                    {r.createdAt
                      ? new Date(r.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "—"}
                  </td>

                  {/* Status */}
                  <td>
                    <span className="badge badge-warning badge-sm">
                      Pending
                    </span>
                  </td>

                  {/* Actions */}
                  <td>
                    <div className="flex gap-2 justify-center">
                      <div className="tooltip" data-tip="View details">
                        <button
                          className="btn btn-sm btn-ghost border border-slate-200 hover:border-blue-300 hover:text-blue-600"
                          onClick={() => setSelectedRider(r)}
                        >
                          <FaEye />
                        </button>
                      </div>
                      <div className="tooltip" data-tip="Approve">
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => updateStatus(r._id, "active", r.email)}
                          disabled={loadingId === r._id}
                        >
                          {loadingId === r._id ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : (
                            <FaCheck />
                          )}
                        </button>
                      </div>
                      <div className="tooltip" data-tip="Reject">
                        <button
                          className="btn btn-sm btn-error btn-outline"
                          onClick={() =>
                            updateStatus(r._id, "rejected", r.email)
                          }
                          disabled={loadingId === r._id}
                        >
                          <FaTimes />
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Detail Modal ── */}
      {selectedRider && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-md p-0 overflow-hidden">
            {/* Modal header */}
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 pt-6 pb-8 text-white">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-xl font-bold">
                  {selectedRider.name?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold">{selectedRider.name}</h3>
                  <p className="text-orange-100 text-sm">
                    {selectedRider.email}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-white/20 text-xs font-semibold">
                    Pending Review
                  </span>
                </div>
              </div>
            </div>

            {/* Modal body */}
            <div className="px-6 py-4">
              <DetailRow label="Phone" value={selectedRider.phone} />
              <DetailRow label="District" value={selectedRider.district} />
              <DetailRow label="Region" value={selectedRider.region} />
              <DetailRow label="Vehicle" value={selectedRider.vehicleType} />
              <DetailRow
                label="NID / License"
                value={selectedRider.nid || selectedRider.licenseNumber}
              />
              <DetailRow label="Experience" value={selectedRider.experience} />
              <DetailRow
                label="Applied"
                value={
                  selectedRider.createdAt
                    ? new Date(selectedRider.createdAt).toLocaleDateString(
                        "en-GB",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      )
                    : null
                }
              />
            </div>

            {/* Modal actions */}
            <div className="px-6 pb-6 flex gap-3">
              <button
                className="btn btn-success flex-1"
                onClick={() =>
                  updateStatus(selectedRider._id, "active", selectedRider.email)
                }
                disabled={loadingId === selectedRider._id}
              >
                {loadingId === selectedRider._id ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  <>
                    <FaCheck className="mr-1" /> Approve
                  </>
                )}
              </button>
              <button
                className="btn btn-error btn-outline flex-1"
                onClick={() =>
                  updateStatus(
                    selectedRider._id,
                    "rejected",
                    selectedRider.email,
                  )
                }
                disabled={loadingId === selectedRider._id}
              >
                <FaTimes className="mr-1" /> Reject
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => setSelectedRider(null)}
              >
                Close
              </button>
            </div>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button onClick={() => setSelectedRider(null)}>close</button>
          </form>
        </dialog>
      )}
    </div>
  );
};

export default PendingRiders;
