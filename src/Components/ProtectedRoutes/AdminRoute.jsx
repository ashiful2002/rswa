import { Suspense } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useUserRole from "../../hooks/useUserRole/UseUserRole";
import useAuth from "../../hooks/useAuth";
import DashboardSkeleton from "../Dashboard/DashboardSkeleton";

const AdminRoute = ({ children, allowModerator = true }) => {
  const { user, loading } = useAuth();
  const { role, roleLoading } = useUserRole();
  const location = useLocation();

  if (loading || roleLoading) {
    return <DashboardSkeleton />;
  }

  if (!user) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  const isAllowed =
    role === "super_admin" ||
    role === "admin" ||
    (allowModerator && role === "moderator");

  if (!isAllowed) {
    return <Navigate to="/forbidden" state={{ from: location }} replace />;
  }

  return <Suspense fallback={<DashboardSkeleton />}>{children}</Suspense>;
};

export default AdminRoute;
