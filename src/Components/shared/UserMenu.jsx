/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  LayoutDashboard,
  Home,
  Droplet,
  LogOut,
  Sun,
  Moon,
  UserCircle,
} from "lucide-react";
import useAuth from "../../hooks/useAuth";
import useUserRole from "../../hooks/useUserRole/UseUserRole";
import { useTheme } from "../../Context/ThemeProvider";

const ROLE_STYLES = {
  super_admin:
    "bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300",
  admin:
    "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300",
  moderator:
    "bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300",
  donor:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300",
};

/**
 * UserMenu - Uniform h-9 account dropdown with Google avatar fallback,
 * full profile details, role-aware quick links, and Sign Out.
 */
const UserMenu = ({ variant = "public", onAction = () => {} }) => {
  const { user, SignOutUser } = useAuth();
  const { role, roleLoading } = useUserRole();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setImgError(false);
  }, [user?.photoURL]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  if (!user) return null;

  const displayName =
    user.displayName || user.email?.split("@")[0] || "RSWA Member";
  const initial = displayName.charAt(0).toUpperCase();
  const roleKey = role || "donor";
  const roleLabel = roleLoading
    ? "..."
    : role
      ? role.replace("_", " ")
      : "Donor";

  const handleSignOut = async () => {
    setOpen(false);
    onAction();
    try {
      await SignOutUser();
      if (variant === "dashboard") {
        navigate("/signin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  const handleLinkClick = () => {
    setOpen(false);
    onAction();
  };

  return (
    <div ref={menuRef} className="relative">
      {/* Trigger Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-9 items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 pl-1 pr-2 text-left transition-colors hover:bg-slate-100 focus:outline-none dark:border-slate-800/80 dark:bg-slate-800/60 dark:hover:bg-slate-800 sm:pr-2.5"
        title={`Account menu (${displayName})`}
      >
        {user.photoURL && !imgError ? (
          <img
            src={user.photoURL}
            alt={displayName}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-7 w-7 shrink-0 rounded-full object-cover ring-2 ring-emerald-500/25"
          />
        ) : (
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
            {initial}
          </div>
        )}

        <div className="hidden flex-col leading-tight sm:flex">
          <span className="max-w-[110px] truncate text-[11px] font-bold text-slate-800 dark:text-slate-100 md:max-w-[140px]">
            {displayName}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {roleLabel}
          </span>
        </div>

        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200/80 bg-card shadow-xl dark:border-slate-800/80 dark:!bg-slate-900"
        >
          {/* User Info Header */}
          <div className="border-b border-slate-200/60 px-4 py-3 dark:border-slate-800/60">
            <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
              {displayName}
            </div>
            {user.email && (
              <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                {user.email}
              </div>
            )}
            {/* <span
              className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                ROLE_STYLES[roleKey] || ROLE_STYLES.donor
              }`}
            >
              {roleLabel}
            </span> */}
          </div>

          {/* Navigation Links */}
          <div className="p-1.5">
            {/* <Link
              to="/dashboard/profile"
              onClick={handleLinkClick}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <UserCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>My Profile</span>
            </Link> */}
            {variant === "dashboard" ? (
              <>
                {/* <Link
                  to="/dashboard"
                  onClick={handleLinkClick}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <LayoutDashboard className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Dashboard Overview</span>
                </Link> */}
                <Link
                  to="/"
                  onClick={handleLinkClick}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Home className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Main Website</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/dashboard"
                  onClick={handleLinkClick}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <LayoutDashboard className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Dashboard</span>
                </Link>
                {/* <Link
                  to="/blood"
                  onClick={handleLinkClick}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Droplet className="h-4 w-4 text-rose-500" />
                  <span>Virtual Blood Bank</span>
                </Link> */}
              </>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span className="flex items-center gap-2.5">
                {isDark ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-500" />
                )}
                <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
              </span>
              <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {isDark ? "Dark" : "Light"}
              </span>
            </button>
          </div>

          {/* Sign Out */}
          <div className="border-t border-slate-200/60 p-1.5 dark:border-slate-800/60">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
