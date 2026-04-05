import React from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard, CreditCard, TrendingUp, X, PlusCircle,
  Shield, Eye, ChevronLeft, ChevronRight, Handshake, Leaf,
} from "lucide-react";
import { useStore } from "../../../store/useStore";
import RoleGuard from "../../common/RoleGuard";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/transactions", icon: CreditCard, label: "Transactions" },
  { to: "/insights", icon: TrendingUp, label: "Insights" },
  { to: "/ledger", icon: Handshake, label: "Ledger" },
];

const Sidebar: React.FC<SidebarProps> = ({
  isOpen, onClose, isCollapsed, onToggleCollapse,
}) => {
  const { role, setRole } = useStore();

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{
          width: isCollapsed ? 72 : 240,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 30,
        }}
        className={[
          "fixed left-0 top-0 z-30 flex h-full flex-col",
          "border-r border-border bg-card",
          "overflow-hidden",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "lg:static lg:translate-x-0 lg:overflow-visible",
        ].join(" ")}
      >
        {/* Desktop Toggle Handle - Sits on the border */}
        <button
          onClick={onToggleCollapse}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden lg:flex absolute z-50 items-center justify-center rounded-full transition-all duration-300 shadow-sm border border-border bg-card hover:bg-emerald-50 hover:text-emerald-500 hover:border-emerald-500/50 h-8 w-8 -right-4 top-1/2 -translate-y-1/2"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>

        <div className={`flex h-16 flex-shrink-0 items-center justify-between border-b border-border px-3 ${isCollapsed ? "self-center" : "self-auto"}`}>
          {/* Left: leaf icon + app name */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-500 shadow-sm shadow-emerald-500/30">
              <Leaf className="h-5 w-5 text-white" />
            </div>
            <AnimatePresence mode="wait">
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="text-lg font-bold tracking-tight text-foreground whitespace-nowrap overflow-hidden"
                >
                  Leaf<span className="text-emerald-500">Ledger</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Close Button only in header */}
          <button
            onClick={onClose}
            className="flex items-center justify-center rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ── Navigation ────────────────────────────────────── */}
        <nav className={[
          "flex-1 py-4 space-y-0.5",
          isCollapsed ? "overflow-visible px-0" : "overflow-y-auto px-2"
        ].join(" ")}>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => window.innerWidth < 1024 && onClose()}
              className={({ isActive }) => [
                "group relative flex items-center transition-all duration-200 py-2.5 text-sm font-medium",
                isCollapsed
                  ? "w-full justify-center"
                  : "gap-3 px-4 mx-2 rounded-xl",
                isActive
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              ].join(" ")}
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-[18px] w-[18px] flex-shrink-0" />
                  <AnimatePresence mode="wait">
                    {!isCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.2 }}
                        className="whitespace-nowrap overflow-hidden"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isCollapsed && (
                    <span className="pointer-events-none absolute left-full z-50 ml-3 hidden rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background opacity-0 shadow-lg transition-opacity group-hover:opacity-100 lg:block whitespace-nowrap">
                      {label}
                    </span>
                  )}
                  {/* Active Indicator on the right "line" */}
                  {isActive && (
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-emerald-500" />
                  )}
                </>
              )}
            </NavLink>
          ))}

          <RoleGuard>
            <NavLink
              to="/add-expense"
              onClick={() => window.innerWidth < 1024 && onClose()}
              className={({ isActive }) => [
                "group relative flex items-center transition-all duration-200 py-2.5 text-sm font-medium",
                isCollapsed
                  ? "w-full justify-center"
                  : "gap-3 px-4 mx-2 rounded-xl",
                isActive
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              ].join(" ")}
            >
              {({ isActive }) => (
                <>
                  <PlusCircle className="h-[18px] w-[18px] flex-shrink-0" />
                  <AnimatePresence mode="wait">
                    {!isCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.2 }}
                        className="whitespace-nowrap overflow-hidden"
                      >
                        Add / Budget
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {isCollapsed && (
                    <span className="pointer-events-none absolute left-full z-50 ml-3 hidden rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background opacity-0 shadow-lg transition-opacity group-hover:opacity-100 lg:block whitespace-nowrap">
                      Add / Budget
                    </span>
                  )}
                  {isActive && (
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-emerald-500" />
                  )}
                </>
              )}
            </NavLink>
          </RoleGuard>
        </nav>

        {/* ── Access Control (Bottom) ──────────────────────── */}
        <div className="border-t border-border mt-auto">
          <AnimatePresence mode="wait">
            {!isCollapsed ? (
              <motion.div
                key="expanded-access"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden p-4 space-y-3"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground px-1">
                  Access Control
                </p>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-accent p-1.5">
                  <button
                    onClick={() => setRole("admin")}
                    className={[
                      "flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-semibold uppercase tracking-wide transition-all duration-200",
                      role === "admin"
                        ? "bg-card text-primary shadow-sm ring-1 ring-border"
                        : "text-muted-foreground hover:text-foreground",
                    ].join(" ")}
                  >
                    <Shield className="h-3.5 w-3.5" /> Admin
                  </button>
                  <button
                    onClick={() => setRole("viewer")}
                    className={[
                      "flex items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-semibold uppercase tracking-wide transition-all duration-200",
                      role === "viewer"
                        ? "bg-card text-muted-foreground shadow-sm ring-1 ring-border"
                        : "text-muted-foreground hover:text-foreground",
                    ].join(" ")}
                  >
                    <Eye className="h-3.5 w-3.5" /> Viewer
                  </button>
                </div>
                <p className={[
                  "rounded-lg px-3 py-2 text-[11px] leading-relaxed border",
                  role === "admin"
                    ? "bg-primary/5 text-primary border-primary/20"
                    : "bg-accent text-muted-foreground border-border",
                ].join(" ")}>
                  {role === "admin"
                    ? "Full access: add, edit & delete."
                    : "Read-only. Switch to Admin to manage data."}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="collapsed-access"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-3 flex flex-col items-center"
              >
                <button
                  onClick={() => setRole(role === "admin" ? "viewer" : "admin")}
                  title={`${role === "admin" ? "Admin" : "Viewer"} — click to switch`}
                  className={[
                    "group relative rounded-lg p-2 transition-colors",
                    role === "admin" ? "text-primary hover:bg-primary/10" : "text-muted-foreground hover:bg-accent",
                  ].join(" ")}
                >
                  {role === "admin" ? <Shield className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  <span className="pointer-events-none absolute left-full z-50 ml-3 hidden rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background opacity-0 shadow-lg transition-opacity group-hover:opacity-100 lg:block whitespace-nowrap">
                    {role === "admin" ? "Admin mode" : "Viewer mode"}
                  </span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
