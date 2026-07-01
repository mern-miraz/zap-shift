import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const AssignRider = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const [selectedParcel, setSelectedParcel] = useState(null);
  const [selectedRider, setSelectedRider] = useState(null);
  const [isAssigning, setIsAssigning] = useState(false);

  const {
    user: { email },
  } = useAuth();

  // =========================
  // PARCELS
  // =========================
  const { data: parcelRes = {}, isLoading } = useQuery({
    queryKey: ["assign-parcels"],
    queryFn: async () => {
      const res = await axiosSecure.get("/parcels", {
        params: {
          deliveryStatus: "not_collected",
          paymentStatus: "paid",
          email: email,
        },
      });
      return res.data;
    },
  });

  const parcels = parcelRes?.data || [];
  console.log("parcels", parcelRes);

  // =========================
  // RIDERS (by district)
  // =========================
  const { data: riderRes = {}, isLoading: riderLoading } = useQuery({
    queryKey: ["riders", selectedParcel?.receiver?.district],
    enabled: !!selectedParcel,
    queryFn: async () => {
      const res = await axiosSecure.get("/riders/available", {
        params: {
          district: selectedParcel.receiver.district,
        },
      });
      return res.data;
    },
  });

  const riders = riderRes?.data || [];

  // =========================
  // CONFIRM ASSIGN
  // =========================
  const handleConfirmAssign = async () => {
    if (!selectedParcel || !selectedRider) return;

    try {
      setIsAssigning(true);

      await axiosSecure.patch(`/parcels/${selectedParcel._id}/assign-rider`, {
        riderId: selectedRider._id,
        riderEmail: selectedRider.email,
        riderName: selectedRider.name,
      });

      toast.success("Rider assigned successfully!");

      await queryClient.invalidateQueries(["assign-parcels"]);

      setSelectedParcel(null);
      setSelectedRider(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Assign failed");
    } finally {
      setIsAssigning(false);
    }
  };

  if (isLoading)
    return <span className="loading loading-spinner loading-lg"></span>;

  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow">
      {/* ================= TABLE ================= */}
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Tracking</th>
            <th>Parcel</th>
            <th>Receiver District</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {parcels.map((p, i) => (
            <tr key={p._id}>
              <td>{i + 1}</td>
              <td>{p.trackingId}</td>
              <td>{p.parcelName}</td>
              <td>{p.receiver?.district}</td>
              <td>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setSelectedParcel(p);
                    setSelectedRider(null);
                  }}
                >
                  Assign Rider
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ================= PARCEL MODAL ================= */}
      {selectedParcel && !selectedRider && (
        <dialog className="modal modal-open">
          <div className="modal-box max-w-5xl">
            {/* Header */}
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="text-2xl font-bold">Assign Rider</h3>
                <p className="text-sm text-gray-500">
                  Select an available rider for this parcel.
                </p>
              </div>

              <button
                className="btn btn-sm btn-circle"
                onClick={() => setSelectedParcel(null)}
              >
                ✕
              </button>
            </div>

            {/* Parcel Summary */}
            <div className="bg-base-200 rounded-xl p-5 mt-5">
              <h4 className="font-bold text-lg mb-4">📦 Parcel Summary</h4>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p>
                    <b>Tracking:</b> {selectedParcel.trackingId}
                  </p>
                  <p>
                    <b>Parcel:</b> {selectedParcel.parcelName}
                  </p>
                  <p>
                    <b>Type:</b> {selectedParcel.parcelType}
                  </p>
                  <p>
                    <b>Weight:</b> {selectedParcel.weight} kg
                  </p>
                </div>

                <div>
                  <p>
                    <b>Receiver:</b> {selectedParcel.receiver.name}
                  </p>
                  <p>
                    <b>Phone:</b> {selectedParcel.receiver.contact}
                  </p>
                  <p>
                    <b>District:</b> {selectedParcel.receiver.district}
                  </p>
                  <p>
                    <b>Status:</b>{" "}
                    <span className="badge badge-warning">
                      {selectedParcel.deliveryStatus}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Riders */}
            <div className="mt-6">
              <h4 className="font-bold text-lg mb-3">🚴 Available Riders</h4>

              {riderLoading ? (
                <div className="flex justify-center py-10">
                  <span className="loading loading-spinner loading-lg"></span>
                </div>
              ) : riders.length === 0 ? (
                <div className="alert alert-warning">
                  No riders available in {selectedParcel.receiver.district}
                </div>
              ) : (
                <table className="table table-zebra">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Phone</th>
                      <th>District</th>
                      <th></th>
                    </tr>
                  </thead>

                  <tbody>
                    {riders.map((r) => (
                      <tr key={r._id}>
                        <td className="font-semibold">{r.name}</td>
                        <td>{r.phone}</td>
                        <td>{r.district}</td>

                        <td>
                          <button
                            onClick={() => setSelectedRider(r)}
                            className="btn btn-primary btn-sm"
                          >
                            Select
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </dialog>
      )}

      {/* ================= CONFIRMATION MODAL ================= */}
      {selectedRider && (
        <dialog className="modal modal-open">
          <div className="modal-box">
            <h3 className="text-xl font-bold">Confirm Assignment</h3>

            <div className="bg-base-200 p-4 rounded mt-3 space-y-2">
              <p>
                <b>Parcel:</b> {selectedParcel?.parcelName}
              </p>
              <p>
                <b>Tracking:</b> {selectedParcel?.trackingId}
              </p>

              <hr />

              <p>
                <b>Rider:</b> {selectedRider.name}
              </p>
              <p>
                <b>Phone:</b> {selectedRider.phone}
              </p>
              <p>
                <b>District:</b> {selectedRider.district}
              </p>
            </div>

            <div className="modal-action">
              <button
                className="btn"
                onClick={() => setSelectedRider(null)}
                disabled={isAssigning}
              >
                Cancel
              </button>

              <button
                className="btn btn-primary"
                onClick={handleConfirmAssign}
                disabled={isAssigning}
              >
                {isAssigning ? "Assigning..." : "Confirm Assign"}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
};

export default AssignRider;
