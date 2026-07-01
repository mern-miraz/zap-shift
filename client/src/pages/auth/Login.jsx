import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import SocialLogin from "./SocialLogin";

const Login = () => {
  const { logInUser, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const form = location?.state?.from || "/";
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, touchedFields },
  } = useForm({ mode: "onTouched" });

  const onSubmit = (data) => {
    const { email, password } = data;
    logInUser(email, password)
      .then((result) => {
        console.log(result?.user);
        navigate(form);
      })
      .then((error) => {
        console.log(error);
      });
  };

  const email = watch("email");
  const password = watch("password");

  return (
    <div className="flex items-center justify-center min-h-screen bg-base-200">
      <div className="w-full max-w-md bg-base-100 shadow-xl rounded-2xl p-8">
        <h1 className="text-3xl font-bold text-center mb-6">Login</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* EMAIL */}
          <div>
            <label className="label">Email</label>

            <input
              className={`input input-bordered w-full ${
                errors.email
                  ? "input-error"
                  : touchedFields.email
                    ? "input-success"
                    : ""
              }`}
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email",
                },
              })}
              placeholder="Enter email"
            />

            {errors.email && (
              <p className="text-red-500 text-sm mt-1">
                {errors.email.message}
              </p>
            )}

            {!errors.email && touchedFields.email && email && (
              <p className="text-green-500 text-sm mt-1">Email looks good ✓</p>
            )}
          </div>

          {/* PASSWORD */}
          <div>
            <label className="label">Password</label>

            <input
              type="password"
              className={`input input-bordered w-full ${
                errors.password
                  ? "input-error"
                  : touchedFields.password
                    ? "input-success"
                    : ""
              }`}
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
              })}
              placeholder="Enter password"
            />

            {errors.password && (
              <p className="text-red-500 text-sm mt-1">
                {errors.password.message}
              </p>
            )}

            {!errors.password && touchedFields.password && password && (
              <p className="text-green-500 text-sm mt-1">
                Password looks good ✓
              </p>
            )}
          </div>

          {/* FORGOT PASSWORD */}
          <div className="text-right">
            <a className="link link-hover text-sm">Forgot password?</a>
          </div>

          {/* BUTTON */}
          <button className="btn btn-primary w-full">Login</button>
        </form>

        {/* FOOTER */}
        <p className="text-center text-sm mt-4">
          Don’t have an account?{" "}
          <Link
            to="/register"
            className="text-primary font-semibold cursor-pointer"
            state={form}
          >
            Register
          </Link>
        </p>
        <div className="flex justify-center">
          <SocialLogin state={form} />
        </div>
      </div>
    </div>
  );
};

export default Login;
