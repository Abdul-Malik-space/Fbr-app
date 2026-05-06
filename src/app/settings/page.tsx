"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  User, 
  Building, 
  Shield, 
  Save, 
  Loader2,
  Bell,
  Globe,
  Mail,
  Lock,
  ChevronDown
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import ProfileDrawer from "../components/ProfileDrawer";

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [userName, setUserName] = useState("User");
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);

  // Profile State
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    role: "Administrator"
  });

  // Company Settings State
  const [company, setCompany] = useState({
    companyName: "",
    ntn: "",
    address: "",
    website: "",
    phone: "",
    email: ""
  });

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    
    fetchSettings();

    const email = localStorage.getItem("userEmail") || "";
    const name = localStorage.getItem("userName") || "User";
    
    setProfile({ name, email, role: "Administrator" });
    setUserName(name);
  }, [router]);

  const fetchSettings = async () => {
    const res = await fetch("/api/settings", { cache: 'no-store' });
    const data = await res.json();
    setCompany(data);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // 1. Save Company Settings to API
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(company),
      });
      
      // 2. Save Personal Info to Local Storage
      localStorage.setItem("userName", profile.name);
      setUserName(profile.name);

      if (res.ok) {
        alert("Settings saved successfully!");
        window.location.reload(); // Reload to apply new name everywhere
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden relative ml-16">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-40">
           <div className="flex flex-col">
              <h1 className="text-xl font-bold text-gray-900 font-bold">Settings</h1>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">System Configuration</p>
           </div>
          
          <div className="flex items-center gap-3">
             <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1.5 rounded-xl transition-all" onClick={() => setIsProfileDrawerOpen(true)}>
                <div className="h-8 w-8 bg-gray-100 rounded-full overflow-hidden flex items-center justify-center border border-gray-200">
                   <img src={`https://ui-avatars.com/api/?name=${userName}&background=random`} alt="Avatar" className="h-full w-full object-cover" />
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
             </div>

             <button 
                onClick={handleSave}
                disabled={isSaving}
                className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-md active:scale-95 font-bold"
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> Save Changes</>}
              </button>
          </div>
        </header>

        <ProfileDrawer 
          isOpen={isProfileDrawerOpen} 
          onClose={() => setIsProfileDrawerOpen(false)} 
          userName={userName} 
        />

        {/* Content */}
        <main className="flex-1 overflow-auto p-8 z-0 text-slate-900">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-8">
             
             {/* Left: Navigation Tabs */}
             <div className="w-full md:w-64 shrink-0 space-y-2 font-bold">
                {[
                  { id: "profile", label: "My Profile", icon: User },
                  { id: "company", label: "Company Info", icon: Building },
                  { id: "notifications", label: "Notifications", icon: Bell },
                  { id: "security", label: "Security", icon: Shield }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                      activeTab === tab.id 
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-100" 
                        : "text-gray-500 hover:bg-white hover:text-gray-900 border border-transparent hover:border-gray-200"
                    }`}
                  >
                    <tab.icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                ))}
             </div>

             {/* Right: Tab Content */}
             <div className="flex-1">
                <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-8 min-h-[500px]">
                   
                   {activeTab === "profile" && (
                     <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div>
                           <h2 className="text-xl font-bold text-gray-900 mb-1 font-bold">Personal Information</h2>
                           <p className="text-xs text-gray-400 font-bold">Update your personal details and how others see you.</p>
                        </div>

                        <div className="flex flex-col items-center py-6 border-y border-gray-50">
                           <div className="h-24 w-24 bg-gray-100 rounded-3xl overflow-hidden mb-4 border-4 border-white shadow-md">
                              <img src={`https://ui-avatars.com/api/?name=${userName}&background=random&size=128`} alt="Avatar" className="h-full w-full object-cover" />
                           </div>
                           <button className="text-xs font-bold text-blue-600 hover:underline">Change Photo</button>
                        </div>

                        <div className="grid grid-cols-1 gap-6 font-bold">
                           <div>
                              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-2">Full Name</label>
                              <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input 
                                  type="text" 
                                  value={profile.name}
                                  onChange={(e) => setProfile({...profile, name: e.target.value})}
                                  className="w-full pl-12 pr-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold"
                                />
                              </div>
                           </div>
                           <div>
                              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-2">Email Address</label>
                              <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input 
                                  type="email" 
                                  value={profile.email}
                                  disabled
                                  className="w-full pl-12 pr-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-sm text-gray-500 font-bold cursor-not-allowed"
                                />
                              </div>
                           </div>
                        </div>
                     </div>
                   )}

                   {activeTab === "company" && (
                     <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div>
                           <h2 className="text-xl font-bold text-gray-900 mb-1 font-bold font-bold">Company Profile</h2>
                           <p className="text-xs text-gray-400 font-bold font-bold">Configure details that will appear on your professional invoices.</p>
                        </div>

                        <div className="grid grid-cols-1 gap-6 font-bold">
                           <div>
                              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-2 font-bold font-bold">Company Name</label>
                              <div className="relative font-bold font-bold">
                                <Building className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 font-bold font-bold font-bold" />
                                <input 
                                  type="text" 
                                  value={company.companyName}
                                  onChange={(e) => setCompany({...company, companyName: e.target.value})}
                                  className="w-full pl-12 pr-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold font-bold font-bold"
                                />
                              </div>
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-bold">
                              <div>
                                 <label className="block text-[11px] font-bold text-gray-500 uppercase mb-2 font-bold">NTN Number</label>
                                 <input 
                                    type="text" 
                                    value={company.ntn}
                                    onChange={(e) => setCompany({...company, ntn: e.target.value})}
                                    className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold font-bold"
                                 />
                              </div>
                              <div>
                                 <label className="block text-[11px] font-bold text-gray-500 uppercase mb-2 font-bold">Phone</label>
                                 <input 
                                    type="text" 
                                    value={company.phone}
                                    onChange={(e) => setCompany({...company, phone: e.target.value})}
                                    className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold font-bold"
                                 />
                              </div>
                           </div>
                           <div>
                              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-2 font-bold">Business Address</label>
                              <textarea 
                                value={company.address}
                                onChange={(e) => setCompany({...company, address: e.target.value})}
                                className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold h-24 resize-none font-bold"
                              ></textarea>
                           </div>
                        </div>
                     </div>
                   )}

                   {activeTab === "security" && (
                     <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div>
                           <h2 className="text-xl font-bold text-gray-900 mb-1 font-bold">Security & Password</h2>
                           <p className="text-xs text-gray-400 font-bold">Keep your account safe by updating your credentials.</p>
                        </div>

                        <div className="space-y-6">
                           <div>
                              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-2">Current Password</label>
                              <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input 
                                  type="password" 
                                  placeholder="••••••••"
                                  className="w-full pl-12 pr-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold"
                                />
                              </div>
                           </div>
                           <div>
                              <label className="block text-[11px] font-bold text-gray-500 uppercase mb-2">New Password</label>
                              <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input 
                                  type="password" 
                                  placeholder="••••••••"
                                  className="w-full pl-12 pr-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold"
                                />
                              </div>
                           </div>
                        </div>
                     </div>
                   )}

                   {activeTab === "notifications" && (
                     <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div>
                           <h2 className="text-xl font-bold text-gray-900 mb-1 font-bold">Notification Preferences</h2>
                           <p className="text-xs text-gray-400 font-bold">Control how you receive alerts and updates.</p>
                        </div>
                        
                        <div className="space-y-4">
                           {[
                             { label: "Email Notifications", desc: "Receive weekly revenue summaries." },
                             { label: "Invoice Overdue Alerts", desc: "Get notified when a client is late on payment." },
                             { label: "System Updates", desc: "New features and platform improvements." }
                           ].map((item, i) => (
                             <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <div>
                                   <p className="text-sm font-bold text-gray-800">{item.label}</p>
                                   <p className="text-[10px] text-gray-400 font-bold">{item.desc}</p>
                                </div>
                                <div className="w-10 h-6 bg-blue-600 rounded-full flex items-center px-1">
                                   <div className="h-4 w-4 bg-white rounded-full ml-auto" />
                                </div>
                             </div>
                           ))}
                        </div>
                     </div>
                   )}

                </div>
             </div>

          </div>
        </main>
      </div>

      <div className="fixed bottom-4 left-20 text-[9px] text-gray-400 font-bold z-10 pointer-events-none uppercase tracking-tighter opacity-70 font-bold">
         Copyright &copy; 2026 <span className="text-cyan-500 font-extrabold font-bold">IT Genisis</span>
      </div>
    </div>
  );
}
