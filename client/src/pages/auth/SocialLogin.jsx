import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import useAxios from "../../hooks/useAxios";

const SocialLogin = () => {
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const form = location?.state?.from || "/";
  const axiosInstance = useAxios();

  const handleLogin = () => {
    googleLogin()
      .then(async (result) => {
        const user = result.user;
        console.log(user);
        const userInfo = {
          name: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          role: "user",
          created_at: new Date().toISOString(),
          last_log_in: new Date().toISOString(),
        };
        const userResult = await axiosInstance.post("/users", userInfo);
        console.log("User Result after post on the database", userResult);
        if (result?.user) return navigate(form);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  return (
    <div className="mt-6">
      {/* Divider */}
      <div className="flex items-center gap-3 mb-4">
        <div className="h-px bg-base-300 flex-1" />
        <span className="text-xs text-gray-400">OR</span>
        <div className="h-px bg-base-300 flex-1" />
      </div>

      {/* Google Button */}
      <button
        onClick={handleLogin}
        className="btn w-full bg-white text-black border border-gray-300 hover:bg-gray-100 transition-all duration-200 flex items-center justify-center gap-3"
      >
        <svg
          aria-label="Google logo"
          width="18"
          height="18"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 512 512"
        >
          <g>
            <path d="m0 0H512V512H0" fill="#fff"></path>
            <path
              fill="#34a853"
              d="M153 292c30 82 118 95 171 60h62v48A192 192 0 0190 341"
            ></path>
            <path
              fill="#4285f4"
              d="m386 400a140 175 0 0053-179H260v74h102q-7 37-38 57"
            ></path>
            <path
              fill="#fbbc02"
              d="m90 341a208 200 0 010-171l63 49q-12 37 0 73"
            ></path>
            <path
              fill="#ea4335"
              d="m153 219c22-69 116-109 179-50l55-54c-78-75-230-72-297 55"
            ></path>
          </g>
        </svg>

        <span className="font-medium">Continue with Google</span>
      </button>
    </div>
  );
};

export default SocialLogin;
