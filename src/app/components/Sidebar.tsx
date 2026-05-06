"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  FileText, 
  Settings, 
  LogOut, 
  ChevronDown,
  Shield
} from "lucide-react";

interface SidebarProps {
  userName?: string;
}

const Sidebar = ({ userName }: SidebarProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);
  const [isInvoicingOpen, setIsInvoicingOpen] = useState(false);

  const handleLogout = () => {
    document.cookie = "isLoggedIn=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    document.cookie = "userRole=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.clear();
    router.push("/login");
  };

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { label: "Manage Customers", icon: Users, path: "/clients" },
    { label: "Manage Products", icon: Package, path: "/products" },
  ];

  return (
    <aside 
      className={`fixed top-0 left-0 h-full bg-white border-r border-gray-100 z-50 transition-all duration-300 ease-in-out flex flex-col ${isHovered ? 'w-64' : 'w-16'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsInvoicingOpen(false);
      }}
    >
      {/* Brand Logo Area */}
      <div className="h-16 flex items-center px-4 mb-4 shrink-0">
        <div className="bg-cyan-400 p-1.5 rounded text-white font-bold text-xl leading-none flex-shrink-0 min-w-[32px] h-8 flex items-center justify-center">
          IT
        </div>
        {isHovered && (
          <span className="ml-3 text-xl font-bold text-[#1e293b] tracking-tight whitespace-nowrap animate-in fade-in duration-300">
            IT Genisis
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden py-4">
        {isHovered && (
          <p className="px-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 animate-in fade-in">Main Menu</p>
        )}
        
        <nav className="px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => router.push(item.path)}
                className={`w-full flex items-center py-2.5 rounded-xl transition-all relative group ${
                  isActive 
                    ? "bg-blue-50 text-blue-600 shadow-sm" 
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                } ${isHovered ? 'px-4' : 'justify-center'}`}
              >
                {isActive && !isHovered && (
                  <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-blue-600 rounded-r" />
                )}
                <item.icon className={`h-5 w-5 flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                {isHovered && (
                  <span className="ml-3 text-sm font-bold whitespace-nowrap animate-in slide-in-from-left-2 duration-200">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}

          {/* Invoicing with Dropdown matching ss6.PNG */}
          <div className="relative group">
            <button
              onClick={() => isHovered && setIsInvoicingOpen(!isInvoicingOpen)}
              className={`w-full flex items-center py-2.5 rounded-xl transition-all ${
                pathname.startsWith('/invoices') 
                  ? "bg-blue-50 text-blue-600 shadow-sm" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              } ${isHovered ? 'px-4' : 'justify-center'}`}
            >
              <FileText className={`h-5 w-5 flex-shrink-0 ${pathname.startsWith('/invoices') ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
              {isHovered && (
                <>
                  <span className="ml-3 text-sm font-bold whitespace-nowrap flex-1 text-left">Invoicing</span>
                  <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isInvoicingOpen ? 'rotate-180' : ''}`} />
                </>
              )}
            </button>
            {isHovered && isInvoicingOpen && (
              <div className="mt-1 ml-10 space-y-1 animate-in slide-in-from-top-2">
                <button onClick={() => router.push('/invoices')} className="w-full text-left py-2 text-xs font-bold text-gray-500 hover:text-blue-600 transition-colors">List Invoices</button>
                <button onClick={() => router.push('/invoices/create')} className="w-full text-left py-2 text-xs font-bold text-gray-500 hover:text-blue-600 transition-colors">Create New</button>
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Footer Actions */}
      <div className="p-3 border-t border-gray-50 space-y-1">
        <button
          onClick={() => router.push('/settings')}
          className={`w-full flex items-center py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-all ${isHovered ? 'px-4' : 'justify-center'}`}
        >
          <Settings className="h-5 w-5 flex-shrink-0" />
          {isHovered && <span className="ml-3 text-sm font-bold animate-in fade-in">Settings</span>}
        </button>
        <button
          onClick={handleLogout}
          className={`w-full flex items-center py-2.5 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all ${isHovered ? 'px-4' : 'justify-center'}`}
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          {isHovered && <span className="ml-3 text-sm font-bold animate-in fade-in">Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
