import {
  FaBell,
  FaBox,
  FaCheckCircle,
  FaHome,
  FaHourglassHalf,
  FaMotorcycle,
  FaPlus,
  FaReceipt,
  FaTruck,
  FaUserCheck,
  FaUserShield,
  FaUserSlash,
  FaWallet,
} from "react-icons/fa";
import { ROLES } from "./role";

export const getNavItems = () => [
  // =====================================================
  // Common Navigation (All Roles)
  // =====================================================
  {
    to: "/dashboard",
    end: true,
    icon: FaHome,
    label: "Home",
    roles: [ROLES.USER, ROLES.ADMIN, ROLES.RIDER],
  },
  {
    to: "/dashboard/notifications",
    icon: FaBell,
    label: "Notifications",
    roles: [ROLES.USER, ROLES.ADMIN, ROLES.RIDER],
    badge: 3,
  },

  // =====================================================
  // Parcel Management (All Authenticated Users)
  // =====================================================
  {
    to: "/dashboard/send-parcel",
    icon: FaPlus,
    label: "Send Parcel",
    roles: [ROLES.USER, ROLES.ADMIN, ROLES.RIDER],
  },
  {
    to: "/dashboard/my-parcels",
    icon: FaBox,
    label: "My Parcels",
    roles: [ROLES.USER, ROLES.ADMIN, ROLES.RIDER],
  },
  {
    to: "/dashboard/payment-history",
    icon: FaReceipt,
    label: "Payment History",
    roles: [ROLES.USER, ROLES.ADMIN, ROLES.RIDER],
  },

  // =====================================================
  // Rider Navigation
  // =====================================================
  {
    to: "/dashboard/pending-deliveries",
    icon: FaTruck,
    label: "Pending Deliveries",
    roles: [ROLES.RIDER],
  },
  {
    to: "/dashboard/my-deliveries",
    icon: FaMotorcycle,
    label: "My Deliveries",
    roles: [ROLES.RIDER],
  },
  {
    to: "/dashboard/completed-deliveries",
    icon: FaCheckCircle,
    label: "Completed Deliveries",
    roles: [ROLES.RIDER],
  },
  {
    to: "/dashboard/my-earnings",
    icon: FaWallet,
    label: "My Earnings",
    roles: [ROLES.RIDER],
  },

  // =====================================================
  // Admin Navigation
  // =====================================================
  {
    to: "/dashboard/assign-rider",
    icon: FaMotorcycle,
    label: "Assign Rider",
    roles: [ROLES.ADMIN],
  },
  {
    to: "/dashboard/pending-riders",
    icon: FaHourglassHalf,
    label: "Pending Riders",
    roles: [ROLES.ADMIN],
  },
  {
    to: "/dashboard/active-riders",
    icon: FaUserCheck,
    label: "Active Riders",
    roles: [ROLES.ADMIN],
  },
  {
    to: "/dashboard/block-riders",
    icon: FaUserSlash,
    label: "Blocked Riders",
    roles: [ROLES.ADMIN],
  },
  {
    to: "/dashboard/make-admin",
    icon: FaUserShield,
    label: "Make Admin",
    roles: [ROLES.ADMIN],
  },
];
