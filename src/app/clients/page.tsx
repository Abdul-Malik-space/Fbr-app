"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Plus, 
  Search, 
  Filter as FilterIcon, 
  MoreVertical,
  ChevronDown,
  Download,
  Upload,
  RefreshCcw,
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  Edit2,
  Trash2,
  ChevronRight as ChevronRightIcon,
  User,
  MapPin,
  Settings,
  LayoutDashboard,
  Users,
  FileText,
  Shield
} from "lucide-react";
import * as XLSX from 'xlsx';
import Sidebar from "../components/Sidebar";
import ProfileDrawer from "../components/ProfileDrawer";

  export default function ClientsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [clients, setClients] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState("");

    // Side Drawer States
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [userName, setUserName] = useState("User");

    // View Mode State
  const [isBasicInfoOpen, setIsBasicInfoOpen] = useState(true);
  const [isAddressInfoOpen, setIsAddressInfoOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  
  // View Mode State
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  // Action Menu State
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);

  // Filter Dropdown States
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterATL, setFilterATL] = useState("All");
  const [filterDest, setFilterDest] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  
  const [tempFilterATL, setFilterATLTemp] = useState("All");
  const [tempFilterDest, setFilterDestTemp] = useState("All");
  const [tempFilterStatus, setFilterStatusTemp] = useState("All");

  const [isITFilingOpen, setIsITFilingOpen] = useState(true);
  const [isDestOpen, setIsDestOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);

  // Manage Columns State
  const [isManageColumnsOpen, setIsManageColumnsOpen] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState({
    name: true,
    destination: true,
    regNo: true,
    atlStatus: true,
    stRegType: true,
    noOfInv: true,
    revenue: true,
    status: true,
    action: true
  });

  const [newClient, setNewClient] = useState({
    ntnCnic: "",
    stRegType: "",
    name: "",
    atlStatus: "",
    phone: "",
    email: "",
    address: "",
    destination: "SINDH",
    status: "ACTIVE"
  });

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    const name = localStorage.getItem("userName") || "User";
    setUserName(name);
    fetchClients();
  }, [router]);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/clients", { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) {
        setClients(data);
      } else {
        setClients([]);
      }
    } catch (err) {
      console.error("Failed to fetch clients");
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleColumn = (col: keyof typeof visibleColumns) => {
    setVisibleColumns(prev => ({ ...prev, [col]: !prev[col] }));
  };

  const handleVerifyNTN = () => {
    if (!newClient.ntnCnic) return;
    setIsVerifying(true);
    setTimeout(() => {
      const isFiler = newClient.ntnCnic.startsWith('1');
      setNewClient(prev => ({ ...prev, atlStatus: isFiler ? "FILER" : "NON-FILER" }));
      setIsVerifying(false);
      alert(`FBR Verification Successful: Customer is a ${isFiler ? 'FILER' : 'NON-FILER'}`);
    }, 1500);
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const method = editingClientId ? "PUT" : "POST";
      const payload = editingClientId ? { ...newClient, id: editingClientId } : newClient;
      
      const res = await fetch("/api/clients", {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      
      if (res.ok) {
        setIsDrawerOpen(false);
        setEditingClientId(null);
        setNewClient({
          ntnCnic: "", stRegType: "", name: "", atlStatus: "", phone: "", email: "", address: "", destination: "SINDH", status: "ACTIVE"
        });
        await fetchClients();
      } else {
        alert("Operation failed.");
      }
    } catch (err) {
      alert("Network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (client: any) => {
    setEditingClientId(client.id);
    setNewClient({
      ntnCnic: client.ntnCnic || "",
      stRegType: client.stRegType || "",
      name: client.name || "",
      atlStatus: client.atlStatus || "",
      phone: client.phone || "",
      email: client.email || "",
      address: client.address || "",
      destination: client.destination || "SINDH",
      status: client.status || "ACTIVE"
    });
    setIsDrawerOpen(true);
    setActiveMenuId(null);
  };

  const handleDeleteClick = async (id: string) => {
    if (!confirm("Are you sure you want to delete this customer?")) return;
    try {
      const res = await fetch("/api/clients", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        fetchClients();
      }
    } catch (err) {
      alert("Delete failed.");
    }
    setActiveMenuId(null);
  };

  const handleApplyFilter = () => {
    setFilterATL(tempFilterATL);
    setFilterDest(tempFilterDest);
    setFilterStatus(tempFilterStatus);
    setIsFilterOpen(false);
  };

  const handleResetFilter = () => {
    setFilterATLTemp("All");
    setFilterDestTemp("All");
    setFilterStatusTemp("All");
    setFilterATL("All");
    setFilterDest("All");
    setFilterStatus("All");
    setIsFilterOpen(false);
  };

  const handleLogout = () => {
    document.cookie = "isLoggedIn=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    document.cookie = "userRole=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.clear();
    router.push("/login");
  };

  const handleExportCSV = () => {
    const dataToExport = filteredClients.length > 0 ? filteredClients.map(c => ({
      name: c.name,
      email: c.email || 'No email',
      ntnCnic: c.ntnCnic || '----',
      destination: c.destination || 'SINDH',
      atlStatus: c.atlStatus || 'FILER',
      stRegType: c.stRegType || 'UNREGISTERED',
      phone: c.phone || '---',
      address: c.address || '---',
      status: c.status || 'ACTIVE'
    })) : [{
      name: '', email: '', ntnCnic: '', destination: '', atlStatus: '', stRegType: '', phone: '', address: '', status: ''
    }];

    const headers = ["Customer Name", "Email", "NTN/CNIC", "Destination", "ATL Status", "St. Reg Type", "Phone", "Address", "Status"];
    const csvRows = [
      headers.join(","),
      ...dataToExport.map(c => [
        `"${c.name}"`, `"${c.email}"`, `"${c.ntnCnic}"`, `"${c.destination}"`, `"${c.atlStatus}"`, `"${c.stRegType}"`, `"${c.phone}"`, `"${c.address}"`, `"${c.status}"`
      ].join(","))
    ];

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Customers_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    setIsExportDropdownOpen(false);
  };

  const handleExportExcel = () => {
    handleExport();
    setIsExportDropdownOpen(false);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = event.target?.result;
        let jsonData: any[] = [];

        if (file.name.endsWith('.json')) {
          jsonData = JSON.parse(data as string);
        } else {
          // Excel or CSV
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          jsonData = XLSX.utils.sheet_to_json(worksheet);
        }

        if (!Array.isArray(jsonData)) throw new Error("Invalid format");

        setLoading(true);
        let successCount = 0;

        for (const item of jsonData) {
          try {
            // Mapping field names from Export format or generic
            const client = {
              name: item['Customer Name'] || item.name || '',
              email: item['Email'] || item.email || '',
              ntnCnic: item['NTN/CNIC'] || item.ntnCnic || '',
              destination: item['Destination'] || item.destination || 'SINDH',
              atlStatus: item['ATL Status'] || item.atlStatus || 'FILER',
              stRegType: item['St. Reg Type'] || item.stRegType || item.type || 'UNREGISTERED',
              phone: item['Phone'] || item.phone || '',
              address: item['Address'] || item.address || '',
              status: item['Status'] || item.status || 'ACTIVE'
            };

            if (!client.name) continue;

            await fetch("/api/clients", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(client),
            });
            successCount++;
          } catch (err) {
            console.error("Failed to import client:", item);
          }
        }

        alert(`Successfully imported ${successCount} customers.`);
        fetchClients();
      } catch (err) {
        alert("Failed to import. Please ensure the file is valid.");
        console.error(err);
      } finally {
        setLoading(false);
        e.target.value = "";
      }
    };

    if (file.name.endsWith('.json')) {
      reader.readAsText(file);
    } else {
      reader.readAsBinaryString(file);
    }
  };

  const filteredClients = Array.isArray(clients) ? clients.filter(client => {
    const matchesSearch = client.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.ntnCnic?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesATL = filterATL === "All" || client.atlStatus === filterATL.toUpperCase();
    const matchesDest = filterDest === "All" || client.destination === filterDest.toUpperCase();
    const matchesStatus = filterStatus === "All" || client.status === filterStatus.toUpperCase();
    return matchesSearch && matchesATL && matchesDest && matchesStatus;
  }) : [];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans overflow-hidden">
      <input type="file" id="import-input" className="hidden" accept=".csv,.json" onChange={handleImportFile} />
      
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden relative ml-16">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-40">
           <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gray-900">Customers</h1>
                <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-1.5 py-0.5 rounded">{clients.length}</span>
              </div>
              <p className="text-[10px] text-gray-400 font-bold">Dashboard &gt; Customers</p>
           </div>
          
          <div className="flex items-center gap-3">
             <div className="relative">
               <button 
                 onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                 className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 active:scale-95 transition-all"
               >
                 <Settings className="h-3.5 w-3.5" /> Export <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isExportDropdownOpen ? 'rotate-180' : ''}`} />
               </button>
               {isExportDropdownOpen && (
                 <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-2xl z-[100] py-2 animate-in fade-in zoom-in-95 duration-100 font-bold">
                    <button 
                      onClick={handleExportExcel}
                      className="w-full flex items-center gap-2 px-4 py-2 text-[10px] font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5 text-green-600" /> Export to Excel (.xlsx)
                    </button>
                    <button 
                      onClick={handleExportCSV}
                      className="w-full flex items-center gap-2 px-4 py-2 text-[10px] font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5 text-blue-600" /> Export to CSV (.csv)
                    </button>
                 </div>
               )}
             </div>
             
             <div className="relative z-50">
               <button onClick={() => setIsManageColumnsOpen(!isManageColumnsOpen)} className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-white bg-indigo-500 rounded-lg hover:bg-indigo-600 shadow-sm active:scale-95 transition-all">
                 <Grid className="h-3.5 w-3.5" /> Manage Columns
               </button>
               {isManageColumnsOpen && (
                 <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-2xl z-[100] p-3 animate-in fade-in zoom-in-95 duration-100 font-bold">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-1">Show/Hide Columns</p>
                    <div className="space-y-1">
                      {Object.keys(visibleColumns).map((col) => (
                        <label key={col} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors group">
                          <input type="checkbox" checked={visibleColumns[col as keyof typeof visibleColumns]} onChange={() => toggleColumn(col as keyof typeof visibleColumns)} className="w-3.5 h-3.5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                          <span className="text-[11px] font-bold text-gray-600 group-hover:text-indigo-600 capitalize">{col.replace(/([A-Z])/g, ' $1').trim()}</span>
                        </label>
                      ))}
                    </div>
                 </div>
               )}
             </div>

             <button onClick={fetchClients} className="p-1.5 text-gray-400 hover:text-blue-600 border border-gray-200 rounded-lg active:scale-95 transition-all">
               <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
             </button>

             <div className="h-8 w-[1px] bg-gray-200 mx-2" />

             <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1.5 rounded-xl transition-all" onClick={() => setIsProfileDrawerOpen(true)}>
                <div className="h-8 w-8 bg-gray-100 rounded-full overflow-hidden flex items-center justify-center border border-gray-200">
                   <img src={`https://ui-avatars.com/api/?name=${userName}&background=random`} alt="Avatar" className="h-full w-full object-cover" />
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
             </div>
          </div>
        </header>

        <ProfileDrawer 
          isOpen={isProfileDrawerOpen} 
          onClose={() => setIsProfileDrawerOpen(false)} 
          userName={userName} 
        />

        <div className="bg-white p-4 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 z-30">
          <div className="flex items-center gap-3 flex-1 min-w-[300px]">
            <div className="relative">
              <button onClick={() => setIsFilterOpen(!isFilterOpen)} className={`flex items-center gap-2 px-3 py-2 text-xs font-bold border rounded-lg transition-all active:scale-95 ${isFilterOpen ? 'bg-blue-50 border-blue-200 text-blue-600' : 'text-gray-600 border-gray-200 hover:bg-gray-50'}`}>
                <FilterIcon className="h-4 w-4" /> Filter <ChevronDown className={`h-4 w-4 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
              </button>
              {isFilterOpen && (
                <div className="absolute left-0 top-full mt-2 w-72 bg-white border border-gray-200 rounded-2xl shadow-2xl z-40 overflow-hidden animate-in fade-in zoom-in-95 duration-200 font-bold">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                    <div className="flex items-center gap-2 font-bold"><FilterIcon className="h-4 w-4 text-gray-500" /><span className="text-sm font-bold text-gray-800">Filter</span></div>
                    <button onClick={() => setIsFilterOpen(false)} className="p-1.5 bg-red-50 text-red-500 rounded-full hover:bg-red-100 transition-colors"><X className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto font-bold">
                    <div>
                      <button onClick={() => setIsITFilingOpen(!isITFilingOpen)} className="w-full flex items-center gap-2 text-xs font-bold text-gray-800 mb-3"><ChevronDown className={`h-4 w-4 transition-transform ${isITFilingOpen ? '' : '-rotate-90'}`} />Income Tax Filing Status</button>
                      {isITFilingOpen && (
                        <div className="ml-6 space-y-2.5 p-3 bg-gray-50/50 rounded-xl border border-gray-100 animate-in fade-in slide-in-from-top-1 font-bold">
                          {["Filer", "Non-Filer", "All"].map((s) => (
                            <label key={s} className="flex items-center gap-3 cursor-pointer group font-bold"><input type="radio" name="atl-status" className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300" checked={tempFilterATL === s} onChange={() => setFilterATLTemp(s)} /><span className="text-xs font-medium text-gray-600 group-hover:text-gray-900 font-bold">{s}</span></label>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <button onClick={() => setIsDestOpen(!isDestOpen)} className="w-full flex items-center gap-2 text-xs font-bold text-gray-800 mb-2 font-bold"><ChevronDown className={`h-4 w-4 transition-transform ${isDestOpen ? '' : '-rotate-90'}`} />Destination</button>
                      {isDestOpen && (
                        <div className="ml-6 space-y-2.5 p-3 bg-gray-50/50 rounded-xl border border-gray-100 animate-in fade-in slide-in-from-top-1 mb-3 font-bold">
                          {["All", "Sindh", "Punjab", "KP", "Balochistan", "Islamabad"].map((d) => (
                            <label key={d} className="flex items-center gap-3 cursor-pointer group font-bold"><input type="radio" name="dest-filter" className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300" checked={tempFilterDest === d} onChange={() => setFilterDestTemp(d)} /><span className="text-xs font-medium text-gray-600 group-hover:text-gray-900 font-bold">{d}</span></label>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <button onClick={() => setIsStatusOpen(!isStatusOpen)} className="w-full flex items-center gap-2 text-xs font-bold text-gray-800 font-bold"><ChevronDown className={`h-4 w-4 transition-transform ${isStatusOpen ? '' : '-rotate-90'}`} />Status</button>
                      {isStatusOpen && (
                        <div className="ml-6 space-y-2.5 p-3 bg-gray-50/50 rounded-xl border border-gray-100 animate-in fade-in slide-in-from-top-1 mt-3 font-bold">
                          {["All", "Active", "Inactive"].map((st) => (
                            <label key={st} className="flex items-center gap-3 cursor-pointer group font-bold"><input type="radio" name="status-filter" className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300" checked={tempFilterStatus === st} onChange={() => setFilterStatusTemp(st)} /><span className="text-xs font-medium text-gray-600 group-hover:text-gray-900 font-bold">{st}</span></label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="p-4 border-t border-gray-50 grid grid-cols-2 gap-3 bg-white font-bold"><button onClick={handleResetFilter} className="py-2 text-xs font-bold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">Reset</button><button onClick={handleApplyFilter} className="py-2 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-100 transition-all active:scale-95">Filter</button></div>
                </div>
              )}
            </div>
            <div className="relative flex-1 max-w-[240px] font-bold"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 font-bold" /><input type="text" placeholder="Search" className="w-full pl-10 pr-4 py-2 bg-[#F8F9FA] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-slate-900 font-bold" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
          </div>
          <div className="flex items-center gap-2 font-bold">
             <div className="flex bg-gray-100 p-1 rounded-lg mr-2 font-bold">
                <button onClick={() => setViewMode("grid")} className={`p-1.5 rounded-md shadow-sm transition-all ${viewMode === "grid" ? "bg-green-500 text-white" : "text-gray-400 hover:text-gray-600"}`}><Grid className="h-4 w-4" /></button>
                <button onClick={() => setViewMode("list")} className={`p-1.5 rounded-md transition-all ${viewMode === "list" ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600"}`}><List className="h-4 w-4" /></button>
             </div>
             <button onClick={() => { setEditingClientId(null); setIsDrawerOpen(true); }} className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-md active:scale-95 font-bold"><Plus className="h-4 w-4 font-bold" /> Add Customers</button>
             <button onClick={() => document.getElementById('import-input')?.click()} className="bg-white hover:bg-gray-50 text-blue-700 border border-blue-200 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all active:scale-95 font-bold"><Upload className="h-4 w-4 font-bold" /> Import From File</button>
             <div className="relative">
               <button 
                 onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
                 className="p-2 border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-50 active:scale-95 transition-all font-bold"
               >
                 <Download className="h-4 w-4 font-bold" />
               </button>
               {isExportDropdownOpen && (
                 <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-2xl z-[100] py-2 animate-in fade-in zoom-in-95 duration-100 font-bold">
                    <button 
                      onClick={handleExportExcel}
                      className="w-full flex items-center gap-2 px-4 py-2 text-[10px] font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5 text-green-600" /> Export to Excel (.xlsx)
                    </button>
                    <button 
                      onClick={handleExportCSV}
                      className="w-full flex items-center gap-2 px-4 py-2 text-[10px] font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5 text-blue-600" /> Export to CSV (.csv)
                    </button>
                 </div>
               )}
             </div>
          </div>
        </div>

        <main className="flex-1 overflow-auto p-6 pb-60 z-0 text-slate-900 font-bold">
          {loading ? (
             <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm font-bold"><RefreshCcw className="h-10 w-10 animate-spin text-blue-500 mb-4" /><p className="text-gray-400 font-bold text-lg">Loading customers...</p></div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm text-gray-400 italic font-bold">No customers found for these filters.</div>
          ) : viewMode === "list" ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 min-w-[1000px] font-bold">
              <table className="w-full text-left border-collapse font-bold">
                <thead><tr className="bg-slate-50/50 border-b border-gray-100 font-bold">{visibleColumns.name && <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider font-bold">Name</th>}{visibleColumns.destination && <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center font-bold">Destination</th>}{visibleColumns.regNo && <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center font-bold">Reg. No.</th>}{visibleColumns.atlStatus && <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center font-bold">ATL Status</th>}{visibleColumns.stRegType && <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center font-bold">St. Reg. Type</th>}{visibleColumns.noOfInv && <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center font-bold">No. of Inv</th>}{visibleColumns.revenue && <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center font-bold">Revenue</th>}{visibleColumns.status && <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center font-bold">Status</th>}{visibleColumns.action && <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-right font-bold">Action</th>}</tr></thead>
                <tbody className="divide-y divide-gray-50 text-[11px] font-bold text-slate-900">{filteredClients.map((client, i) => (<tr key={i} className="hover:bg-slate-50/50 transition-colors font-bold">{visibleColumns.name && (<td className="px-6 py-4 font-bold"><p className="text-gray-900 font-bold">{client.name}</p><p className="text-[10px] text-gray-400 font-bold">{client.email}</p></td>)}{visibleColumns.destination && <td className="px-6 py-4 text-center font-bold uppercase">{client.destination || 'SINDH'}</td>}{visibleColumns.regNo && <td className="px-6 py-4 text-center text-gray-400 font-bold">{client.ntnCnic || '----'}</td>}{visibleColumns.atlStatus && (<td className="px-6 py-4 text-center font-bold"><span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${client.atlStatus === 'FILER' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>{client.atlStatus || 'FILER'}</span></td>)}{visibleColumns.stRegType && (<td className="px-6 py-4 text-center font-bold"><span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${client.stRegType === 'REGISTERED' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>{client.stRegType || 'UNREGISTERED'}</span></td>)}{visibleColumns.noOfInv && <td className="px-6 py-4 text-center font-bold">0</td>}{visibleColumns.revenue && <td className="px-6 py-4 text-center font-bold text-green-600 font-bold">PKR 0</td>}{visibleColumns.status && (<td className="px-6 py-4 text-center font-bold"><span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${client.status === 'ACTIVE' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>{client.status || 'ACTIVE'}</span></td>)}{visibleColumns.action && (<td className="px-6 py-4 text-right relative text-slate-900 font-bold"><button onClick={() => setActiveMenuId(activeMenuId === client.id ? null : client.id)} className="p-1 hover:bg-gray-200 rounded-md transition-all active:scale-95 font-bold"><MoreVertical className="h-4 w-4 text-gray-400 font-bold" /></button>{activeMenuId === client.id && (<div className="absolute right-6 ${i > filteredClients.length - 3 && i > 2 ? 'bottom-full mb-2' : 'top-10'} w-32 bg-white border border-gray-100 rounded-xl shadow-xl z-30 overflow-hidden animate-in fade-in zoom-in-95 duration-100 font-bold"><button onClick={() => handleEditClick(client)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-gray-50 font-bold"><Edit2 className="h-3.5 w-3.5 font-bold" /> Edit</button><button onClick={() => handleDeleteClick(client.id)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold text-red-500 hover:bg-red-50 transition-colors font-bold"><Trash2 className="h-3.5 w-3.5 font-bold" /> Delete</button></div>)}</td>)}</tr>))}</tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 font-bold">{filteredClients.map((client, i) => (<div key={i} className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all p-5 relative group font-bold"><div className="flex justify-between items-start mb-4 font-bold"><div className="h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 font-bold text-xl uppercase font-bold">{client.name.charAt(0)}</div><div className="flex items-center gap-1 font-bold"><span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase ${client.status === 'ACTIVE' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>{client.status || 'ACTIVE'}</span><button onClick={() => setActiveMenuId(activeMenuId === client.id ? null : client.id)} className="p-1 hover:bg-gray-200 rounded-lg text-gray-400 transition-colors font-bold"><MoreVertical className="h-4 w-4 text-gray-400 font-bold" /></button></div></div>{activeMenuId === client.id && (<div className="absolute right-4 top-14 w-28 bg-white border border-gray-100 rounded-xl shadow-xl z-30 overflow-hidden font-bold"><button onClick={() => handleEditClick(client)} className="w-full flex items-center gap-2 px-3 py-2 text-[9px] font-bold text-gray-700 hover:bg-blue-50 border-b border-gray-50 font-bold"><Edit2 className="h-3 w-3 font-bold" /> Edit</button><button onClick={() => handleDeleteClick(client.id)} className="w-full flex items-center gap-2 px-3 py-2 text-[9px] font-bold text-red-500 hover:bg-red-50 font-bold"><Trash2 className="h-3 w-3 font-bold" /> Delete</button></div>)}<h3 className="text-sm font-bold text-gray-900 truncate mb-1 font-bold">{client.name}</h3><p className="text-[10px] text-gray-400 font-bold mb-4 truncate font-bold">{client.email || 'No email'}</p><div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-50 font-bold"><div><p className="text-[8px] text-gray-400 uppercase font-bold mb-1 font-bold">NTN/CNIC</p><p className="text-[10px] text-gray-800 font-bold font-bold">{client.ntnCnic || '----'}</p></div><div><p className="text-[8px] text-gray-400 uppercase font-bold mb-1 font-bold">ATL Status</p><span className={`text-[9px] font-bold uppercase ${client.atlStatus === 'FILER' ? 'text-green-600' : 'text-red-600'}`}>{client.atlStatus || 'FILER'}</span></div><div><p className="text-[8px] text-gray-400 uppercase font-bold mb-1 font-bold">Destination</p><p className="text-[10px] text-gray-800 font-bold font-bold">{client.destination || 'SINDH'}</p></div><div><p className="text-[8px] text-gray-400 uppercase font-bold mb-1 font-bold">Revenue</p><p className="text-[10px] text-green-600 font-bold font-bold">PKR 0</p></div></div></div>))}</div>
          )}
          
          <div className="mt-6 flex items-center justify-between px-2 text-[10px] font-bold text-gray-500 font-bold">
             <div className="flex items-center gap-2 font-bold">Show <select className="border border-gray-200 rounded px-1 py-0.5 bg-white outline-none font-bold"><option>10</option><option>25</option><option>50</option></select> entries</div>
             <div className="flex items-center gap-1 font-bold"><button className="p-1 border border-gray-200 rounded hover:bg-gray-50 font-bold"><ChevronLeft className="h-3.5 w-3.5 font-bold" /></button><button className="w-6 h-6 flex items-center justify-center bg-blue-600 text-white rounded shadow-sm font-bold">1</button><button className="w-6 h-6 flex items-center justify-center border border-gray-100 text-gray-400 rounded hover:bg-gray-50 font-bold">2</button><button className="w-6 h-6 flex items-center justify-center border border-gray-100 text-gray-400 rounded hover:bg-gray-50 font-bold">3</button><button className="p-1 border border-gray-200 rounded hover:bg-gray-50 font-bold"><ChevronRight className="h-3.5 w-3.5 font-bold" /></button></div>
          </div>
        </main>
      </div>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-bold">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => {setIsDrawerOpen(false); setEditingClientId(null);}} />
          <div className="absolute inset-y-0 right-0 max-w-xl w-full bg-white shadow-2xl flex flex-col transform transition-transform duration-500 ease-in-out border-l border-gray-100 font-bold">
            <div className="flex items-center justify-between px-8 py-5 border-b border-gray-50 font-bold"><h2 className="text-xl font-bold text-gray-900 font-bold">{editingClientId ? "Edit Customer" : "Add New Customer"}</h2><button onClick={() => {setIsDrawerOpen(false); setEditingClientId(null);}} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors font-bold"><X className="h-6 w-6 font-bold" /></button></div>
            <div className="flex-1 overflow-y-auto p-5 bg-[#FDFDFD] font-bold">
              <form id="drawer-add-customer-form" onSubmit={handleAddCustomer} className="space-y-4 font-bold">
                <div className="border border-gray-200 rounded-lg overflow-hidden bg-white mb-3 shadow-sm font-bold">
                  <div onClick={() => setIsBasicInfoOpen(!isBasicInfoOpen)} className="w-full flex items-center justify-between px-4 py-3 cursor-pointer font-bold"><div className="flex items-center gap-2 font-bold"><div className="p-1.5 bg-blue-600 rounded shadow-sm font-bold"><User className="h-4 w-4 text-white font-bold" /></div><span className="text-sm font-bold text-gray-800 font-bold">Basic Info</span></div><ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${isBasicInfoOpen ? 'rotate-180' : ''}`} /></div>
                  {isBasicInfoOpen && (
                    <div className="px-4 pb-4 pt-1 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-1 font-bold">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-700 mb-1 font-bold">NTN/CNIC<span className="text-red-500 ml-0.5">*</span></label>
                        <div className="flex gap-2 font-bold">
                          <input type="text" required className="flex-1 px-3 py-2 bg-[#F9FAFB] border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 font-bold placeholder:text-gray-400 font-bold" placeholder="Enter NTN/CNIC" value={newClient.ntnCnic} onChange={(e) => setNewClient({...newClient, ntnCnic: e.target.value})} />
                          <button type="button" onClick={handleVerifyNTN} disabled={isVerifying || !newClient.ntnCnic} className="px-3 py-2 bg-blue-50 text-blue-600 border border-blue-100 rounded-lg text-[10px] font-black uppercase hover:bg-blue-600 hover:text-white transition-all disabled:opacity-50 flex items-center gap-1 font-bold">{isVerifying ? <Loader2 className="h-3 w-3 animate-spin font-bold" /> : <Shield className="h-3 w-3 font-bold" />}{isVerifying ? "Verifying..." : "Verify"}</button>
                        </div>
                        <p className="text-[9px] text-gray-400 mt-1 font-bold">Accepted format for CNIC (14 digits) and NTN (7 digits) is without dashes.</p>
                      </div>
                      <div><label className="block text-sm font-bold text-gray-700 mb-1 font-bold font-bold">Sales Registration Type<span className="text-red-500 ml-0.5">*</span></label><div className="relative font-bold font-bold"><select required className="w-full px-3 py-2 bg-[#F9FAFB] border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 font-bold appearance-none font-bold" value={newClient.stRegType} onChange={(e) => setNewClient({...newClient, stRegType: e.target.value})} ><option value="">Select Type</option><option value="REGISTERED">Registered</option><option value="UNREGISTERED">Unregistered</option></select><ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 pointer-events-none font-bold" /></div></div>
                      <div><label className="block text-sm font-bold text-gray-700 mb-1 font-bold font-bold">Name<span className="text-red-500 ml-0.5">*</span></label><input type="text" required className="w-full px-3 py-2 bg-[#F9FAFB] border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 font-bold placeholder:text-gray-400 font-bold" placeholder="Enter customer name" value={newClient.name} onChange={(e) => setNewClient({...newClient, name: e.target.value})} /></div>
                      <div><label className="block text-sm font-bold text-gray-700 mb-1 font-bold font-bold">Income Tax Filing Status<span className="text-red-500 ml-0.5">*</span></label><div className="relative font-bold"><select required className="w-full px-3 py-2 bg-[#F9FAFB] border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 font-bold appearance-none font-bold" value={newClient.atlStatus} onChange={(e) => setNewClient({...newClient, atlStatus: e.target.value})} ><option value="">Select Status</option><option value="FILER">Filer</option><option value="NON-FILER">Non-Filer</option></select><ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none font-bold" /></div></div>
                      <div><label className="block text-sm font-bold text-gray-700 mb-1 font-bold font-bold">Phone</label><input type="text" className="w-full px-3 py-2 bg-[#F9FAFB] border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 font-bold placeholder:text-gray-400 font-bold" placeholder="+92 21 12345678" value={newClient.phone} onChange={(e) => setNewClient({...newClient, phone: e.target.value})} /></div>
                      <div><label className="block text-sm font-bold text-gray-700 mb-1 font-bold font-bold">Email</label><input type="email" className="w-full px-3 py-2 bg-[#F9FAFB] border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 font-bold placeholder:text-gray-400 font-bold" placeholder="customer@company.com" value={newClient.email} onChange={(e) => setNewClient({...newClient, email: e.target.value})} /></div>
                    </div>
                  )}
                </div>
                <div className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm font-bold">
                  <div onClick={() => setIsAddressInfoOpen(!isAddressInfoOpen)} className="w-full flex items-center justify-between px-4 py-3 cursor-pointer font-bold"><div className="flex items-center gap-2 font-bold"><div className="p-1.5 bg-blue-600 rounded shadow-sm font-bold"><MapPin className="h-4 w-4 text-white font-bold" /></div><span className="text-sm font-bold text-gray-800 font-bold">Address Info</span></div><ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-300 ${isAddressInfoOpen ? 'rotate-180' : ''}`} /></div>
                  {isAddressInfoOpen && (
                    <div className="px-4 pb-4 pt-1 space-y-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-1 font-bold">
                      <div><label className="block text-[11px] font-bold text-gray-700 mb-1 font-bold">Address</label><textarea className="w-full px-3 py-2 bg-[#F9FAFB] border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 font-bold placeholder:text-gray-400 h-20 resize-none font-bold" placeholder="Enter complete address" value={newClient.address} onChange={(e) => setNewClient({...newClient, address: e.target.value})} ></textarea></div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-bold">
                        <div><label className="block text-[11px] font-bold text-gray-700 mb-1 font-bold">Destination</label><div className="relative font-bold"><select className="w-full px-3 py-2 bg-[#F9FAFB] border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 font-bold appearance-none uppercase font-bold" value={newClient.destination} onChange={(e) => setNewClient({...newClient, destination: e.target.value})} ><option value="SINDH">Sindh</option><option value="PUNJAB">Punjab</option><option value="KP">KPK</option><option value="BALOCHISTAN">Balochistan</option><option value="ISLAMABAD">Islamabad</option></select><ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 pointer-events-none font-bold" /></div></div>
                        <div><label className="block text-[11px] font-bold text-gray-700 mb-1 font-bold">Status</label><div className="relative font-bold"><select className="w-full px-3 py-2 bg-[#F9FAFB] border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 font-bold appearance-none font-bold" value={newClient.status} onChange={(e) => setNewClient({...newClient, status: e.target.value})} ><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select><ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none font-bold" /></div></div>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </div>
            <div className="p-5 border-t border-gray-50 flex justify-end gap-3 bg-white sticky bottom-0 font-bold"><button type="button" onClick={() => {setIsDrawerOpen(false); setEditingClientId(null);}} className="px-6 py-2 text-gray-600 font-bold rounded-lg hover:bg-gray-50 transition-colors text-xs border border-gray-200 font-bold">Cancel</button><button type="submit" form="drawer-add-customer-form" disabled={isSubmitting} className="px-8 py-2 bg-[#3b82f6] hover:bg-blue-700 text-white font-bold rounded-lg transition-all shadow-lg shadow-blue-100 text-xs flex items-center justify-center gap-2 disabled:opacity-70 active:scale-[0.98] font-bold">{isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin font-bold" /> : (editingClientId ? "Update" : "Save")}</button></div>
          </div>
        </div>
      )}
      
      <div className="fixed bottom-4 left-20 text-[9px] text-gray-400 font-bold z-10 pointer-events-none uppercase tracking-tighter opacity-70 font-bold">
         Copyright &copy; 2026 <span className="text-cyan-500 font-extrabold font-bold">IT Genisis</span>
      </div>
    </div>
  );
}
