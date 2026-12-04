import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import logo from "../assets/logo.png";
import { navigation } from "../constants";
import useAuth from "../hooks/useAuth";
import useUserRole from "../hooks/useUserRole/UseUserRole";
import ThemeToggle from "../Components/shared/ThemeToggle";
import UserMenu from "../Components/shared/UserMenu";

function BsNavbar() {
  const { user, loading: authLoading } = useAuth();
  const [expanded, setExpanded] = useState(false);

  const closeMenu = () => setExpanded(false);

  return (
    <Navbar
      sticky="top"
      expand="md"
      expanded={expanded}
      onToggle={(isExpanded) => setExpanded(isExpanded)}
      className="border-b border-slate-200/70 bg-card/95 py-2 shadow-sm backdrop-blur-md transition-colors duration-200 dark:border-slate-800/80 dark:!bg-slate-900/95"
    >
      <Container>
        {/* Brand Logo & Name */}
        <Navbar.Brand
          as={Link}
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5 no-underline"
        >
          <img
            src={logo}
            alt="RSWA Logo"
            className="h-16 w-16 object-cover transition-transform hover:scale-105"
          />
          {/* <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">
            RSWA
          </span> */}
        </Navbar.Brand>

        {/* Mobile Toggle Button */}
        <div className="flex items-center gap-2 md:hidden">
          <Navbar.Toggle aria-controls="rswa-navbar-nav" />
        </div>

        {/* Navigation Content */}
        <Navbar.Collapse id="rswa-navbar-nav">
          <Nav className="mx-auto my-2 flex gap-1 md:my-0">
            {navigation.map((item) => (
              <NavLink
                key={item.id}
                to={item.url}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium capitalize no-underline transition-all ${
                    isActive
                      ? "bg-emerald-50/80 font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                      : "text-slate-700 hover:bg-slate-50 hover:text-emerald-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-emerald-400"
                  }`
                }
              >
                {item.title}
              </NavLink>
            ))}

          </Nav>

          {/* User Auth Buttons / Profile & Theme Toggle */}
          <div className="flex items-center justify-end gap-2 pt-2 md:pt-0">
            {authLoading ? (
              <div className="h-9 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
            ) : user ? (
              <UserMenu variant="public" onAction={closeMenu} />
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Link
                    to="/signin"
                    onClick={closeMenu}
                    className="flex h-9 items-center rounded-full border border-emerald-600 px-4 text-xs font-semibold text-emerald-600 no-underline transition-all hover:bg-emerald-50 dark:border-emerald-500 dark:text-emerald-400 dark:hover:bg-emerald-950/50"
                  >
                    Sign In
                  </Link>
                  {/* <Link
                    to="/signup"
                    onClick={closeMenu}
                    className="flex h-9 items-center rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white no-underline transition-all hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                  >
                    Register
                  </Link> */}
                </div>
                <ThemeToggle className="h-9 w-9" />
              </>
            )}
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default BsNavbar;
