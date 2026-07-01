import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FaEye, FaUndo } from "react-icons/fa";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const BlockRiders = () => {
  const axiosSecure = useAxiosSecure();

  const [selectedRider, setSelectedRider] = useState(null);
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState(null);

  const {
    data: riders = [],
    isPending,
    refetch,
  } = useQuery({
    queryKey: ["blocked-riders"],
    queryFn: async () => {
      const res = await axiosSecure.get("/riders?status=blocked");
      return res.data;
    },
  });

  // filter
  const filtered = riders.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.name?.toLowerCase().includes(q) ||
      r.email?.toLowerCase().includes(q) ||
      r.phone?.includes(q) ||
      r.district?.toLowerCase().includes(q)
    );
  });

  // UNBLOCK (restore to active)
  const handleUnblock = async (id) => {
    const result = await Swal.fire({
      title: "Unblock Rider?",
      text: "This rider will be restored to active status.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Unblock",
      confirmButtonColor: "#16a34a",
    });

    if (!result.isConfirmed) return;

    try {
      setLoadingId(id);

      await axiosSecure.patch(`/riders/${id}/status`, {
        status: "active",
      });

      await Swal.fire({
        icon: "success",
        title: "Rider Unblocked",
        timer: 1200,
        showConfirmButton: false,
      });

      setSelectedRider(null);
      refetch();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: err.message,
      });
    } finally {
      setLoadingId(null);
    }
  };

  if (isPending) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Blocked Riders</h2>

        <input
          className="input input-bordered w-96"
          placeholder="Search blocked riders..."
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto bg-base-100 shadow rounded-xl">
        <table className="table">
          <thead>
            <tr>
              <th>Rider</th>
              <th>Phone</th>
              <th>Location</th>
              <th>Status</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((r) => (
              <tr key={r._id}>
                {/* Rider */}
                <td>
                  <div className="font-bold">{r.name}</div>
                  <div className="text-xs opacity-60">{r.email}</div>
                </td>

                {/* Phone */}
                <td>{r.phone}</td>

                {/* Location */}
                <td>{r.district}</td>

                {/* Status */}
                <td>
                  <span className="badge badge-error">Blocked</span>
                </td>

                {/* Actions */}
                <td>
                  <div className="flex justify-center gap-2">
                    {/* VIEW */}
                    <div className="tooltip" data-tip="View Details">
                      <button
                        className="btn btn-sm btn-info"
                        onClick={() => setSelectedRider(r)}
                      >
                        <FaEye />
                      </button>
                    </div>

                    {/* UNBLOCK */}
                    <div className="tooltip" data-tip="Unblock Rider">
                      <button
                        className="btn btn-sm btn-success"
                        disabled={loadingId === r._id}
                        onClick={() => handleUnblock(r._id)}
                      >
                        {loadingId === r._id ? (
                          <span className="loading loading-spinner loading-xs" />
                        ) : (
                          <FaUndo />
                        )}
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {selectedRider && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-2xl">
            <h3 className="text-xl font-bold mb-4">Blocked Rider Details</h3>

            <div className="space-y-2">
              <p>
                <b>Name:</b> {selectedRider.name}
              </p>
              <p>
                <b>Email:</b> {selectedRider.email}
              </p>
              <p>
                <b>Phone:</b> {selectedRider.phone}
              </p>
              <p>
                <b>District:</b> {selectedRider.district}
              </p>
              <p>
                <b>Vehicle:</b> {selectedRider.vehicleType}
              </p>
              <p>
                <b>Reason:</b> {selectedRider.blockReason || "Not specified"}
              </p>
            </div>

            <div className="modal-action">
              <button
                className="btn btn-success"
                onClick={() => handleUnblock(selectedRider._id)}
              >
                Unblock
              </button>

              <button className="btn" onClick={() => setSelectedRider(null)}>
                Close
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
};

export default BlockRiders;
