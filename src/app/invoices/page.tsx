"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
  Settings,
  Eye,
  FileText,
  Calendar,
  ChevronRight as ChevronRightIcon
} from "lucide-react";
import * as XLSX from 'xlsx';
import Sidebar from "../components/Sidebar";
import ProfileDrawer from "../components/ProfileDrawer";

export default function InvoicesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status");

  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    const name = localStorage.getItem("userName") || "User";
    setUserName(name);
  }, [router]);

  // Filter States - Only one section can be open at a time
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>("creationDate");

  // Filter Values
  const [filterStatus, setFilterStatus] = useState<string[]>(initialStatus ? [initialStatus] : []);
  const [tempFilterStatus, setTempFilterStatus] = useState<string[]>(initialStatus ? [initialStatus] : []);

  // Nested Search States
  const [searchCreationDate, setSearchCreationDate] = useState("");
  const [searchFbrDate, setSearchFbrDate] = useState("");
  const [searchOrigin, setSearchOrigin] = useState("");
  const [searchDest, setSearchSupplyDest] = useState("");

  // Action Menu State
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);

  // Manage Columns State
  const [isManageColumnsOpen, setIsManageColumnsOpen] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState({
    invNo: true,
    customer: true,
    businessName: true,
    date: true,
    fbrInvNo: true,
    fbrInvDate: true,
    actions: true
  });

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    fetchInvoices();
  }, [router]);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/invoices", { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) {
        setInvoices(data);
      } else {
        setInvoices([]);
      }
    } catch (err) {
      console.error("Failed to fetch invoices");
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleColumn = (col: keyof typeof visibleColumns) => {
    setVisibleColumns(prev => ({ ...prev, [col]: !prev[col] }));
  };

  const toggleSection = (section: string) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const toggleStatusTemp = (status: string) => {
    setTempFilterStatus(prev => 
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };

  const handleDeleteClick = async (id: string) => {
    if (!confirm("Are you sure you want to delete this invoice?")) return;
    try {
      const res = await fetch("/api/invoices", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        fetchInvoices();
      }
    } catch (err) {
      alert("Delete failed.");
    }
    setActiveMenuId(null);
  };

  const handleApplyFilter = () => {
    setFilterStatus(tempFilterStatus);
    setIsFilterOpen(false);
  };

  const handleResetFilter = () => {
    setTempFilterStatus([]);
    setFilterStatus([]);
    setSearchCreationDate("");
    setSearchFbrDate("");
    setSearchOrigin("");
    setSearchSupplyDest("");
    setIsFilterOpen(false);
  };

  const handleExportCSV = () => {
    const dataToExport = filteredInvoices.length > 0 ? filteredInvoices.map(inv => ({
      id: inv.id.toUpperCase(),
      customerName: inv.customerName,
      businessName: inv.businessName || '---',
      createdAt: new Date(inv.createdAt).toLocaleString(),
      fbrInvNo: inv.fbrInvNo || '---',
      fbrInvDate: inv.fbrInvDate || '---',
      status: inv.status || 'Draft',
      netTotal: inv.netTotal || 0,
      salesOrigin: inv.salesOrigin || '---',
      supplyDest: inv.supplyDest || '---'
    })) : [{
      id: '', customerName: '', businessName: '', createdAt: '', fbrInvNo: '', fbrInvDate: '', status: '', netTotal: '', salesOrigin: '', supplyDest: ''
    }];

    const headers = ["Invoice No", "Customer", "Business Name", "Date", "FBR Inv No", "FBR Date", "Status", "Net Total", "Origin", "Destination"];
    const csvRows = [
      headers.join(","),
      ...dataToExport.map(inv => [
        `"${inv.id}"`, 
        `"${inv.customerName}"`, 
        `"${inv.businessName}"`, 
        `"${inv.createdAt}"`, 
        `"${inv.fbrInvNo}"`, 
        `"${inv.fbrInvDate}"`, 
        `"${inv.status}"`, 
        inv.netTotal, 
        `"${inv.salesOrigin}"`, 
        `"${inv.supplyDest}"`
      ].join(","))
    ];
    
    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Invoices_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    setIsExportDropdownOpen(false);
  };

  const handleExportExcel = () => {
    const exportData = filteredInvoices.length > 0 ? filteredInvoices.map(inv => ({
      'Invoice No': inv.id.toUpperCase(),
      'Customer': inv.customerName,
      'Business Name': inv.businessName || '---',
      'Date': new Date(inv.createdAt).toLocaleString(),
      'FBR Inv No': inv.fbrInvNo || '---',
      'FBR Date': inv.fbrInvDate || '---',
      'Status': inv.status || 'Draft',
      'Net Total': inv.netTotal || 0,
      'Origin': inv.salesOrigin || '---',
      'Destination': inv.supplyDest || '---'
    })) : [{
      'Invoice No': '',
      'Customer': '',
      'Business Name': '',
      'Date': '',
      'FBR Inv No': '',
      'FBR Date': '',
      'Status': '',
      'Net Total': '',
      'Origin': '',
      'Destination': ''
    }];

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Invoices");
    XLSX.writeFile(workbook, `Invoices_${new Date().toISOString().split('T')[0]}.xlsx`);
    setIsExportDropdownOpen(false);
  };

  const handleExport = () => {
    handleExportExcel();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        // Basic validation
        if (!Array.isArray(json)) throw new Error("Invalid format");
        
        alert(`Successfully imported ${json.length} invoices (Preview only in this session)`);
        setInvoices([...invoices, ...json]);
      } catch (err) {
        alert("Failed to import. Please ensure the file is a valid JSON array of invoices.");
      }
    };
    reader.readAsText(file);
  };

  const filteredInvoices = Array.isArray(invoices) ? invoices.filter(inv => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = (inv.id || "").toLowerCase().includes(searchLower) ||
                         (inv.customerName || "").toLowerCase().includes(searchLower) ||
                         (inv.businessName || "").toLowerCase().includes(searchLower);
    
    const matchesStatus = filterStatus.length === 0 || filterStatus.map(s => s.toLowerCase()).includes((inv.status || "").toLowerCase());
    
    // Nested Filters Logic
    const matchesCreation = !searchCreationDate || (inv.createdAt || "").toLowerCase().includes(searchCreationDate.toLowerCase());
    const matchesOrigin = !searchOrigin || (inv.salesOrigin || "Karachi").toLowerCase().includes(searchOrigin.toLowerCase());
    const matchesDest = !searchDest || (inv.supplyDest || "Sindh").toLowerCase().includes(searchDest.toLowerCase());

    return matchesSearch && matchesStatus && matchesCreation && matchesOrigin && matchesDest;
  }) : [];

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'draft': return 'text-amber-500 bg-amber-50 border border-amber-100';
      case 'failed': return 'text-red-500 bg-red-50 border border-red-100';
      case 'submitted': return 'text-green-500 bg-green-50 border border-green-100';
      case 'archived': return 'text-orange-500 bg-orange-50 border border-orange-100';
      default: return 'text-gray-500 bg-gray-50 border border-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans overflow-hidden text-slate-900 font-bold">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden relative ml-16">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-40 text-slate-900 font-bold">
           <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gray-900 font-bold">Invoices</h1>
                <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-1.5 py-0.5 rounded">{invoices.length}</span>
              </div>
              <p className="text-[10px] text-gray-400 font-bold tracking-tight">Dashboard &gt; Invoices</p>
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
             
             <div className="relative">
               <button onClick={() => setIsManageColumnsOpen(!isManageColumnsOpen)} className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-white bg-indigo-500 rounded-lg hover:bg-indigo-600 shadow-sm active:scale-95 transition-all">
                 <Grid className="h-3.5 w-3.5" /> Manage Columns
               </button>
               {isManageColumnsOpen && (
                 <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-2xl z-[100] p-3 animate-in fade-in zoom-in-95 duration-100 font-bold">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-1 border-b border-gray-50 pb-1 font-bold">Show/Hide Columns</p>
                    <div className="space-y-0.5 max-h-[300px] overflow-y-auto font-bold">
                      {Object.keys(visibleColumns).map((col) => (
                        <label key={col} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors group">
                          <input type="checkbox" checked={visibleColumns[col as keyof typeof visibleColumns]} onChange={() => toggleColumn(col as keyof typeof visibleColumns)} className="w-3.5 h-3.5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                          <span className="text-[10px] font-bold text-gray-600 group-hover:text-indigo-600 uppercase font-bold">{col}</span>
                        </label>
                      ))}
                    </div>
                 </div>
               )}
             </div>

             <button onClick={fetchInvoices} className="p-1.5 text-gray-400 hover:text-blue-600 border border-gray-200 rounded-lg active:scale-95 transition-all">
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

        {/* Toolbar with Redesigned Mutually Exclusive Filters */}
        <div className="bg-white p-4 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 z-30 font-bold">
          <div className="flex items-center gap-3 flex-1 min-w-[300px]">
            <div className="relative">
              <button 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={`flex items-center gap-2 px-3 py-2 text-xs font-bold border rounded-lg transition-all active:scale-95 ${
                  isFilterOpen ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-100' : 'text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <FilterIcon className="h-4 w-4" /> Filter <ChevronDown className={`h-4 w-4 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
              </button>

              {isFilterOpen && (
                <div className="absolute left-0 top-full mt-2 w-72 bg-white border border-gray-200 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                    <div className="flex items-center gap-2">
                      <FilterIcon className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-bold text-gray-800 font-bold">Filter</span>
                    </div>
                    <button onClick={() => setIsFilterOpen(false)} className="p-1.5 bg-red-50 text-red-500 rounded-full hover:bg-red-100 transition-colors">
                      <X className="h-3.5 w-3.5 font-bold" />
                    </button>
                  </div>

                  <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto font-bold">
                    {/* Creation Date Section */}
                    <div>
                      <button 
                        onClick={() => toggleSection("creationDate")}
                        className={`w-full flex items-center gap-2 text-xs font-bold mb-2 ${activeSection === "creationDate" ? 'text-blue-600' : 'text-gray-800'}`}
                      >
                        <ChevronDown className={`h-4 w-4 transition-transform ${activeSection === "creationDate" ? '' : '-rotate-90'}`} />
                        Creation Date
                      </button>
                      {activeSection === "creationDate" && (
                        <div className="ml-6 p-1 animate-in fade-in slide-in-from-top-1 mb-2">
                          <div className="relative font-bold">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 font-bold" />
                            <input 
                              type="text" 
                              placeholder="Select Date Range" 
                              className="w-full pl-9 pr-4 py-2 bg-[#F8F9FA] border border-gray-200 rounded-xl text-[11px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-bold"
                              value={searchCreationDate}
                              onChange={(e) => setSearchCreationDate(e.target.value)}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* FBR Submission Date Section */}
                    <div>
                      <button 
                        onClick={() => toggleSection("fbrDate")}
                        className={`w-full flex items-center gap-2 text-xs font-bold mb-2 ${activeSection === "fbrDate" ? 'text-blue-600' : 'text-gray-800'}`}
                      >
                        <ChevronDown className={`h-4 w-4 transition-transform ${activeSection === "fbrDate" ? '' : '-rotate-90'}`} />
                        FBR Submission Date
                      </button>
                      {activeSection === "fbrDate" && (
                        <div className="ml-6 p-1 animate-in fade-in slide-in-from-top-1 mb-2 font-bold">
                          <div className="relative font-bold">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 font-bold" />
                            <input type="text" placeholder="Search FBR Date" className="w-full pl-9 pr-4 py-2 bg-[#F8F9FA] border border-gray-200 rounded-xl text-[11px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-bold" value={searchFbrDate} onChange={(e) => setSearchFbrDate(e.target.value)} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Sales Origin Section */}
                    <div>
                      <button 
                        onClick={() => toggleSection("origin")}
                        className={`w-full flex items-center gap-2 text-xs font-bold mb-2 ${activeSection === "origin" ? 'text-blue-600' : 'text-gray-800'}`}
                      >
                        <ChevronDown className={`h-4 w-4 transition-transform ${activeSection === "origin" ? '' : '-rotate-90'}`} />
                        Sales Origin
                      </button>
                      {activeSection === "origin" && (
                        <div className="ml-6 p-1 animate-in fade-in slide-in-from-top-1 mb-2 font-bold">
                          <div className="relative font-bold">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 font-bold" />
                            <input type="text" placeholder="Search Origin" className="w-full pl-9 pr-4 py-2 bg-[#F8F9FA] border border-gray-200 rounded-xl text-[11px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-bold" value={searchOrigin} onChange={(e) => setSearchOrigin(e.target.value)} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Supply Destination Section */}
                    <div>
                      <button 
                        onClick={() => toggleSection("destination")}
                        className={`w-full flex items-center gap-2 text-xs font-bold mb-2 ${activeSection === "destination" ? 'text-blue-600' : 'text-gray-800'}`}
                      >
                        <ChevronDown className={`h-4 w-4 transition-transform ${activeSection === "destination" ? '' : '-rotate-90'}`} />
                        Supply Destination
                      </button>
                      {activeSection === "destination" && (
                        <div className="ml-6 p-1 animate-in fade-in slide-in-from-top-1 mb-2 font-bold">
                          <div className="relative font-bold">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 font-bold" />
                            <input type="text" placeholder="Search Destination" className="w-full pl-9 pr-4 py-2 bg-[#F8F9FA] border border-gray-200 rounded-xl text-[11px] font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-bold" value={searchDest} onChange={(e) => setSearchSupplyDest(e.target.value)} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Status Section matching ss11.PNG Exactly */}
                    <div>
                      <button 
                        onClick={() => toggleSection("status")}
                        className={`w-full flex items-center gap-2 text-xs font-bold mb-2 ${activeSection === "status" ? 'text-blue-600' : 'text-gray-800'}`}
                      >
                        <ChevronDown className={`h-4 w-4 transition-transform ${activeSection === "status" ? '' : '-rotate-90'}`} />
                        Status
                      </button>
                      {activeSection === "status" && (
                        <div className="ml-6 space-y-3 p-4 bg-gray-50/50 rounded-2xl border border-gray-100 animate-in fade-in slide-in-from-top-1 mt-2 font-bold">
                          {[
                            { label: "Draft", color: "bg-amber-400 text-white" },
                            { label: "Submitted", color: "bg-green-500 text-white" },
                            { label: "Failed", color: "bg-red-600 text-white" },
                            { label: "Archived", color: "bg-orange-500 text-white" }
                          ].map((st) => (
                            <label key={st.label} className="flex items-center gap-3 cursor-pointer group font-bold">
                              <input 
                                type="checkbox" 
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 transition-all"
                                checked={tempFilterStatus.includes(st.label)}
                                onChange={() => toggleStatusTemp(st.label)}
                              />
                              <span className={`px-3 py-1 rounded-md text-[10px] font-black uppercase shadow-sm ${st.color}`}>
                                {st.label}
                              </span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-4 border-t border-gray-50 grid grid-cols-2 gap-3 bg-white font-bold">
                    <button onClick={handleResetFilter} className="py-2 text-xs font-bold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors font-bold">Reset</button>
                    <button onClick={handleApplyFilter} className="py-2 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md shadow-blue-100 transition-all active:scale-[0.98] font-bold">Filter</button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="relative flex-1 max-w-[240px] font-bold">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 font-bold" />
              <input 
                type="text" 
                placeholder="Search" 
                className="w-full pl-10 pr-4 py-2 bg-[#F8F9FA] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-slate-900 font-bold font-bold"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 font-bold font-bold">
             <div className="flex bg-gray-100 p-1 rounded-lg mr-2 font-bold">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-green-500 text-white shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <List className="h-4 w-4" />
                </button>
             </div>
             <button onClick={() => router.push('/invoices/create')} className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-md active:scale-95 font-bold font-bold font-bold">
                <Plus className="h-4 w-4 font-bold font-bold font-bold" /> Create New Invoice
             </button>
             <button 
               onClick={() => document.getElementById('import-file')?.click()}
               className="bg-white hover:bg-gray-50 text-blue-700 border border-blue-200 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all active:scale-95"
             >
                <Upload className="h-4 w-4" /> Import From File
             </button>
             <input 
               id="import-file"
               type="file" 
               accept=".json"
               className="hidden" 
               onChange={handleImport}
             />
             <button 
               onClick={handleExport}
               className="p-2 border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-50 active:scale-95 transition-all"
             >
               <Download className="h-4 w-4" />
             </button>
          </div>
        </div>

        {/* Content Table/Grid matching ss9.PNG or Grid View */}
        <main className="flex-1 overflow-auto p-6 pb-60 z-0 font-bold">
          {loading ? (
             <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <RefreshCcw className="h-10 w-10 animate-spin text-blue-500 mb-4" />
                <p className="text-gray-400 font-bold text-lg">Loading invoices...</p>
             </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm text-gray-400 italic">No invoices found for these filters.</div>
          ) : viewMode === 'list' ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 min-w-[1100px]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-gray-100 font-bold uppercase text-[9px] text-gray-500 tracking-wider">
                    {visibleColumns.invNo && <th className="px-6 py-4">Inv No.</th>}
                    {visibleColumns.customer && <th className="px-6 py-4">Customer</th>}
                    {visibleColumns.businessName && <th className="px-6 py-4 text-center">Business Name</th>}
                    {visibleColumns.date && <th className="px-6 py-4 text-center">Date</th>}
                    {visibleColumns.fbrInvNo && <th className="px-6 py-4 text-center">FBR Inv #</th>}
                    {visibleColumns.fbrInvDate && <th className="px-6 py-4 text-center">FBR Inv Date</th>}
                    {visibleColumns.actions && <th className="px-6 py-4 text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-[10px] font-bold text-slate-800">
                  {filteredInvoices.map((inv, i) => (
                    <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                      {visibleColumns.invNo && (
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <p className="text-gray-900">{inv.id.toUpperCase()}</p>
                            {inv.isSandbox && (
                              <span className="bg-blue-100 text-blue-700 text-[7px] font-black px-1 py-0.5 rounded uppercase tracking-tighter">Sandbox</span>
                            )}
                          </div>
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase inline-block mt-1 ${getStatusStyle(inv.status)}`}>
                             {inv.status || 'Draft'}
                          </span>
                        </td>
                      )}
                      {visibleColumns.customer && <td className="px-6 py-4 font-black text-gray-900 uppercase">{inv.customerName}</td>}
                      {visibleColumns.businessName && <td className="px-6 py-4 text-center font-black text-gray-900 uppercase">{inv.businessName || '---'}</td>}
                      {visibleColumns.date && (
                        <td className="px-6 py-4 text-center font-medium text-gray-600">
                           {new Date(inv.createdAt).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                      )}
                      {visibleColumns.fbrInvNo && <td className="px-6 py-4 text-center text-gray-400">{inv.fbrInvNo || '---'}</td>}
                      {visibleColumns.fbrInvDate && <td className="px-6 py-4 text-center text-gray-400">
                        {inv.fbrInvDate && inv.fbrInvDate !== '---' ? new Date(inv.fbrInvDate).toLocaleDateString() : '---'}
                      </td>}
                      {visibleColumns.actions && (
                        <td className="px-6 py-4 text-right relative">
                           <button onClick={() => setActiveMenuId(activeMenuId === inv.id ? null : inv.id)} className="p-1 hover:bg-gray-200 rounded-md transition-all">
                             <MoreVertical className="h-4 w-4 text-gray-400" />
                           </button>
                           {activeMenuId === inv.id && (
                             <div className={`absolute right-6 ${i > filteredInvoices.length - 3 && i > 2 ? 'bottom-full mb-2' : 'top-10'} w-32 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100`}>
                               <button onClick={() => router.push(`/invoices/${inv.id}`)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-gray-50"><Eye className="h-3.5 w-3.5" /> View</button>
                               {(inv.status === 'draft' || !inv.status) && (
                                 <button onClick={() => router.push(`/invoices/edit/${inv.id}`)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold text-blue-600 hover:bg-blue-50 transition-colors border-b border-gray-50"><Edit2 className="h-3.5 w-3.5" /> Edit Draft</button>
                               )}
                               <button onClick={() => handleDeleteClick(inv.id)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold text-red-500 hover:bg-red-50 transition-colors"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                             </div>
                           )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in fade-in zoom-in-95 duration-300">
               {filteredInvoices.map((inv, i) => (
                 <div key={i} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                    <div className="flex items-center justify-between mb-4">
                       <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-gray-900 uppercase">{inv.id.toUpperCase()}</span>
                            {inv.isSandbox && (
                              <span className="bg-blue-100 text-blue-700 text-[7px] font-black px-1 py-0.5 rounded uppercase tracking-tighter">Sandbox</span>
                            )}
                          </div>
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase w-fit ${getStatusStyle(inv.status)}`}>
                             {inv.status || 'Draft'}
                          </span>
                       </div>
                       <button onClick={() => setActiveMenuId(activeMenuId === inv.id ? null : inv.id)} className="p-1 hover:bg-gray-100 rounded-md">
                         <MoreVertical className="h-4 w-4 text-gray-400" />
                       </button>
                       {activeMenuId === inv.id && (
                          <div className="absolute right-4 top-14 w-32 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                            <button onClick={() => router.push(`/invoices/${inv.id}`)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 border-b border-gray-50"><Eye className="h-3.5 w-3.5" /> View</button>
                            <button onClick={() => handleDeleteClick(inv.id)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold text-red-500 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                          </div>
                       )}
                    </div>
                    
                    <div className="space-y-4">
                       <div>
                          <p className="text-[8px] text-gray-400 uppercase tracking-wider mb-1">Customer</p>
                          <p className="text-[11px] font-black text-slate-900 uppercase truncate">{inv.customerName}</p>
                       </div>
                       
                       <div className="flex items-center justify-between gap-4">
                          <div>
                             <p className="text-[8px] text-gray-400 uppercase tracking-wider mb-1">Origin</p>
                             <p className="text-[10px] font-bold text-slate-600">{inv.salesOrigin}</p>
                          </div>
                          <div className="text-right">
                             <p className="text-[8px] text-gray-400 uppercase tracking-wider mb-1">Net Total</p>
                             <p className="text-[11px] font-black text-blue-600">PKR {inv.netTotal?.toLocaleString() || '0.00'}</p>
                          </div>
                       </div>
                       
                       <div className="pt-3 border-t border-gray-50 flex items-center justify-between text-gray-400">
                          <div className="flex items-center gap-1.5">
                             <Calendar className="h-3 w-3" />
                             <span className="text-[9px] font-bold">{new Date(inv.createdAt).toLocaleDateString()}</span>
                          </div>
                          <button className="text-[9px] font-black text-indigo-500 hover:text-indigo-600 flex items-center gap-1">
                             Details <ChevronRightIcon className="h-3 w-3" />
                          </button>
                       </div>
                    </div>
                 </div>
               ))}
            </div>
          )}
          
          {/* Pagination Footer */}
          <div className="mt-6 flex items-center justify-between px-2 text-[10px] font-bold text-gray-500 font-bold font-bold font-bold">
             <div className="flex items-center gap-2 font-bold font-bold font-bold font-bold">Show <select className="border border-gray-200 rounded px-1 py-0.5 bg-white outline-none font-bold font-bold font-bold font-bold"><option>10</option><option>25</option><option>50</option></select> entries</div>
             <div className="flex items-center gap-1 font-bold font-bold font-bold font-bold"><button className="p-1 border border-gray-200 rounded hover:bg-gray-50 font-bold font-bold font-bold font-bold transition-all"><ChevronLeft className="h-3.5 w-3.5 font-bold font-bold font-bold font-bold" /></button><button className="w-6 h-6 flex items-center justify-center bg-blue-600 text-white rounded shadow-sm font-bold font-bold font-bold font-bold transition-all">1</button><button className="w-6 h-6 flex items-center justify-center border border-gray-100 text-gray-400 rounded hover:bg-gray-50 font-bold font-bold font-bold font-bold transition-all">2</button><button className="w-6 h-6 flex items-center justify-center border border-gray-100 text-gray-400 rounded hover:bg-gray-50 font-bold font-bold font-bold font-bold transition-all">3</button><button className="p-1 border border-gray-200 rounded hover:bg-gray-50 font-bold font-bold font-bold font-bold transition-all"><ChevronRight className="h-3.5 w-3.5 font-bold font-bold font-bold font-bold" /></button></div>
          </div>
        </main>
      </div>

      <div className="fixed bottom-4 left-20 text-[9px] text-gray-400 font-bold z-10 pointer-events-none uppercase tracking-tighter opacity-70 font-bold font-bold font-bold font-bold">
         Copyright &copy; 2026 <span className="text-cyan-500 font-extrabold font-bold font-bold font-bold">IT Genisis</span>
      </div>
    </div>
  );
}
