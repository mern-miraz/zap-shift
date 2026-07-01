import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";

import useUserRole from "../hooks/useUserRole";

import { BREADCRUMB_MAP } from "../constants/breadcrumb";
import { getNavItems } from "../constants/navItems";

import {
  FaBars,
  FaBell,
  FaSearch,
  FaSignOutAlt,
  FaUserCircle,
} from "react-icons/fa";
import { useAuth } from "../Hooks/useAuth";
import NavItem from "../pages/dashboard/NavItem";

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const { role, roleLoading } = useUserRole();

  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const navigate = useNavigate();

  useEffect(() => {
    // mobile close or side effects if needed
  }, [location.pathname]);

  if (roleLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  const navItems = getNavItems(role).filter((item) =>
    item.roles.includes(role),
  );

  const pageTitle = BREADCRUMB_MAP[location.pathname] ?? "Dashboard";

  return (
    <div className="min-h-screen flex bg-base-100">
      {/* SIDEBAR */}
      <aside
        className={`bg-base-200 border-r flex flex-col transition-all duration-300
        ${collapsed ? "w-20" : "w-64"}`}
      >
        {/* TOP */}
        <div className="flex items-center justify-between p-3 border-b">
          {!collapsed && (
            <h2
              onClick={() => navigate("/")}
              className="font-bold text-lg cursor-pointer
            "
            >
              ZapShift
            </h2>
          )}

          {/* TOGGLE COLLAPSE */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="btn btn-ghost btn-sm"
          >
            <FaBars />
          </button>
        </div>

        {/* NAV */}
        <nav className="flex-1 p-2">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <NavItem key={item.to} item={item} collapsed={collapsed} />
            ))}
          </ul>
        </nav>

        {/* USER SECTION */}
        <div className="border-t p-3">
          {/* USER INFO */}
          <div
            className={`flex items-center gap-2 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            {user?.photoURL ? (
              <img src={user.photoURL} className="w-8 h-8 rounded-full" />
            ) : (
              <FaUserCircle className="text-2xl" />
            )}

            {!collapsed && (
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-semibold truncate">
                  {user?.displayName || "User"}
                </p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>
            )}
          </div>

          {/* LOGOUT BUTTON (FIXED WARNING) */}
          {!collapsed && (
            <button
              onClick={logout}
              className="btn btn-sm btn-error w-full mt-3"
            >
              <FaSignOutAlt />
              Logout
            </button>
          )}
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col">
        {/* HEADER */}
        <header className="h-14 flex items-center justify-between px-4 border-b">
          <h1 className="font-semibold">{pageTitle}</h1>

          <div className="flex items-center gap-3">
            <FaSearch className="cursor-pointer" />

            <FaBell className="cursor-pointer" />

            {user?.photoURL ? (
              <img
                src={user.photoURL}
                className="w-8 h-8 rounded-full cursor-pointer"
              />
            ) : (
              <FaUserCircle className="text-2xl cursor-pointer" />
            )}
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
