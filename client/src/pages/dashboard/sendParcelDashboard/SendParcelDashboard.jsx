import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useLoaderData, useNavigate } from "react-router";
import Select from "react-select";
import Swal from "sweetalert2";
import { useAuth } from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

// ─── Tracking ID ──────────────────────────────────────────────
const generateTrackingId = () => {
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  const time = Date.now().toString(36).toUpperCase();
  return `TRK-${time}-${random}`;
};

// ─── Cost calculator ──────────────────────────────────────────
const calculateCost = (sender, receiver, weight, type) => {
  if (!sender || !receiver) return 0;
  const isSameCity = sender.district === receiver.district;
  if (type === "document") return isSameCity ? 60 : 80;
  let cost = isSameCity ? 110 : 150;
  if (weight > 3) {
    cost += (weight - 3) * 40;
    if (!isSameCity) cost += 40;
  }
  return Math.round(cost);
};

// ─── react-select styles ──────────────────────────────────────
const selectStyles = {
  control: (base, state) => ({
    ...base,
    borderColor: state.isFocused ? "#10b981" : "#e2e8f0",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(16,185,129,0.15)" : "none",
    borderRadius: 8,
    padding: "0px 2px",
    minHeight: 38,
    fontSize: 13,
    "&:hover": { borderColor: "#10b981" },
  }),
  option: (base, state) => ({
    ...base,
    fontSize: 13,
    backgroundColor: state.isSelected
      ? "#10b981"
      : state.isFocused
        ? "#f0fdf4"
        : "white",
    color: state.isSelected ? "white" : "#1e293b",
  }),
  placeholder: (base) => ({ ...base, color: "#94a3b8", fontSize: 13 }),
};

// ─── Sub-components ───────────────────────────────────────────
function FieldLabel({ children, required }) {
  return (
    <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">
      {children}
      {required && <span className="text-emerald-500 ml-0.5">*</span>}
    </label>
  );
}

function Input({ label, required, error, ...props }) {
  return (
    <div>
      <FieldLabel required={required}>{label}</FieldLabel>
      <input
        {...props}
        className={`w-full px-3 py-2 text-sm rounded-lg border bg-white text-slate-800
          placeholder:text-slate-300 outline-none transition
          focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400
          disabled:bg-slate-50 disabled:text-slate-400
          ${error ? "border-red-300" : "border-slate-200"}`}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function Textarea({ label, required, ...props }) {
  return (
    <div>
      <FieldLabel required={required}>{label}</FieldLabel>
      <textarea
        {...props}
        rows={2}
        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-800
          placeholder:text-slate-300 outline-none transition resize-none
          focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400"
      />
    </div>
  );
}

function SelectBox({ label, control, name, options, required, rules }) {
  return (
    <div>
      <FieldLabel required={required}>{label}</FieldLabel>
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field }) => (
          <Select
            {...field}
            options={options}
            styles={selectStyles}
            placeholder={`Select…`}
            onChange={(val) => field.onChange(val)}
            noOptionsMessage={() => "No options"}
          />
        )}
      />
    </div>
  );
}

// function SectionBlock({ title, children }) {
//   return (
//     <div>
//       <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
//         <span className="flex-1 h-px bg-slate-100" />
//         {title}
//         <span className="flex-1 h-px bg-slate-100" />
//       </p>
//       <div className="space-y-3">{children}</div>
//     </div>
//   );
// }

// ─── Main dashboard version ───────────────────────────────────
export default function SendParcelDashboard() {
  const districts = useLoaderData();
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const [cost, setCost] = useState(0);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    control,
    watch: watchAll,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onChange" });

  const watch = useWatch({ control });
  const watchParcelType = useWatch({ control, name: "parcelType" });
  const watchSenderRegion = useWatch({ control, name: "senderRegion" });
  const watchSenderDistrict = useWatch({ control, name: "senderDistrict" });
  const watchReceiverRegion = useWatch({ control, name: "receiverRegion" });
  const watchReceiverDistrict = useWatch({ control, name: "receiverDistrict" });

  const getDistrictData = (name) => districts.find((d) => d.district === name);
  const regionOptions = [...new Set(districts.map((d) => d.region))].map(
    (r) => ({ label: r, value: r }),
  );
  const getDistrictOptions = (region) =>
    region
      ? districts
          .filter((d) => d.region === region.value)
          .map((d) => ({ label: d.district, value: d.district }))
      : [];
  const getServiceCenters = (district) =>
    district
      ? districts
          .find((d) => d.district === district.value)
          ?.covered_area?.map((a) => ({ label: a, value: a })) || []
      : [];

  useEffect(() => {
    const sender = getDistrictData(watch?.senderDistrict?.value);
    const receiver = getDistrictData(watch?.receiverDistrict?.value);
    const weight = Number(watch?.weight || 0);
    const type = watch?.parcelType;
    if (sender && receiver && type)
      setCost(calculateCost(sender, receiver, weight, type));
    else setCost(0);
  }, [watch]);

  const onSubmit = async (data) => {
    const sender = getDistrictData(data.senderDistrict?.value);
    const receiver = getDistrictData(data.receiverDistrict?.value);
    const weight = Number(data.weight || 0);
    const type = data.parcelType;
    const baseCost = calculateCost(sender, receiver, weight, type);
    const trackingId = generateTrackingId();

    const parcelData = {
      trackingId,
      userId: user?.uid,
      userEmail: user?.email,
      userName: user?.displayName || "",
      parcelName: data.parcelName,
      parcelType: type,
      weight,
      sender: {
        region: data.senderRegion?.value,
        district: data.senderDistrict?.value,
        serviceCenter: data.senderServiceCenter?.value,
        address: data.senderAddress,
        contact: data.senderContact,
      },
      receiver: {
        region: data.receiverRegion?.value,
        district: data.receiverDistrict?.value,
        serviceCenter: data.receiverServiceCenter?.value,
        address: data.receiverAddress,
        contact: data.receiverContact,
      },
      pricing: { baseCost, distanceCost: 0, totalCost: baseCost },
      deliveryStatus: "not_collected",
      paymentStatus: "unpaid",
      priority: "normal",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const result = await Swal.fire({
      title: "Confirm Booking",
      html: `
        <div style="text-align:left;font-size:13px;line-height:1.9">
          <p>📦 <b>${data.parcelName}</b> · ${type}</p>
          <p>📍 <b>${sender?.district}</b> → <b>${receiver?.district}</b></p>
          <p>💰 Total: <b style="color:#10b981">৳${baseCost}</b></p>
          <p style="font-size:11px;color:#94a3b8;margin-top:6px">Tracking: ${trackingId}</p>
        </div>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Confirm & Book",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#10b981",
      cancelButtonColor: "#94a3b8",
      customClass: { popup: "rounded-2xl" },
    });

    if (!result.isConfirmed) return;

    Swal.fire({
      title: "Booking…",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      await axiosSecure.post("/parcels", parcelData);
      await Swal.fire({
        icon: "success",
        title: "Booked!",
        html: `<p style="font-size:13px">
      Tracking: <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px">${trackingId}</code>
      <br>
      Cost: <b>৳${baseCost}</b>
    </p>`,
        confirmButtonColor: "#10b981",
        confirmButtonText: "Go to My Parcels",
        customClass: { popup: "rounded-2xl" },
      });

      navigate("/dashboard/my-parcels");
    } catch {
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: "Please try again.",
        confirmButtonColor: "#10b981",
      });
    }
  };

  const isSameCity =
    watchAll("senderDistrict")?.value === watchAll("receiverDistrict")?.value;

  return (
    <div className="space-y-5 px-1">
      {/* ── Header ──────────────────────────────── */}
      <div>
        <h1 className="text-xl font-bold text-slate-800">Send a Parcel</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          {/* ── Left column — Parcel + Sender ──── */}
          <div className="xl:col-span-2 space-y-5">
            {/* Parcel Info */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5">
              <p className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-emerald-50 flex items-center justify-center">
                  <svg
                    className="w-3.5 h-3.5 text-emerald-600"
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
                </span>
                Parcel Information
              </p>

              {/* Type toggle */}
              <Controller
                name="parcelType"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <div className="flex gap-2 mb-4">
                    {[
                      { label: "📄 Document", value: "document" },
                      { label: "📦 Non-Document", value: "non-document" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => field.onChange(opt.value)}
                        className={`flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition border
                          ${
                            field.value === opt.value
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Parcel Name"
                  required
                  placeholder="e.g. Laptop"
                  error={errors.parcelName?.message}
                  {...register("parcelName", { required: "Required" })}
                />
                <Input
                  label="Weight (kg)"
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="0.0"
                  disabled={watchParcelType === "document"}
                  {...register("weight", {
                    setValueAs: (v) =>
                      watchParcelType === "document" ? 0 : Number(v),
                  })}
                />
              </div>
            </div>

            {/* Sender + Receiver side by side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Sender */}
              <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 space-y-3">
                <p className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded bg-blue-50 flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-blue-500"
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
                    </svg>
                  </span>
                  Sender
                </p>
                <Input
                  label="Name"
                  required
                  placeholder="Full name"
                  {...register("senderName", { required: true })}
                />
                <Input
                  label="Contact"
                  required
                  placeholder="+880 …"
                  {...register("senderContact", { required: true })}
                />
                <Input
                  label="Address"
                  required
                  placeholder="House, road, area"
                  {...register("senderAddress", { required: true })}
                />
                <SelectBox
                  control={control}
                  name="senderRegion"
                  label="Region"
                  required
                  options={regionOptions}
                  rules={{ required: true }}
                />
                <SelectBox
                  control={control}
                  name="senderDistrict"
                  label="District"
                  required
                  options={getDistrictOptions(watchSenderRegion)}
                  rules={{ required: true }}
                />
                <SelectBox
                  control={control}
                  name="senderServiceCenter"
                  label="Service Center"
                  required
                  options={getServiceCenters(watchSenderDistrict)}
                  rules={{ required: true }}
                />
                <Textarea
                  label="Pickup Notes"
                  placeholder="Special pickup instructions…"
                  {...register("pickupInstruction")}
                />
              </div>

              {/* Receiver */}
              <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 space-y-3">
                <p className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-1">
                  <span className="w-5 h-5 rounded bg-violet-50 flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-violet-500"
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
                  </span>
                  Receiver
                </p>
                <Input
                  label="Name"
                  required
                  placeholder="Full name"
                  {...register("receiverName", { required: true })}
                />
                <Input
                  label="Contact"
                  required
                  placeholder="+880 …"
                  {...register("receiverContact", { required: true })}
                />
                <Input
                  label="Address"
                  required
                  placeholder="House, road, area"
                  {...register("receiverAddress", { required: true })}
                />
                <SelectBox
                  control={control}
                  name="receiverRegion"
                  label="Region"
                  required
                  options={regionOptions}
                  rules={{ required: true }}
                />
                <SelectBox
                  control={control}
                  name="receiverDistrict"
                  label="District"
                  required
                  options={getDistrictOptions(watchReceiverRegion)}
                  rules={{ required: true }}
                />
                <SelectBox
                  control={control}
                  name="receiverServiceCenter"
                  label="Service Center"
                  required
                  options={getServiceCenters(watchReceiverDistrict)}
                  rules={{ required: true }}
                />
                <Textarea
                  label="Delivery Notes"
                  placeholder="Gate code, landmark, notes…"
                  {...register("deliveryInstruction")}
                />
              </div>
            </div>
          </div>

          {/* ── Right column — Cost + Submit ──── */}
          <div className="space-y-4">
            {/* Cost card */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-5 text-white">
              <p className="text-xs font-semibold text-emerald-100 uppercase tracking-widest mb-3">
                Estimated Cost
              </p>
              <p className="text-5xl font-bold mb-1">৳{cost}</p>
              <p className="text-xs text-emerald-100">
                {cost === 0
                  ? "Fill in sender & receiver districts"
                  : isSameCity
                    ? "✓ Within city delivery"
                    : "✓ Outside city delivery"}
              </p>

              {cost > 0 && (
                <div className="mt-4 pt-4 border-t border-white/20 space-y-1.5">
                  <div className="flex justify-between text-xs text-emerald-100">
                    <span>Base charge</span>
                    <span>৳{cost}</span>
                  </div>
                  <div className="flex justify-between text-xs text-emerald-100">
                    <span>Distance</span>
                    <span>৳0</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white pt-1 border-t border-white/20">
                    <span>Total</span>
                    <span>৳{cost}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Delivery info */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 space-y-3">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Delivery Info
              </p>
              <div className="space-y-2.5">
                {[
                  { icon: "📄", label: "Document (same city)", price: "৳60" },
                  { icon: "📄", label: "Document (outside)", price: "৳80" },
                  { icon: "📦", label: "Non-doc (same city)", price: "৳110" },
                  { icon: "📦", label: "Non-doc (outside)", price: "৳150" },
                  {
                    icon: "⚖️",
                    label: "Extra weight (>3kg)",
                    price: "+৳40/kg",
                  },
                ].map((r) => (
                  <div
                    key={r.label}
                    className="flex items-center justify-between"
                  >
                    <span className="text-xs text-slate-500">
                      {r.icon} {r.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                      {r.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold
                hover:bg-emerald-700 shadow-sm shadow-emerald-200
                disabled:opacity-60 disabled:cursor-not-allowed transition
                flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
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
                  Processing…
                </>
              ) : (
                <>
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
                  Confirm Booking
                </>
              )}
            </button>

            <p className="text-xs text-slate-400 text-center">
              Payment is collected on delivery
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
