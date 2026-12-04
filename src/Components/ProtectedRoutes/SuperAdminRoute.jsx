import { Suspense } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useUserRole from "../../hooks/useUserRole/UseUserRole";
import useAuth from "../../hooks/useAuth";
import DashboardSkeleton from "../Dashboard/DashboardSkeleton";

/**
 * Route protection wrapper for features restricted strictly to Super Admins.
 * Allows role: 'super_admin'
 */
const SuperAdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const { role, roleLoading } = useUserRole();
  const location = useLocation();

  if (loading || roleLoading) {
    return <DashboardSkeleton />;
  }

  // Not logged in -> redirect to signin with return location
  if (!user) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  // Strict super_admin check
  if (role !== "super_admin") {
    return <Navigate to="/forbidden" state={{ from: location }} replace />;
  }

  return <Suspense fallback={<DashboardSkeleton />}>{children}</Suspense>;
};

export default SuperAdminRoute;
