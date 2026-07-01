import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import rider from "../../assets/agent-pending.png";
import { useAuth } from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";

const BeARider = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  const [warehouses, setWarehouses] = useState([]);
  const [areas, setAreas] = useState([]);

  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
    reset,
  } = useForm();

  const selectedDistrict = watch("district");
  const licenseExpiry = watch("licenseExpiry");

  // Error UI helper
  const ErrorText = ({ message }) => (
    <p className="text-red-500 text-sm mt-1">{message}</p>
  );

  // Load warehouse data
  useEffect(() => {
    fetch("/data/warehouses.json")
      .then((res) => res.json())
      .then((data) => setWarehouses(data));
  }, []);

  // District → covered_area mapping (FIXED)
  useEffect(() => {
    if (!selectedDistrict) {
      setAreas([]);
      return;
    }

    const found = warehouses.find((w) => w.district === selectedDistrict);

    setAreas(found?.covered_area || []);
  }, [selectedDistrict, warehouses]);

  // License expiry validation
  useEffect(() => {
    if (!licenseExpiry) return;

    const today = new Date();
    const expiry = new Date(licenseExpiry);

    if (expiry < today) {
      setError("licenseExpiry", {
        type: "manual",
        message: "License is expired! You cannot apply.",
      });
    } else {
      clearErrors("licenseExpiry");
    }
  }, [licenseExpiry, setError, clearErrors]);

  const onSubmit = async (data) => {
    const riderData = {
      userId: user?.uid,
      name: user?.displayName,
      email: user?.email,
      ...data,

      status: "pending",
      availability: "offline",

      stats: {
        totalDeliveries: 0,
        totalEarnings: 0,
      },

      createdAt: new Date(),
    };

    console.log("RIDER DATA:", riderData);

    // 🔥 LOADING SWEETALERT
    Swal.fire({
      title: "Submitting Application...",
      text: "Please wait while we process your request",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      // ⏳ simulate API call (replace with real backend later)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // TODO: send to backend / firebase here
      await axiosSecure
        .post("/riders", riderData)
        .then((res) => {
          if (res?.data?.insertedId) {
            Swal.fire({
              icon: "success",
              title: "Application Submitted!",
              text: "Your rider application has been received. We will review it soon.",
              confirmButtonColor: "#3B82F6",
            });
            reset();
          }
        })
        .catch((error) => {
          console.log(error);
        });

      // ✅ SUCCESS ALERT
    } catch (error) {
      console.error(error);

      // ❌ ERROR ALERT
      Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text: "Something went wrong. Please try again.",
        confirmButtonColor: "#EF4444",
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* HERO */}
      <div className="text-center max-w-4xl mx-auto mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">Become a Rider</h1>
        <p className="text-base-content/70 text-lg">
          Join our delivery network and earn money by delivering parcels safely
          and efficiently.
        </p>
      </div>

      {/* BENEFITS */}
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <div className="card bg-base-100 shadow border">
          <div className="card-body text-center">
            <h3 className="card-title justify-center">Flexible Schedule</h3>
            <p>Work anytime you want.</p>
          </div>
        </div>

        <div className="card bg-base-100 shadow border">
          <div className="card-body text-center">
            <h3 className="card-title justify-center">Good Earnings</h3>
            <p>Earn per delivery basis.</p>
          </div>
        </div>

        <div className="card bg-base-100 shadow border">
          <div className="card-body text-center">
            <h3 className="card-title justify-center">Local Routes</h3>
            <p>Deliver in your area.</p>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <div className="grid lg:grid-cols-2 gap-10 items-center">
        {/* FORM */}
        <div className="card bg-base-100 shadow-xl border">
          <div className="card-body">
            <h2 className="text-3xl font-bold mb-4">Rider Application Form</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* NAME */}
              <input
                value={user?.displayName || ""}
                readOnly
                className="input input-bordered w-full"
              />

              {/* EMAIL */}
              <input
                value={user?.email || ""}
                readOnly
                className="input input-bordered w-full"
              />

              {/* PHONE + AGE */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <input
                    placeholder="Phone Number"
                    className="input input-bordered w-full"
                    {...register("phone", {
                      required: "Phone is required",
                    })}
                  />
                  {errors.phone && <ErrorText message={errors.phone.message} />}
                </div>

                <div>
                  <input
                    type="number"
                    placeholder="Age (18+)"
                    className="input input-bordered w-full"
                    {...register("age", {
                      required: "Age is required",
                      min: { value: 18, message: "Must be 18+" },
                    })}
                  />
                  {errors.age && <ErrorText message={errors.age.message} />}
                </div>
              </div>

              {/* NID */}
              <div>
                <input
                  placeholder="NID Number"
                  className="input input-bordered w-full"
                  {...register("nid", {
                    required: "NID is required",
                  })}
                />
                {errors.nid && <ErrorText message={errors.nid.message} />}
              </div>

              {/* LICENSE + EXPIRY */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <input
                    placeholder="Driving License Number"
                    className="input input-bordered w-full"
                    {...register("licenseNumber", {
                      required: "License is required",
                    })}
                  />
                  {errors.licenseNumber && (
                    <ErrorText message={errors.licenseNumber.message} />
                  )}
                </div>

                <div>
                  <input
                    type="date"
                    className="input input-bordered w-full"
                    {...register("licenseExpiry", {
                      required: "Expiry date required",
                    })}
                  />
                  {errors.licenseExpiry && (
                    <ErrorText message={errors.licenseExpiry.message} />
                  )}
                </div>
              </div>

              {/* DISTRICT */}
              <div>
                <select
                  className="select select-bordered w-full"
                  {...register("district", {
                    required: "District is required",
                  })}
                >
                  <option value="">Select District</option>
                  {warehouses.map((w, idx) => (
                    <option key={idx} value={w.district}>
                      {w.district}
                    </option>
                  ))}
                </select>
                {errors.district && (
                  <ErrorText message={errors.district.message} />
                )}
              </div>

              {/* AREA (FIXED REGION) */}
              <div>
                <select
                  className="select select-bordered w-full"
                  {...register("region", {
                    required: "Area is required",
                  })}
                  disabled={!selectedDistrict}
                >
                  <option value="">Select Area</option>
                  {areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
                {errors.region && <ErrorText message={errors.region.message} />}
              </div>

              {/* ADDRESS */}
              <div>
                <input
                  placeholder="Full Address"
                  className="input input-bordered w-full"
                  {...register("address", {
                    required: "Address is required",
                  })}
                />
                {errors.address && (
                  <ErrorText message={errors.address.message} />
                )}
              </div>

              {/* VEHICLE */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <input
                    placeholder="Vehicle Type"
                    className="input input-bordered w-full"
                    {...register("vehicleType", {
                      required: "Vehicle type required",
                    })}
                  />
                  {errors.vehicleType && (
                    <ErrorText message={errors.vehicleType.message} />
                  )}
                </div>

                <div>
                  <input
                    placeholder="Bike Registration Number"
                    className="input input-bordered w-full"
                    {...register("vehicleNumber", {
                      required: "Bike registration required",
                    })}
                  />
                  {errors.vehicleNumber && (
                    <ErrorText message={errors.vehicleNumber.message} />
                  )}
                </div>
              </div>

              {/* EXPERIENCE */}
              <input
                placeholder="Experience (optional)"
                className="input input-bordered w-full"
                {...register("experience")}
              />

              {/* ABOUT */}
              <div>
                <textarea
                  rows="5"
                  placeholder="Tell us about yourself..."
                  className="textarea textarea-bordered w-full"
                  {...register("about", {
                    required: "About is required",
                    minLength: {
                      value: 20,
                      message: "Minimum 20 characters required",
                    },
                  })}
                />
                {errors.about && <ErrorText message={errors.about.message} />}
              </div>

              {/* SUBMIT */}
              <button
                disabled={isSubmitting}
                className="btn btn-primary w-full mt-4"
              >
                {isSubmitting ? "Submitting..." : "Apply as Rider"}
              </button>
            </form>
          </div>
        </div>

        {/* IMAGE */}
        <div className="flex justify-center">
          <img
            src={rider}
            alt="Rider"
            className="rounded-3xl shadow-2xl w-full max-w-xl object-cover"
          />
        </div>
      </div>
    </div>
  );
};

export default BeARider;
