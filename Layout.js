
import React from "react"; // Added React import
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, Package, Search, GitMerge, Leaf, Menu } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button"; // Added Button import

// Assuming 'base44' is a globally available object or imported elsewhere
// If 'base44' is not globally available, you would need to import it like:
// import * as base44 from "@/lib/base44"; // Example path

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: Home,
  },
  {
    title: "Create Return",
    url: createPageUrl("CreateReturn"),
    icon: Package,
  },
  {
    title: "Find Products",
    url: createPageUrl("FindProducts"),
    icon: Search,
  },
  {
    title: "Matches",
    url: createPageUrl("Matches"),
    icon: GitMerge,
  },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    // Check if base44 and base44.auth exist before calling
    if (typeof base44 !== 'undefined' && base44.auth && typeof base44.auth.me === 'function') {
      base44.auth.me().then(setUser).catch(() => {});
    } else {
        // console.warn("base44.auth.me() is not available. User authentication will not function.");
    }
  }, []);

  const handleLogout = () => {
    // Check if base44 and base44.auth exist before calling
    if (typeof base44 !== 'undefined' && base44.auth && typeof base44.auth.logout === 'function') {
      base44.auth.logout();
    } else {
        // console.warn("base44.auth.logout() is not available. Logout will not function.");
    }
  };

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --primary: 142 71% 45%;
          --primary-foreground: 0 0% 100%;
          --secondary: 210 40% 96%;
          --secondary-foreground: 222 47% 11%;
        }
      `}</style>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-emerald-50 via-white to-green-50">
        <Sidebar className="border-r border-emerald-100/50 backdrop-blur-sm bg-white/80">
          <SidebarHeader className="border-b border-emerald-100/50 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900 text-lg">EcoReturn</h2>
                <p className="text-xs text-emerald-600 font-medium">Smart Return Matching</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`group hover:bg-emerald-50 hover:text-emerald-700 transition-all duration-200 rounded-xl mb-1 ${
                          location.pathname === item.url ? 'bg-emerald-50 text-emerald-700 shadow-sm' : ''
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-emerald-100/50 p-4 space-y-4"> {/* Changed class here */}
            <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Leaf className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-semibold text-emerald-900">Impact Today</span>
              </div>
              <p className="text-2xl font-bold text-emerald-700">12.3 kg</p>
              <p className="text-xs text-gray-600">CO₂ saved</p>
            </div>

            {user && (
              <div className="border-t border-emerald-100 pt-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-full flex items-center justify-center shadow-md">
                    <span className="text-white font-bold text-sm">
                      {user.full_name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{user.full_name || 'User'}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                </div>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  size="sm"
                  className="w-full hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                >
                  Logout
                </Button>
              </div>
            )}
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white/60 backdrop-blur-md border-b border-emerald-100/50 px-6 py-4 md:hidden sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-emerald-50 p-2 rounded-lg transition-cgitolors duration-200">
                <Menu className="w-5 h-5" />
              </SidebarTrigger>
              <div className="flex items-center gap-2">
                <Leaf className="w-5 h-5 text-emerald-600" />
                <h1 className="text-lg font-bold text-gray-900">EcoReturn</h1>
              </div>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
