import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FaBan, FaCheck, FaEye, FaPause } from "react-icons/fa";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const ActiveRiders = () => {
  const axiosSecure = useAxiosSecure();

  const [selectedRider, setSelectedRider] = useState(null);
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState(null);

  const {
    data: riders = [],
    isPending,
    refetch,
  } = useQuery({
    queryKey: ["active-riders"],
    queryFn: async () => {
      const res = await axiosSecure.get("/riders?status=active");
      return res.data;
    },
  });

  const filtered = riders.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.name?.toLowerCase().includes(q) ||
      r.email?.toLowerCase().includes(q) ||
      r.phone?.includes(q) ||
      r.district?.toLowerCase().includes(q)
    );
  });

  // TOGGLE ACTIVE / SUSPENDED
  const toggleStatus = async (rider) => {
    const isActive = rider.status === "active";

    const result = await Swal.fire({
      title: isActive ? "Deactivate?" : "Activate?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: isActive ? "Deactivate" : "Activate",
    });

    if (!result.isConfirmed) return;

    try {
      setLoadingId(rider._id);

      await axiosSecure.patch(`/riders/${rider._id}/status`, {
        status: isActive ? "suspended" : "active",
      });

      await Swal.fire({
        icon: "success",
        title: "Updated",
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

  // BLOCK
  const blockRider = async (id) => {
    await axiosSecure.patch(`/riders/${id}/status`, {
      status: "blocked",
    });

    refetch();
  };

  if (isPending)
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h2 className="text-3xl font-bold">Active Riders</h2>

        <input
          className="input input-bordered w-96"
          placeholder="Search..."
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
                <td>
                  <div className="font-bold">{r.name}</div>
                  <div className="text-xs opacity-60">{r.email}</div>
                </td>

                <td>{r.phone}</td>
                <td>{r.district}</td>

                <td>
                  <span
                    className={`badge ${
                      r.status === "active" ? "badge-success" : "badge-warning"
                    }`}
                  >
                    {r.status}
                  </span>
                </td>

                <td>
                  <div className="flex gap-2 justify-center">
                    {/* VIEW */}
                    <div className="tooltip" data-tip="View">
                      <button
                        className="btn btn-sm btn-info"
                        onClick={() => setSelectedRider(r)}
                      >
                        <FaEye />
                      </button>
                    </div>

                    {/* TOGGLE */}
                    <div className="tooltip" data-tip="Toggle Active/Suspend">
                      <button
                        className={`btn btn-sm ${
                          r.status === "active" ? "btn-warning" : "btn-success"
                        }`}
                        onClick={() => toggleStatus(r)}
                        disabled={loadingId === r._id}
                      >
                        {r.status === "active" ? <FaPause /> : <FaCheck />}
                      </button>
                    </div>

                    {/* BLOCK */}
                    <div className="tooltip" data-tip="Block">
                      <button
                        className="btn btn-sm btn-error"
                        onClick={() => blockRider(r._id)}
                      >
                        <FaBan />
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
          <div className="modal-box">
            <h3 className="text-xl font-bold mb-4">Rider Info</h3>
            <p>{selectedRider.name}</p>

            <div className="modal-action">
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

export default ActiveRiders;
