"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Settings, 
  LogOut, 
  ChevronDown,
  Loader2
} from "lucide-react";

export default function AddCustomerPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newClient, setNewClient] = useState({
    ntnCnic: "",
    stRegType: "UNREGISTERED",
    name: "",
    atlStatus: "FILER",
    phone: "",
    email: "",
    address: "",
    destination: "SINDH",
    status: "ACTIVE"
  });

  const [isBasicInfoOpen, setIsBasicInfoOpen] = useState(true);
  const [isAddressInfoOpen, setIsAddressInfoOpen] = useState(false);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/login");
    }
  }, [router]);

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newClient),
      });
      
      if (res.ok) {
        router.push("/clients");
      } else {
        alert("Failed to add customer.");
      }
    } catch (err) {
      alert("Network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    document.cookie = "isLoggedIn=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    document.cookie = "userRole=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.clear();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans">
      {/* Sidebar */}
      <aside className="w-16 bg-white border-r border-gray-200 flex flex-col items-center py-4 shrink-0 z-20">
        <div className="mb-8 cursor-pointer" onClick={() => router.push('/dashboard')}>
          <div className="bg-cyan-400 p-1.5 rounded text-white font-bold text-xl leading-none">IT</div>
        </div>
        
        <nav className="flex flex-col gap-6 w-full items-center">
          <button onClick={() => router.push('/dashboard')} className="p-2 text-gray-400 hover:text-gray-600 transition-colors w-10 h-10 flex items-center justify-center">
            <LayoutDashboard className="h-5 w-5" />
          </button>
          <button onClick={() => router.push('/clients')} className="p-2 text-blue-600 bg-blue-50 rounded-lg relative w-10 h-10 flex items-center justify-center">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 rounded-r"></div>
            <Users className="h-5 w-5" />
          </button>
          <button onClick={() => router.push('/invoices')} className="p-2 text-gray-400 hover:text-gray-600 transition-colors w-10 h-10 flex items-center justify-center">
            <FileText className="h-5 w-5" />
          </button>
          <button onClick={() => router.push('/settings')} className="p-2 text-gray-400 hover:text-gray-600 transition-colors w-10 h-10 flex items-center justify-center">
            <Settings className="h-5 w-5" />
          </button>
        </nav>

        <div className="mt-auto mb-4">
          <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-600 transition-colors">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-10">
           <div className="flex flex-col">
              <h1 className="text-xl font-bold text-gray-900">Add New Customer</h1>
              <p className="text-[10px] text-gray-400 font-medium">Dashboard &gt; Customers &gt; Add</p>
           </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-8 z-0 flex justify-center">
          <div className="w-full max-w-4xl">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
              
              <div className="flex-1 p-8 bg-[#FDFDFD]">
                <form id="add-customer-form" onSubmit={handleAddCustomer} className="space-y-6 text-slate-900">
                  
                  {/* Basic Info Section */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                    <button 
                      type="button" 
                      onClick={() => setIsBasicInfoOpen(!isBasicInfoOpen)}
                      className="w-full flex items-center justify-between px-6 py-4 bg-white hover:bg-gray-50 transition-colors border-b border-gray-100"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600 rounded-lg shadow-blue-100 shadow-lg text-white">
                          <Users className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-gray-900">Basic Info</span>
                      </div>
                      <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${isBasicInfoOpen ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {isBasicInfoOpen && (
                      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div>
                          <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-2">NTN/CNIC <span className="text-red-500">*</span></label>
                          <input 
                            type="text" 
                            required
                            className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold placeholder:text-gray-400"
                            placeholder="Enter NTN/CNIC"
                            value={newClient.ntnCnic}
                            onChange={(e) => setNewClient({...newClient, ntnCnic: e.target.value})}
                          />
                          <p className="text-[10px] text-gray-400 mt-2 leading-relaxed font-bold">Accepted format for CNIC (13 digits) and NTN (7 digits) is without dashes.</p>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-2">Sales Registration Type <span className="text-red-500">*</span></label>
                          <select 
                            required
                            className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold"
                            value={newClient.stRegType}
                            onChange={(e) => setNewClient({...newClient, stRegType: e.target.value})}
                          >
                            <option value="UNREGISTERED">Select Sales Registration Type</option>
                            <option value="REGISTERED">Registered</option>
                            <option value="UNREGISTERED">Unregistered</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-2">Name <span className="text-red-500">*</span></label>
                          <input 
                            type="text" 
                            required
                            className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold placeholder:text-gray-400"
                            placeholder="Enter customer name"
                            value={newClient.name}
                            onChange={(e) => setNewClient({...newClient, name: e.target.value})}
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-2">Income Tax Filing Status <span className="text-red-500">*</span></label>
                          <select 
                            required
                            className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold"
                            value={newClient.atlStatus}
                            onChange={(e) => setNewClient({...newClient, atlStatus: e.target.value})}
                          >
                            <option value="FILER">Select Status</option>
                            <option value="FILER">Filer</option>
                            <option value="NON-FILER">Non-Filer</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-2">Phone</label>
                          <input 
                            type="text" 
                            className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold placeholder:text-gray-400"
                            placeholder="+92 21 12345678"
                            value={newClient.phone}
                            onChange={(e) => setNewClient({...newClient, phone: e.target.value})}
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-2">Email</label>
                          <input 
                            type="email" 
                            className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold placeholder:text-gray-400"
                            placeholder="customer@company.com"
                            value={newClient.email}
                            onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Address Info Section */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                    <button 
                      type="button"
                      onClick={() => setIsAddressInfoOpen(!isAddressInfoOpen)}
                      className="w-full flex items-center justify-between px-6 py-4 bg-white hover:bg-gray-50 transition-colors border-b border-gray-100"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600 rounded-lg shadow-blue-100 shadow-lg text-white">
                          <FileText className="h-4 w-4" />
                        </div>
                        <span className="font-bold text-gray-900">Address Info</span>
                      </div>
                      <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${isAddressInfoOpen ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {isAddressInfoOpen && (
                      <div className="p-6 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div>
                          <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-2">Address</label>
                          <textarea 
                            className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold placeholder:text-gray-400 h-24"
                            placeholder="Enter complete address"
                            value={newClient.address}
                            onChange={(e) => setNewClient({...newClient, address: e.target.value})}
                          ></textarea>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-2">Destination</label>
                            <select 
                              className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold"
                              value={newClient.destination}
                              onChange={(e) => setNewClient({...newClient, destination: e.target.value})}
                            >
                              <option value="SINDH">Sindh</option>
                              <option value="PUNJAB">Punjab</option>
                              <option value="KP">KPK</option>
                              <option value="BALOCHISTAN">Balochistan</option>
                              <option value="ISLAMABAD">Islamabad</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-2">Status</label>
                            <select 
                              className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold"
                              value={newClient.status}
                              onChange={(e) => setNewClient({...newClient, status: e.target.value})}
                            >
                              <option value="ACTIVE">Active</option>
                              <option value="INACTIVE">Inactive</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                </form>
              </div>

              <div className="p-8 border-t border-gray-50 flex justify-end gap-4 bg-white">
                <button 
                  type="button"
                  onClick={() => router.push('/clients')}
                  className="px-8 py-3 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  form="add-customer-form"
                  disabled={isSubmitting}
                  className="px-10 py-3 bg-[#3b82f6] hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-xl shadow-blue-100 text-sm flex items-center justify-center gap-2 disabled:opacity-70 active:scale-[0.98]"
                >
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save"}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
      
      <div className="fixed bottom-4 left-20 text-[9px] text-gray-400 font-medium z-10 pointer-events-none">
         Copyright &copy; 2026 <span className="text-cyan-500">IT Genisis</span>
      </div>
    </div>
  );
}
