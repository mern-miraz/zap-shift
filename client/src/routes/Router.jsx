import { createBrowserRouter } from "react-router";
import AuthLayouts from "../layouts/AuthLayouts";
import DashboardLayout from "../layouts/DashboardLayout ";
import RootLayout from "../layouts/RootLayout";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Coverage from "../pages/coverage/Coverage";
import MakeAdmin from "../pages/dashboard/admin/MakeAdmin";
import CompletedDeliveries from "../pages/dashboard/completedDelivery/CompletedDeliveries";
import DashboardHome from "../pages/dashboard/DashboardHome";
import MyDeliveries from "../pages/dashboard/myDeliveries/MyDeliveries";
import MyEarnings from "../pages/dashboard/myEarnings/MyEarnings";
import MyParcel from "../pages/dashboard/MyParcel";
import Payment from "../pages/dashboard/payment/Payment";
import PaymentHistory from "../pages/dashboard/paymentHistory/PaymentHistory";
import PendingDeliveries from "../pages/dashboard/pendingDeliveries/PendingDeliveries";
import ActiveRiders from "../pages/dashboard/riders/ActiveRiders";
import AssignRider from "../pages/dashboard/riders/AssignRider";
import BlockRiders from "../pages/dashboard/riders/BlockRiders";
import PendingRiders from "../pages/dashboard/riders/PendingRiders";
import SendParcelDashboard from "../pages/dashboard/sendParcelDashboard/SendParcelDashboard";
import ErrorPage from "../pages/error/ErrorPage";
import Forbidden from "../pages/error/Forbidden";
import Home from "../pages/home/Home";
import BeARider from "../pages/rider/BeARider";
import SendParcel from "../pages/sendParcel/SendParcel";
import Tracking from "../pages/tracking/Tracking";
import AdminRouter from "./AdminRouter";
import PrivateRouter from "./PrivateRouter";
import PublicRoute from "./PublicRoute";
import RiderRouter from "./RiderRouter";
export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      // =====================================================
      // Public Routes (Root Layout)
      // =====================================================
      {
        path: "/",
        Component: RootLayout,
        children: [
          {
            index: true,
            Component: Home,
          },
          {
            path: "coverage",
            Component: Coverage,
          },
          {
            path: "forbidden",
            Component: Forbidden,
          },
          {
            path: "tracking",
            Component: Tracking,
          },

          // =====================================================
          // Protected User Routes
          // =====================================================
          {
            path: "send-parcel",
            element: (
              <PrivateRouter>
                <SendParcel />
              </PrivateRouter>
            ),
            loader: () => fetch("/data/warehouses.json"),
          },
          {
            path: "be-a-rider",
            element: (
              <PrivateRouter>
                <BeARider />
              </PrivateRouter>
            ),
          },
        ],
      },

      // =====================================================
      // Authentication Routes
      // =====================================================
      {
        path: "/",
        Component: AuthLayouts,
        children: [
          {
            path: "login",
            element: (
              <PublicRoute>
                <Login />
              </PublicRoute>
            ),
          },
          {
            path: "register",
            element: (
              <PublicRoute>
                <Register />
              </PublicRoute>
            ),
          },
        ],
      },

      // =====================================================
      // Dashboard Routes (Private)
      // =====================================================
      {
        path: "dashboard",
        element: (
          <PrivateRouter>
            <DashboardLayout />
          </PrivateRouter>
        ),
        children: [
          // =====================================================
          // Common Dashboard Routes (User + Admin)
          // =====================================================
          {
            path: "",
            Component: DashboardHome,
          },
          {
            path: "send-parcel",
            element: <SendParcelDashboard />,
            loader: () => fetch("/data/warehouses.json"),
          },
          {
            path: "my-parcels",
            Component: MyParcel,
          },
          {
            path: "payment/:parcelId",
            Component: Payment,
          },
          {
            path: "payment-history",
            Component: PaymentHistory,
          },

          // =====================================================
          // Rider Routes
          // =====================================================
          {
            element: <RiderRouter />,
            children: [
              {
                path: "pending-deliveries",
                Component: PendingDeliveries,
              },
              {
                path: "my-deliveries",
                Component: MyDeliveries,
              },
              {
                path: "completed-deliveries",
                Component: CompletedDeliveries,
              },
              {
                path: "my-earnings",
                Component: MyEarnings,
              },
            ],
          },

          // =====================================================
          // Admin Routes
          // =====================================================
          {
            element: <AdminRouter />,
            children: [
              {
                path: "assign-rider",
                Component: AssignRider,
              },
              {
                path: "pending-riders",
                Component: PendingRiders,
              },
              {
                path: "active-riders",
                Component: ActiveRiders,
              },
              {
                path: "block-riders",
                Component: BlockRiders,
              },
              {
                path: "make-admin",
                Component: MakeAdmin,
              },

              // Future
              // {
              //   path: "all-parcels",
              //   Component: AllParcels,
              // },
              // {
              //   path: "all-users",
              //   Component: AllUsers,
              // },
              // {
              //   path: "analytics",
              //   Component: Analytics,
              // },
            ],
          },
        ],
      },
    ],
  },
]);
