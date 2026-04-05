import React from "react";
import { Lock } from "lucide-react";
import { useStore } from "../../../store/useStore";
import type { UserRole } from "../../../types";

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  fallback?: React.ReactNode;
  mode?: "hide" | "disable" | "lock";
}

/**
 * RoleGuard component to restrict access to UI elements based on user role.
 * 
 * @param allowedRoles - List of roles that can see the content. Defaults to ['admin'].
 * @param mode - How to handle unauthorized access. 
 *               'hide' (default): completely removes from DOM.
 *               'disable': keeps in DOM but adds disabled attribute and styles.
 *               'lock': shows a lock icon overlay or notice.
 */
const RoleGuard: React.FC<RoleGuardProps> = ({ 
  children, 
  allowedRoles = ["admin"], 
  fallback,
  mode = "hide" 
}) => {
  const { role } = useStore();
  const isAllowed = allowedRoles.includes(role);

  if (isAllowed) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  if (mode === "hide") {
    return null;
  }

  if (mode === "lock") {
    return (
      <div className="relative group cursor-not-allowed">
        <div className="pointer-events-none opacity-40 blur-[1px] grayscale">
          {children}
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-background/20 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
          <div className="flex flex-col items-center gap-1.5 rounded-lg bg-card/90 p-3 shadow-xl border border-border">
            <Lock className="h-4 w-4 text-secondary" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Admin Only</span>
          </div>
        </div>
      </div>
    );
  }

  // mode === 'disable' is handled by wrapping children or passing a disabled prop if possible,
  // but as a generic wrapper, we'll just dim it and prevent clicks.
  return (
    <div className="pointer-events-none opacity-50 grayscale select-none">
      {children}
    </div>
  );
};

export default RoleGuard;
