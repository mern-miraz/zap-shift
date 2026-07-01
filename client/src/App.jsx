import { RouterProvider } from "react-router";
import { useAuth } from "./hooks/useAuth";
import { router } from "./routes/Router";

const App = () => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-base-100">
        <span className="loading loading-ring loading-lg text-primary"></span>
      </div>
    );
  }

  return <RouterProvider router={router} />;
};

export default App;
