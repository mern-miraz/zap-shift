import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useLoaderData, useNavigate } from "react-router";
import Select from "react-select";
import Swal from "sweetalert2";
import { useAuth } from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";

// ─── Tracking ID generator ────────────────────────────────────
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

// ─── Steps config ─────────────────────────────────────────────
const STEPS = ["Parcel Info", "Sender", "Receiver", "Review"];

// ─── react-select custom styles ───────────────────────────────
const selectStyles = {
  control: (base, state) => ({
    ...base,
    borderColor: state.isFocused ? "#10b981" : "#e2e8f0",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(16,185,129,0.15)" : "none",
    borderRadius: 10,
    padding: "1px 2px",
    fontSize: 14,
    "&:hover": { borderColor: "#10b981" },
  }),
  option: (base, state) => ({
    ...base,
    fontSize: 14,
    backgroundColor: state.isSelected
      ? "#10b981"
      : state.isFocused
        ? "#f0fdf4"
        : "white",
    color: state.isSelected ? "white" : "#1e293b",
  }),
  placeholder: (base) => ({ ...base, color: "#94a3b8", fontSize: 14 }),
};

// ─── Sub-components ───────────────────────────────────────────
function FieldLabel({ children, required }) {
  return (
    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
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
        className={`w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white text-slate-800
          placeholder:text-slate-300 outline-none transition
          focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400
          disabled:bg-slate-50 disabled:text-slate-400
          ${error ? "border-red-300 focus:ring-red-200" : "border-slate-200"}`}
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
        rows={3}
        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 bg-white text-slate-800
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
            placeholder={`Select ${label.replace(" *", "")}`}
            onChange={(val) => field.onChange(val)}
            noOptionsMessage={() => "No options"}
          />
        )}
      />
    </div>
  );
}

function StepIndicator({ steps, current }) {
  return (
    <div className="flex items-center justify-center mb-10">
      {steps.map((step, i) => (
        <div key={step} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all
                ${
                  i < current
                    ? "bg-emerald-500 text-white"
                    : i === current
                      ? "bg-emerald-600 text-white ring-4 ring-emerald-100"
                      : "bg-slate-100 text-slate-400"
                }`}
            >
              {i < current ? (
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
                i + 1
              )}
            </div>
            <span
              className={`text-xs mt-1.5 font-medium whitespace-nowrap ${i === current ? "text-emerald-600" : i < current ? "text-emerald-500" : "text-slate-400"}`}
            >
              {step}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={`w-16 sm:w-24 h-0.5 mx-1 mb-5 transition-all ${i < current ? "bg-emerald-400" : "bg-slate-200"}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function SectionCard({ title, icon, children }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
          {icon}
        </div>
        <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">
          {title}
        </h2>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="flex justify-between items-start py-2.5 border-b border-slate-50 last:border-0">
      <span className="text-xs text-slate-500 font-medium uppercase tracking-wide">
        {label}
      </span>
      <span className="text-sm text-slate-800 font-semibold text-right max-w-[55%]">
        {value || "—"}
      </span>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────
export default function SendParcelPage() {
  const districts = useLoaderData();
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [cost, setCost] = useState(0);

  const {
    register,
    handleSubmit,
    control,
    trigger,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({ mode: "onChange" });

  const watch = useWatch({ control });

  const watchParcelType = useWatch({ control, name: "parcelType" });
  const watchSenderRegion = useWatch({ control, name: "senderRegion" });
  const watchSenderDistrict = useWatch({ control, name: "senderDistrict" });
  const watchReceiverRegion = useWatch({ control, name: "receiverRegion" });
  const watchReceiverDistrict = useWatch({ control, name: "receiverDistrict" });

  const getDistrictData = (name) => districts.find((d) => d.district === name);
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
  const regionOptions = [...new Set(districts.map((d) => d.region))].map(
    (r) => ({ label: r, value: r }),
  );
  const parcelTypeOptions = [
    {
      label: "Document",
      value: "document",
      desc: "Letters, certificates, files",
      icon: "📄",
    },
    {
      label: "Non-Document",
      value: "non-document",
      desc: "Packages, goods, products",
      icon: "📦",
    },
  ];

  // Recalculate cost
  useEffect(() => {
    const sender = getDistrictData(watch?.senderDistrict?.value);
    const receiver = getDistrictData(watch?.receiverDistrict?.value);
    const weight = Number(watch?.weight || 0);
    const type = watch?.parcelType;
    if (sender && receiver && type)
      setCost(calculateCost(sender, receiver, weight, type));
  }, [watch]);

  // Step field validation map
  const STEP_FIELDS = [
    ["parcelType", "parcelName"],
    [
      "senderName",
      "senderContact",
      "senderAddress",
      "senderRegion",
      "senderDistrict",
      "senderServiceCenter",
    ],
    [
      "receiverName",
      "receiverContact",
      "receiverAddress",
      "receiverRegion",
      "receiverDistrict",
      "receiverServiceCenter",
    ],
    [],
  ];

  const goNext = async () => {
    const valid = await trigger(STEP_FIELDS[step]);
    if (valid) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const goPrev = () => setStep((s) => Math.max(s - 1, 0));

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

    // Confirm modal
    const result = await Swal.fire({
      title: "Confirm Booking",
      html: `
        <div style="text-align:left;font-size:14px;line-height:1.8">
          <p>📦 <b>${data.parcelName}</b> (${type})</p>
          <p>📍 <b>${sender?.district}</b> → <b>${receiver?.district}</b></p>
          <p>💰 Total: <b>৳${baseCost}</b></p>
          <p style="font-size:12px;color:#64748b;margin-top:8px">Tracking: ${trackingId}</p>
        </div>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Confirm & Book",
      cancelButtonText: "Go Back",
      confirmButtonColor: "#10b981",
      cancelButtonColor: "#94a3b8",
      focusCancel: false,
      customClass: { popup: "rounded-2xl" },
    });

    if (!result.isConfirmed) return;

    Swal.fire({
      title: "Booking your parcel…",
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      await axiosSecure.post("/parcels", parcelData);
      const { isConfirmed } = await Swal.fire({
        icon: "success",
        title: "Parcel Booked!",
        html: `
    <div style="text-align:left;font-size:14px;line-height:2">
      <p>🎉 Your parcel has been booked successfully.</p>
      <p>📦 <b>Tracking ID:</b> <code style="background:#f1f5f9;padding:2px 6px;border-radius:4px">${trackingId}</code></p>
      <p>💰 <b>Total Cost:</b> ৳${baseCost}</p>
    </div>`,
        confirmButtonText: "Go to My Parcels",
        confirmButtonColor: "#10b981",
        customClass: { popup: "rounded-2xl" },
      });

      if (isConfirmed) {
        navigate("/dashboard/my-parcels");
      }
    } catch {
      Swal.fire({
        icon: "error",
        title: "Booking Failed",
        text: "Please try again.",
        confirmButtonColor: "#10b981",
      });
    }
  };

  const vals = getValues();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* ── Page header ────────────────────── */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold px-4 py-1.5 rounded-full mb-4 uppercase tracking-widest">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
            Parcel Delivery
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Send a Parcel
          </h1>
          <p className="text-slate-500 text-sm">
            Fast, reliable delivery across Bangladesh
          </p>
        </div>

        {/* ── Step indicator ─────────────────── */}
        <StepIndicator steps={STEPS} current={step} />

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* ══ STEP 0 — Parcel Info ═══════════════════════════════ */}
          {step === 0 && (
            <div className="space-y-5">
              <SectionCard
                title="Parcel Type"
                icon={
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                }
              >
                <Controller
                  name="parcelType"
                  control={control}
                  rules={{ required: "Select a parcel type" }}
                  render={({ field }) => (
                    <div className="grid grid-cols-2 gap-3">
                      {parcelTypeOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => field.onChange(opt.value)}
                          className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all
                            ${
                              field.value === opt.value
                                ? "border-emerald-500 bg-emerald-50"
                                : "border-slate-200 bg-white hover:border-slate-300"
                            }`}
                        >
                          <span className="text-2xl">{opt.icon}</span>
                          <div>
                            <p
                              className={`text-sm font-semibold ${field.value === opt.value ? "text-emerald-700" : "text-slate-700"}`}
                            >
                              {opt.label}
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {opt.desc}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                />
                {errors.parcelType && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.parcelType.message}
                  </p>
                )}
              </SectionCard>

              <SectionCard
                title="Parcel Details"
                icon={
                  <svg
                    className="w-4 h-4"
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
                }
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Parcel Name"
                    required
                    placeholder="e.g. Laptop, Documents"
                    error={errors.parcelName?.message}
                    {...register("parcelName", {
                      required: "Parcel name is required",
                    })}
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
              </SectionCard>
            </div>
          )}

          {/* ══ STEP 1 — Sender ════════════════════════════════════ */}
          {step === 1 && (
            <SectionCard
              title="Sender Details"
              icon={
                <svg
                  className="w-4 h-4"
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
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  required
                  placeholder="Sender's name"
                  error={errors.senderName?.message}
                  {...register("senderName", { required: "Name is required" })}
                />
                <Input
                  label="Contact Number"
                  required
                  placeholder="+880 1X XX XXX XXX"
                  error={errors.senderContact?.message}
                  {...register("senderContact", {
                    required: "Contact is required",
                  })}
                />
              </div>
              <Input
                label="Pickup Address"
                required
                placeholder="House, Road, Area"
                error={errors.senderAddress?.message}
                {...register("senderAddress", {
                  required: "Address is required",
                })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              </div>
              <Textarea
                label="Pickup Instructions"
                placeholder="Any special notes for pickup…"
                {...register("pickupInstruction")}
              />
            </SectionCard>
          )}

          {/* ══ STEP 2 — Receiver ══════════════════════════════════ */}
          {step === 2 && (
            <SectionCard
              title="Receiver Details"
              icon={
                <svg
                  className="w-4 h-4"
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
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  required
                  placeholder="Receiver's name"
                  error={errors.receiverName?.message}
                  {...register("receiverName", {
                    required: "Name is required",
                  })}
                />
                <Input
                  label="Contact Number"
                  required
                  placeholder="+880 1X XX XXX XXX"
                  error={errors.receiverContact?.message}
                  {...register("receiverContact", {
                    required: "Contact is required",
                  })}
                />
              </div>
              <Input
                label="Delivery Address"
                required
                placeholder="House, Road, Area"
                error={errors.receiverAddress?.message}
                {...register("receiverAddress", {
                  required: "Address is required",
                })}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
              </div>
              <Textarea
                label="Delivery Instructions"
                placeholder="Gate code, landmark, notes…"
                {...register("deliveryInstruction")}
              />
            </SectionCard>
          )}

          {/* ══ STEP 3 — Review ════════════════════════════════════ */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SectionCard
                  title="Parcel"
                  icon={
                    <svg
                      className="w-4 h-4"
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
                  }
                >
                  <ReviewRow label="Name" value={vals.parcelName} />
                  <ReviewRow label="Type" value={vals.parcelType} />
                  <ReviewRow
                    label="Weight"
                    value={
                      vals.parcelType !== "document"
                        ? `${vals.weight || 0} kg`
                        : "N/A"
                    }
                  />
                </SectionCard>

                <SectionCard
                  title="Cost"
                  icon={
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  }
                >
                  <div className="text-center py-4">
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mb-1">
                      Total Cost
                    </p>
                    <p className="text-4xl font-bold text-emerald-600">
                      ৳{cost}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      {vals.senderDistrict?.value ===
                      vals.receiverDistrict?.value
                        ? "Within city rate"
                        : "Outside city rate"}
                    </p>
                  </div>
                </SectionCard>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SectionCard
                  title="Sender"
                  icon={
                    <svg
                      className="w-4 h-4"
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
                  }
                >
                  <ReviewRow label="Name" value={vals.senderName} />
                  <ReviewRow label="Contact" value={vals.senderContact} />
                  <ReviewRow label="Address" value={vals.senderAddress} />
                  <ReviewRow
                    label="District"
                    value={vals.senderDistrict?.value}
                  />
                  <ReviewRow
                    label="Center"
                    value={vals.senderServiceCenter?.value}
                  />
                </SectionCard>

                <SectionCard
                  title="Receiver"
                  icon={
                    <svg
                      className="w-4 h-4"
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
                  }
                >
                  <ReviewRow label="Name" value={vals.receiverName} />
                  <ReviewRow label="Contact" value={vals.receiverContact} />
                  <ReviewRow label="Address" value={vals.receiverAddress} />
                  <ReviewRow
                    label="District"
                    value={vals.receiverDistrict?.value}
                  />
                  <ReviewRow
                    label="Center"
                    value={vals.receiverServiceCenter?.value}
                  />
                </SectionCard>
              </div>
            </div>
          )}

          {/* ── Navigation ─────────────────────────────────────────── */}
          <div className="flex items-center justify-between mt-8">
            <button
              type="button"
              onClick={goPrev}
              disabled={step === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200
                text-sm font-semibold text-slate-600 hover:bg-slate-50
                disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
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
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back
            </button>

            {/* Cost preview (steps 0–2) */}
            {cost > 0 && step < 3 && (
              <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2">
                <span className="text-xs text-emerald-600 font-medium">
                  Est. cost
                </span>
                <span className="text-sm font-bold text-emerald-700">
                  ৳{cost}
                </span>
              </div>
            )}

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl
                  bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700
                  shadow-sm shadow-emerald-200 transition"
              >
                Next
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
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl
                  bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700
                  shadow-sm shadow-emerald-200 disabled:opacity-60 disabled:cursor-not-allowed transition"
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
                    Confirm Booking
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
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
