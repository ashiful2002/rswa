import { Suspense } from "react";
import useUserRole from "../../../hooks/useUserRole/UseUserRole";
import DashboardSkeleton from "../../../Components/Dashboard/DashboardSkeleton";
import DashboardStat from "../DashBoardStat/DashboardStat";
import DonorDashboard from "./DonorDashboard";

const DonorDashboardSwitch = () => {
  const { role, roleLoading } = useUserRole();

  if (roleLoading) {
    return <DashboardSkeleton />;
  }

  const isStaff =
    role === "super_admin" || role === "admin" || role === "moderator";

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      {isStaff ? <DashboardStat /> : <DonorDashboard />}
    </Suspense>
  );
};

export default DonorDashboardSwitch;
