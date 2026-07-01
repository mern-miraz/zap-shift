import useUserRole from "../../hooks/useUserRole";

import AdminDashboard from "./roleDashboard/AdminDashboard";
import RiderDashboard from "./roleDashboard/RiderDashboard";
import UserDashboard from "./roleDashboard/UserDashboard";

const DashboardHome = () => {
  const { role, roleLoading } = useUserRole();

  if (roleLoading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  switch (role) {
    case "admin":
      return <AdminDashboard />;

    case "rider":
      return <RiderDashboard />;

    default:
      return <UserDashboard />;
  }
};

export default DashboardHome;
