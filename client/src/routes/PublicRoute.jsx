import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth";

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  console.log(user);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-base-100">
        <div className="flex flex-col items-center gap-4">
          {/* Animated ring */}
          <span className="loading loading-ring loading-lg text-primary"></span>

          {/* Brand / message */}
          <div className="text-center">
            <p className="text-lg font-semibold text-primary">Loading App</p>
            <p className="text-xs text-gray-500">Please wait a moment...</p>
          </div>
        </div>
      </div>
    );
  }

  if (user) return <Navigate to="/" replace />;

  return children;
};
export default PublicRoute;
