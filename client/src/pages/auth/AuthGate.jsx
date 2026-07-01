import { useAuth } from "../../hooks/useAuth";

const AuthGate = ({ children }) => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-base-100 z-50">
        <span className="loading loading-ring loading-lg text-primary"></span>
      </div>
    );
  }

  return children;
};

export default AuthGate;
