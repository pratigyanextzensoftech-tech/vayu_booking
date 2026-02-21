import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useRole } from "@/hooks/useRole";
import {
  LayoutDashboard, FileText, PenLine, Menu as MenuIcon, Users,
  FileSignature, MessageSquare, Settings, LogOut, ChevronLeft, ChevronRight, PanelLeft
} from "lucide-react";
import logoImg from "@/assets/logo.png";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin", permission: "dashboard" },
  { label: "Pages", icon: FileText, path: "/admin/pages", permission: "pages" },
  { label: "Blogs", icon: PenLine, path: "/admin/blogs", permission: "blogs" },
  { label: "Menus", icon: MenuIcon, path: "/admin/menus", permission: "menus" },
  { label: "Leads", icon: MessageSquare, path: "/admin/leads", permission: "leads" },
  { label: "Signature Forms", icon: FileSignature, path: "/admin/signatures", permission: "signatures" },
  { label: "Users", icon: Users, path: "/admin/users", permission: "users" },
  { label: "Settings", icon: Settings, path: "/admin/settings", permission: "settings" },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, signOut } = useAuth();
  const { role, hasPermission } = useRole();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login");
  };

  const visibleItems = menuItems.filter(item => hasPermission(item.permission));

  const isActive = (path: string) => {
    if (path === "/admin") return location.pathname === "/admin" || location.pathname === "/admin/dashboard";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full z-50 flex flex-col transition-all duration-300 bg-brand-gradient text-white ${
          collapsed ? "w-16" : "w-60"
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-3 border-b border-white/10">
          {!collapsed && (
            <img src={logoImg} alt="Logo" className="h-8 w-auto object-contain brightness-0 invert" />
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors mx-auto"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {visibleItems.map(({ label, icon: Icon, path }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 border-l-[3px] ${
                isActive(path)
                  ? "bg-white/20 text-white shadow-sm border-white"
                  : "text-white/70 border-transparent hover:bg-white/15 hover:text-white hover:border-white"
              }`}
              title={collapsed ? label : undefined}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{label}</span>}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-2 py-3 border-t border-white/10">
          {!collapsed && (
            <div className="px-3 mb-2">
              <p className="text-xs text-white/60 truncate">{user?.email}</p>
              <p className="text-[10px] text-white/40 capitalize">{role ?? "..."}</p>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-all"
            title={collapsed ? "Sign Out" : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className={`flex-1 transition-all duration-300 ${collapsed ? "ml-16" : "ml-60"}`}>
        {/* Top header */}
        <header className="sticky top-0 z-40 h-14 bg-card border-b border-border flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-muted transition-colors lg:hidden">
              <PanelLeft className="w-5 h-5 text-muted-foreground" />
            </button>
            <h2 className="text-sm font-semibold text-foreground capitalize">
              {menuItems.find(m => isActive(m.path))?.label ?? "Admin"}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground hidden sm:block">{user?.email}</span>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
              {user?.email?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
