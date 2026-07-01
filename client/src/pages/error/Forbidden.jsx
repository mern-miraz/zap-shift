import { motion } from "framer-motion";
import { ShieldX } from "lucide-react";
import { Link } from "react-router";

const Forbidden = () => {
  return (
    <div className="hero min-h-screen bg-base-200 px-4">
      <div className="hero-content text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-lg"
        >
          <motion.div
            animate={{
              rotate: [0, -8, 8, -8, 0],
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              repeatDelay: 3,
            }}
            className="flex justify-center"
          >
            <div className="bg-error/10 p-6 rounded-full">
              <ShieldX className="w-20 h-20 text-error" />
            </div>
          </motion.div>

          <h1 className="mt-8 text-6xl font-black text-error">403</h1>

          <h2 className="mt-3 text-3xl font-bold">Access Forbidden</h2>

          <p className="mt-4 text-base-content/70">
            Sorry, you don't have permission to access this page. If you think
            this is a mistake, please contact an administrator.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/">
              <button className="btn btn-primary">Back to Home</button>
            </Link>

            <button
              className="btn btn-outline"
              onClick={() => window.history.back()}
            >
              Go Back
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Forbidden;
