import { TriangleAlert } from "lucide-react";
import { Link, useRouteError } from "react-router";

const ErrorPage = () => {
  const error = useRouteError();

  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center px-4">
      <div className="max-w-xl text-center">
        <div className="flex justify-center">
          <div className="p-6 rounded-full bg-error/10">
            <TriangleAlert className="size-20 text-error" />
          </div>
        </div>

        <h1 className="mt-8 text-7xl font-black text-error">
          {error?.status || 404}
        </h1>

        <h2 className="mt-4 text-3xl font-bold">
          {error?.statusText || "Page Not Found"}
        </h2>

        <p className="mt-4 text-base-content/70">
          Sorry, the page you're looking for doesn't exist or has been moved.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/" className="btn btn-primary">
            Go Home
          </Link>

          <button
            onClick={() => window.history.back()}
            className="btn btn-outline"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;
