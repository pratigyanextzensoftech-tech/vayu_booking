import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useRole } from "@/hooks/useRole";
import {
  LayoutDashboard, FileText, PenLine, Menu as MenuIcon, Users,
  FileSignature, MessageSquare, Settings, LogOut, ChevronLeft, ChevronRight, PanelLeft,
  ChevronDown, List, PlusCircle, Tag, Gift, MessageCircle, Shield, UserCircle, Database, HardDrive
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import logoImg from "@/assets/logo.png";

type MenuItem = {
  label: string;
  icon: any;
  path: string;
  permission: string;
  children?: { label: string; icon: any; path: string; permission: string }[];
};

const menuItems: MenuItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin", permission: "dashboard" },
  {
    label: "Manage Page", icon: FileText, path: "/admin/pages", permission: "pages",
    children: [
      { label: "All Page List", icon: List, path: "/admin/pages", permission: "pages.list" },
      { label: "Add New Page", icon: PlusCircle, path: "/admin/pages/add", permission: "pages.add" },
    ],
  },
  {
    label: "Manage Blog", icon: PenLine, path: "/admin/blogs", permission: "blogs",
    children: [
      { label: "Blog List", icon: List, path: "/admin/blogs", permission: "blogs.list" },
      { label: "Add Blog", icon: PlusCircle, path: "/admin/blogs/add", permission: "blogs.add" },
      { label: "Blog Sub Category List", icon: Tag, path: "/admin/blog-sub-categories", permission: "blogs.sub_categories" },
      { label: "Add Blog Sub Category", icon: PlusCircle, path: "/admin/blog-sub-categories/add", permission: "blogs.sub_categories.add" },
      { label: "Blog Category List", icon: Tag, path: "/admin/blog-categories", permission: "blogs.categories" },
      { label: "Add Blog Category", icon: PlusCircle, path: "/admin/blog-categories/add", permission: "blogs.categories.add" },
    ],
  },
  {
    label: "Manage Offer", icon: Gift, path: "/admin/offers", permission: "offers",
    children: [
      { label: "Offer List", icon: List, path: "/admin/offers", permission: "offers.list" },
      { label: "Add New Offer", icon: PlusCircle, path: "/admin/offers/add", permission: "offers.add" },
      { label: "Offer Category List", icon: Tag, path: "/admin/offer-categories", permission: "offers.categories" },
      { label: "Add Offer Category", icon: PlusCircle, path: "/admin/offer-categories/add", permission: "offers.categories.add" },
    ],
  },
  {
    label: "Manage Testimonial", icon: MessageCircle, path: "/admin/testimonials", permission: "testimonials",
    children: [
      { label: "Testimonial List", icon: List, path: "/admin/testimonials", permission: "testimonials.list" },
      { label: "Add Testimonial", icon: PlusCircle, path: "/admin/testimonials/add", permission: "testimonials.add" },
    ],
  },
  {
    label: "Manage Menu", icon: MenuIcon, path: "/admin/menus", permission: "menus",
    children: [
      { label: "Menu List", icon: List, path: "/admin/menus", permission: "menus" },
    ],
  },
  { label: "Permissions", icon: Shield, path: "/admin/permissions", permission: "permissions" },
  { label: "Leads", icon: MessageSquare, path: "/admin/leads", permission: "leads" },
  { label: "Signature Forms", icon: FileSignature, path: "/admin/signatures", permission: "signatures" },
  { label: "Bookings", icon: List, path: "/admin/bookings", permission: "bookings" },
  { label: "Referrals", icon: Gift, path: "/admin/referrals", permission: "referrals" },
  { label: "Currency Rates", icon: Tag, path: "/admin/currency-rates", permission: "currency_rates" },
  { label: "Users", icon: Users, path: "/admin/users", permission: "users" },
  {
    label: "Manage Backup", icon: Database, path: "/admin/backup", permission: "backup",
    children: [
      { label: "Database Backup", icon: HardDrive, path: "/admin/backup", permission: "backup.database" },
    ],
  },
  { label: "Settings", icon: Settings, path: "/admin/settings", permission: "settings" },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [openMenus, setOpenMenus] = useState<string[]>(["Blog Management"]);
  const { user, signOut } = useAuth();
  const { role, hasPermission } = useRole();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login");
  };

  const visibleItems = menuItems
    .filter(item => hasPermission(item.permission))
    .map(item => ({
      ...item,
      children: item.children?.filter(child => hasPermission(child.permission)),
    }));

  const isActive = (path: string) => {
    if (path === "/admin") return location.pathname === "/admin" || location.pathname === "/admin/dashboard";
    return location.pathname === path;
  };

  const isParentActive = (item: MenuItem) => {
    if (!item.children) return false;
    return item.children.some(c => location.pathname === c.path) || location.pathname.startsWith(item.path);
  };

  const toggleMenu = (label: string) => {
    setOpenMenus(prev => prev.includes(label) ? [] : [label]);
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
          {visibleItems.map((item) => {
            const { label, icon: Icon, path, children } = item;
            const hasChildren = children && children.length > 0;
            const isOpen = openMenus.includes(label);
            const parentActive = isParentActive(item);

            if (hasChildren) {
              return (
                <div key={label}>
                  <button
                    onClick={() => collapsed ? navigate(path) : toggleMenu(label)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 border-l-[3px] ${
                      parentActive
                        ? "bg-white/20 text-white shadow-sm border-white"
                        : "text-white/70 border-transparent hover:bg-white/15 hover:text-white hover:border-white"
                    }`}
                    title={collapsed ? label : undefined}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && (
                      <>
                        <span className="flex-1 text-left">{label}</span>
                        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                      </>
                    )}
                  </button>
                  {!collapsed && isOpen && (
                    <div className="ml-4 mt-1 space-y-0.5 border-l border-white/15 pl-3">
                      {children.map((child) => (
                        <button
                          key={child.path}
                          onClick={() => navigate(child.path)}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                            isActive(child.path)
                              ? "bg-white/20 text-white"
                              : "text-white/60 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <child.icon className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>{child.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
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
            );
          })}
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
        <header className="sticky top-0 z-40 h-14 bg-card border-b border-border flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-muted transition-colors lg:hidden">
              <PanelLeft className="w-5 h-5 text-muted-foreground" />
            </button>
            <h2 className="text-sm font-semibold text-foreground capitalize">
              {menuItems.find(m => isActive(m.path) || (m.children?.some(c => isActive(c.path))))?.label ?? "Admin"}
            </h2>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-3 outline-none cursor-pointer">
              <span className="text-xs text-muted-foreground hidden sm:block">{user?.email}</span>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => navigate("/admin/my-profile")} className="cursor-pointer gap-2">
                <UserCircle className="w-4 h-4" /> My Profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer gap-2 text-destructive focus:text-destructive">
                <LogOut className="w-4 h-4" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
