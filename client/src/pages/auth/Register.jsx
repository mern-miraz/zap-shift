import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router";
import Swal from "sweetalert2";

import { useAuth } from "../../hooks/useAuth";
import useAxios from "../../hooks/useAxios";
import SocialLogin from "./SocialLogin";

// ─────────────────────────────────────────────
// HELPER: Upload image to ImgBB and return URL
// ─────────────────────────────────────────────
const uploadImageToImgBB = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${import.meta.env.VITE_IMAGEBB_API_KEY}`,
    { method: "POST", body: formData },
  );

  const result = await response.json();

  if (!result.success) {
    throw new Error("Image upload failed. Please try again.");
  }

  return result.data.display_url;
};

// ─────────────────────────────────────────────
// HELPER: Map Firebase error codes to messages
// ─────────────────────────────────────────────
const getFirebaseErrorMessage = (errorCode) => {
  const errorMessages = {
    "auth/email-already-in-use": "This email is already registered.",
    "auth/weak-password": "Password is too weak.",
    "auth/invalid-email": "Invalid email address.",
  };

  return errorMessages[errorCode] || "Something went wrong. Please try again.";
};

// ─────────────────────────────────────────────
// HELPER: Show SweetAlert2 loading state
// ─────────────────────────────────────────────
const showLoadingAlert = () => {
  Swal.fire({
    title: "Creating Account...",
    text: "Please wait while we process your request",
    allowOutsideClick: false,
    didOpen: () => Swal.showLoading(),
  });
};

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────
const Register = () => {
  // ── State ──────────────────────────────────
  const [showPassword, setShowPassword] = useState(false);
  const [imagePreview, setImagePreview] = useState(null); // blob URL for preview
  const [imageFile, setImageFile] = useState(null); // actual File object

  // ── Hooks ──────────────────────────────────
  const { createUser, updateUserProfile, loading, setLoading } = useAuth();
  const axiosInstance = useAxios();
  const location = useLocation();
  const navigate = useNavigate();
  const form = location?.state || "/";

  // ── React Hook Form setup ──────────────────
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, touchedFields },
  } = useForm({ mode: "onTouched" }); // validate on field blur

  // ── Cleanup blob URL on unmount ────────────
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // ─────────────────────────────────────────────
  // IMAGE HANDLER: Used for both click and drag-drop
  // ─────────────────────────────────────────────
  const handleImageSelect = (file) => {
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // ─────────────────────────────────────────────
  // FORM SUBMIT HANDLER
  // ─────────────────────────────────────────────
  const onSubmit = async (data) => {
    const selectedFile = imageFile || data.photo?.[0];

    if (!selectedFile) {
      return Swal.fire({
        icon: "warning",
        title: "No Image Selected",
        text: "Please upload a profile picture.",
      });
    }

    try {
      showLoadingAlert();

      // Step 1: Upload image to ImgBB
      const photoURL = await uploadImageToImgBB(selectedFile);

      // Step 2: Create user in Firebase
      await createUser(data.email, data.password);

      // Step 3: Update Firebase profile with name & photo
      await updateUserProfile({ displayName: data.name, photoURL });

      // Step 4: Save user info to the backend database
      await axiosInstance.post("/users", {
        name: data.name,
        email: data.email,
        photoURL,
        role: "user",
        created_at: new Date().toISOString(),
        last_log_in: new Date().toISOString(),
      });

      // Step 5: Show success and redirect
      Swal.close();

      const result = await Swal.fire({
        icon: "success",
        title: "Account Created!",
        text: "Welcome 🎉",
        timer: 1500,
        showConfirmButton: false,
      });

      if (result.dismiss === Swal.DismissReason.timer) {
        navigate(form, { replace: true });
      }
    } catch (error) {
      console.error("Registration error:", error);

      Swal.close();

      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: getFirebaseErrorMessage(error.code),
        confirmButtonColor: "#EF4444",
      });

      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // UTILITY: Returns true if a field is valid (touched + no error + has value)
  // ─────────────────────────────────────────────
  const isFieldValid = (fieldName) =>
    !errors[fieldName] && touchedFields[fieldName] && watch(fieldName);

  // ─────────────────────────────────────────────
  // UTILITY: Returns Tailwind class for input border state
  // ─────────────────────────────────────────────
  const getInputClass = (fieldName) => {
    if (errors[fieldName]) return "input-error";
    if (isFieldValid(fieldName)) return "input-success";
    return "";
  };

  // Separate RHF's photo `onChange` so we can also call our own handler
  const { onChange: rhfPhotoOnChange, ...photoRegisterProps } = register(
    "photo",
    {
      required: "Profile image is required",
    },
  );

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────
  return (
    <div className="flex items-center justify-center min-h-screen bg-base-200">
      <div className="w-full max-w-md bg-base-100 shadow-xl rounded-2xl p-8">
        {/* ── Page Title ── */}
        <h1 className="text-3xl font-bold text-center mb-6">Create Account</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* ── Profile Image Upload ── */}
          <ProfileImageUpload
            imagePreview={imagePreview}
            onImageSelect={handleImageSelect}
            photoRegisterProps={photoRegisterProps}
            rhfPhotoOnChange={rhfPhotoOnChange}
            error={errors.photo}
          />

          {/* ── Name Field ── */}
          <FormField label="Name">
            <input
              type="text"
              placeholder="Enter your name"
              className={`input input-bordered w-full ${getInputClass("name")}`}
              {...register("name", {
                required: "Name is required",
              })}
            />
            <FieldMessage error={errors.name} />
          </FormField>

          {/* ── Email Field ── */}
          <FormField label="Email">
            <input
              type="email"
              placeholder="Enter your email"
              className={`input input-bordered w-full ${getInputClass("email")}`}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Invalid email format",
                },
              })}
            />
            <FieldMessage error={errors.email} />
            {isFieldValid("email") && (
              <p className="text-green-600 text-sm mt-1">Email looks good ✔</p>
            )}
          </FormField>

          {/* ── Password Field ── */}
          <FormField label="Password">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter a strong password"
                className={`input input-bordered w-full pr-12 ${getInputClass("password")}`}
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 8,
                    message: "Minimum 8 characters required",
                  },
                  maxLength: {
                    value: 20,
                    message: "Maximum 20 characters allowed",
                  },
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/,
                    message:
                      "Must include uppercase, lowercase, number & special character",
                  },
                })}
              />

              {/* Toggle password visibility */}
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
              </button>
            </div>

            <FieldMessage error={errors.password} />
            {isFieldValid("password") && (
              <p className="text-green-600 text-sm mt-1">Strong password ✔</p>
            )}
          </FormField>

          {/* ── Submit Button ── */}
          <button
            type="submit"
            className="btn btn-primary w-full mt-4"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        {/* ── Login Redirect ── */}
        <p className="text-center text-sm mt-4">
          Already have an account?{" "}
          <Link className="text-primary font-semibold" to="/login">
            Login
          </Link>
        </p>

        {/* ── Social Login ── */}
        <div className="flex justify-center mt-2">
          <SocialLogin />
        </div>
      </div>
    </div>
  );
};

export default Register;

// ═════════════════════════════════════════════
// SUB-COMPONENTS (kept in same file for simplicity;
// can be moved to separate files as the project grows)
// ═════════════════════════════════════════════

/**
 * FormField
 * A simple wrapper that adds a label above any input.
 */
const FormField = ({ label, children }) => (
  <div>
    <label className="label font-medium">{label}</label>
    {children}
  </div>
);

/**
 * FieldMessage
 * Shows a red error message below a field, if one exists.
 */
const FieldMessage = ({ error }) => {
  if (!error) return null;
  return <p className="text-red-500 text-sm mt-1">{error.message}</p>;
};

/**
 * ProfileImageUpload
 * Handles both drag-and-drop and click-to-upload for profile pictures.
 *
 * Props:
 *  - imagePreview: blob URL string or null
 *  - onImageSelect: function(file) called when a file is picked
 *  - photoRegisterProps: RHF register props (excluding onChange)
 *  - rhfPhotoOnChange: original RHF onChange handler
 *  - error: RHF error object for the "photo" field
 */
const ProfileImageUpload = ({
  imagePreview,
  onImageSelect,
  photoRegisterProps,
  rhfPhotoOnChange,
  error,
}) => {
  // ── Drag-and-drop event handlers ──
  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add("border-primary", "scale-105");
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove("border-primary", "scale-105");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove("border-primary", "scale-105");
    const file = e.dataTransfer.files[0];
    if (file) onImageSelect(file);
  };

  return (
    <div className="flex flex-col items-center">
      <label className="label font-semibold">Profile Image</label>

      {/* Clickable & droppable avatar area */}
      <div
        onClick={() => document.getElementById("profileImageInput").click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="relative w-28 h-28 rounded-full border-2 border-dashed border-gray-400
                   flex items-center justify-center cursor-pointer overflow-hidden
                   transition-all duration-200 hover:border-primary hover:scale-105"
      >
        {/* Hidden file input — triggered by clicking the avatar */}
        <input
          id="profileImageInput"
          type="file"
          accept="image/*"
          className="hidden"
          {...photoRegisterProps}
          onChange={(e) => {
            rhfPhotoOnChange(e); // keep RHF in sync
            const file = e.target.files?.[0];
            if (file) onImageSelect(file);
          }}
        />

        {/* Show preview or placeholder */}
        {imagePreview ? (
          <img
            src={imagePreview}
            alt="Profile preview"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-500">
            <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-white text-lg font-bold">
              👤
            </div>
            <p className="text-[10px] mt-1">Upload</p>
          </div>
        )}

        {/* Camera badge */}
        <span className="absolute bottom-0 right-0 bg-primary text-white p-1 rounded-full text-xs shadow">
          📷
        </span>
      </div>

      {/* Validation error */}
      {error && <p className="text-red-500 text-sm mt-2">{error.message}</p>}
    </div>
  );
};
