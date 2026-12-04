/* eslint-disable react/prop-types */
import { Suspense } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import useUserRole from "../../../hooks/useUserRole/UseUserRole";
import DashboardSkeleton from "../../Dashboard/DashboardSkeleton";

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const { roleLoading } = useUserRole();
  const location = useLocation();

  if (loading || roleLoading) {
    return <DashboardSkeleton />;
  }

  if (!user) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  return <Suspense fallback={<DashboardSkeleton />}>{children}</Suspense>;
};

export default PrivateRoute;
