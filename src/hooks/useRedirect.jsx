import { useLocation, useNavigate } from "react-router-dom";
import useUserRole from "./useUserRole/UseUserRole";

const isStaffRole = (role) =>
  role === "super_admin" || role === "admin" || role === "moderator";

const resolveTargetPath = (fromPathname, activeRole) => {
  const isStaff = isStaffRole(activeRole);
  const defaultPath = "/dashboard";

  let target = fromPathname;
  if (target === "/birthday-card") {
    target = "/dashboard/birthday-card";
  }

  // Prevent non-staff (donors) from being sent to staff-only sub-routes
  if (target && target.startsWith("/dashboard/") && !isStaff) {
    target = "/dashboard";
  }

  // Avoid redirecting back to auth/error pages
  if (
    !target ||
    target === "/signin" ||
    target === "/signup" ||
    target === "/forbidden"
  ) {
    target = defaultPath;
  }

  return target;
};

const useRedirect = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { role: hookRole } = useUserRole();

  const redirect = (delay = 0, customRole) => {
    const activeRole = customRole || hookRole;
    const target = resolveTargetPath(location.state?.from?.pathname, activeRole);

    if (delay > 0) {
      setTimeout(() => navigate(target, { replace: true }), delay);
    } else {
      navigate(target, { replace: true });
    }
  };

  const from = resolveTargetPath(location.state?.from?.pathname, hookRole);

  return { from, redirect };
};

export default useRedirect;
