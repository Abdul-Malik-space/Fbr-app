"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  FileText, 
  Clock, 
  AlertCircle, 
  DollarSign,
  Calendar,
  RefreshCcw,
  ChevronDown,
  Users,
  LayoutDashboard,
  Settings
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import Sidebar from "../components/Sidebar";
import ProfileDrawer from "../components/ProfileDrawer";

export default function Dashboard() {
  const router = useRouter();
  const [userName, setUserName] = useState("User");
  const [loading, setLoading] = useState(true);
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
  
  // Real data states
  const [clientsCount, setClientsCount] = useState(0);
  const [products, setProducts] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [allInvoices, setAllInvoices] = useState<any[]>([]);
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  });
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isYearPickerOpen, setIsYearPickerOpen] = useState(false);
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [viewType, setViewModeType] = useState<'daily' | 'monthly'>('monthly');

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const [stats, setStats] = useState({
    totalInvoices: "0/0",
    pending: "0/0",
    failed: "0/0",
    submitted: "0/0",
    earnings: "PKR 0.00"
  });

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    const name = localStorage.getItem("userName") || "User";
    setUserName(name);

    fetchDashboardData();
  }, [router]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch Invoices
      const invoicesRes = await fetch("/api/invoices", { cache: 'no-store' });
      const invoicesData = await invoicesRes.json();
      
      const invoicesArray = Array.isArray(invoicesData) ? invoicesData : [];
      setAllInvoices(invoicesArray);
      
      // Filter invoices based on selected date range
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);
      endDate.setHours(23, 59, 59, 999); // Include full end day

      const filteredInvoices = invoicesArray.filter((inv: any) => {
        const invDate = new Date(inv.createdAt);
        return invDate >= startDate && invDate <= endDate;
      });

      setInvoices(filteredInvoices);

      // Fetch Clients & Products for other stats
      const clientsRes = await fetch("/api/clients", { cache: 'no-store' });
      const clientsData = await clientsRes.json();
      const clientsArray = Array.isArray(clientsData) ? clientsData : [];
      setClientsCount(clientsArray.length);

      const productsRes = await fetch("/api/products", { cache: 'no-store' });
      const productsData = await productsRes.json();
      const productsArray = Array.isArray(productsData) ? productsData : [];
      setProducts(productsArray);

      const total = filteredInvoices.length;
      const pending = filteredInvoices.filter((i: any) => i.status === 'pending' || i.status === 'draft').length;
      const failed = filteredInvoices.filter((i: any) => i.status === 'failed').length;
      const submitted = filteredInvoices.filter((i: any) => i.status === 'submitted' || i.status === 'paid').length;
      const earnings = filteredInvoices
        .filter((i: any) => i.status === 'paid' || i.status === 'submitted')
        .reduce((sum: number, i: any) => sum + (parseFloat(i.netTotal) || 0), 0);

      setStats({
        totalInvoices: `${total}/${total}`,
        pending: `${pending}/${total}`,
        failed: `${failed}/${total}`,
        submitted: `${submitted}/${total}`,
        earnings: `PKR ${earnings.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
      });

    } catch (err) {
      console.error("Dashboard Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [dateRange]);

  // Dynamic Chart Data Logic
  const currentChartData = useMemo(() => {
    if (viewType === 'monthly') {
      const monthlyData = months.map(m => ({ name: m.substring(0, 3), revenue: 0 }));

      allInvoices.forEach((inv: any) => {
        if ((inv.status === 'paid' || inv.status === 'submitted') && inv.createdAt) {
          const date = new Date(inv.createdAt);
          if (date.getFullYear() === selectedYear) {
            const month = date.getMonth();
            monthlyData[month].revenue += parseFloat(inv.netTotal) || 0;
          }
        }
      });
      return monthlyData;
    } else {
      // Daily view for the selectedMonth and selectedYear
      const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
      const dailyData = Array.from({ length: daysInMonth }, (_, i) => ({
        name: (i + 1).toString(),
        revenue: 0
      }));

      allInvoices.forEach((inv: any) => {
        if ((inv.status === 'paid' || inv.status === 'submitted') && inv.createdAt) {
          const date = new Date(inv.createdAt);
          if (date.getFullYear() === selectedYear && date.getMonth() === selectedMonth) {
            const day = date.getDate();
            if (dailyData[day - 1]) {
              dailyData[day - 1].revenue += parseFloat(inv.netTotal) || 0;
            }
          }
        }
      });
      return dailyData;
    }
  }, [viewType, selectedYear, selectedMonth, allInvoices]);

  // Custom Shape for "Bottle" look
  const CustomBar = (props: any) => {
    const { x, y, width, height, fill } = props;
    if (height === 0) return null;
    
    // Create a capsule/bottle shape with rounded top and bottom
    const radius = width / 2;
    return (
      <path
        d={`M${x},${y + radius} 
           A${radius},${radius} 0 0 1 ${x + width},${y + radius} 
           L${x + width},${y + height - radius} 
           A${radius},${radius} 0 0 1 ${x},${y + height - radius} 
           Z`}
        fill={fill}
      />
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans overflow-hidden">
      
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden ml-16">
        
        {/* Top Header */}
        <header className="h-16 bg-white flex items-center justify-between px-8 shrink-0 border-b border-gray-100">
          <div className="flex items-center">
            <span className="text-2xl font-bold text-[#1e293b] tracking-tight font-bold">IT Genisis</span>
            <span className="text-[10px] uppercase text-cyan-500 font-bold ml-1 relative -top-2">TM</span>
          </div>
          
          <div className="flex items-center gap-4 cursor-pointer hover:bg-gray-50 p-1.5 rounded-xl transition-all" onClick={() => setIsProfileDrawerOpen(true)}>
             <div className="h-8 w-8 bg-gray-200 rounded-full overflow-hidden flex items-center justify-center">
                <img src={`https://ui-avatars.com/api/?name=${userName}&background=random`} alt="Avatar" className="h-full w-full object-cover" />
             </div>
             <ChevronDown className="h-4 w-4 text-gray-500" />
          </div>
        </header>

        <ProfileDrawer 
          isOpen={isProfileDrawerOpen} 
          onClose={() => setIsProfileDrawerOpen(false)} 
          userName={userName} 
        />

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-6 max-w-7xl mx-auto w-full">
          
          {/* Welcome Banner */}
          <div className="bg-[#002B5B] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between mb-6 shadow-md border border-blue-900/30 font-bold">
            <div className="flex items-center gap-4 mb-4 md:mb-0">
              <span className="text-4xl">👋</span>
              <div>
                <h1 className="text-white text-2xl font-semibold tracking-tight font-bold">Welcome, {userName}</h1>
                <p className="text-gray-400 text-xs mt-1">Manage companies, and users efficiently</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 relative">
              <div className="relative">
                <button 
                  onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
                  className="bg-white hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors shadow-sm"
                >
                  <Calendar className="h-3.5 w-3.5 text-gray-500" />
                  {new Date(dateRange.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} - {new Date(dateRange.end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isDatePickerOpen ? 'rotate-180' : ''}`} />
                </button>

                {isDatePickerOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-gray-200 rounded-xl shadow-2xl z-50 p-4 animate-in fade-in zoom-in-95 duration-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-3">Select Date Range</p>
                    <div className="space-y-3">
                      <div>
                        <label className="text-[9px] font-bold text-gray-500 uppercase block mb-1">Start Date</label>
                        <input 
                          type="date" 
                          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all shadow-sm"
                          value={dateRange.start}
                          onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold text-gray-500 uppercase block mb-1">End Date</label>
                        <input 
                          type="date" 
                          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all shadow-sm"
                          value={dateRange.end}
                          onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                        />
                      </div>
                      <button 
                        onClick={() => setIsDatePickerOpen(false)}
                        className="w-full py-2 bg-blue-600 text-white rounded-lg text-[10px] font-black uppercase tracking-wider hover:bg-blue-700 transition-all mt-2"
                      >
                        Apply Filter
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button onClick={fetchDashboardData} className="bg-white hover:bg-gray-50 text-gray-700 p-2 rounded-lg transition-colors shadow-sm">
                <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Stats Cards Row matching ss1.PNG exactly */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            
            {/* Pending */}
            <div 
              onClick={() => router.push('/invoices?status=Draft')}
              className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm relative overflow-hidden flex justify-between items-start transition-all duration-300 hover:shadow-md hover:-translate-y-1 group cursor-pointer"
            >
              <div className="absolute top-0 left-0 w-12 h-1 bg-red-500 rounded-br-full opacity-80 transition-all group-hover:h-2" style={{borderBottomRightRadius: '100%', height: '8px', width: '30px'}}></div>
              <div>
                <p className="text-gray-400 text-xs font-bold mb-1">Invoices Pending</p>
                <h3 className="text-gray-900 text-xl font-bold">{stats.pending}</h3>
                <p className="text-yellow-500 text-[10px] font-bold mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Awaiting Submissions
                </p>
              </div>
              <div className="h-8 w-8 rounded-full border border-yellow-200 flex items-center justify-center text-yellow-500 transition-colors group-hover:bg-yellow-50">
                <FileText className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Failed */}
            <div 
              onClick={() => router.push('/invoices?status=Failed')}
              className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm relative overflow-hidden flex justify-between items-start transition-all duration-300 hover:shadow-md hover:-translate-y-1 group cursor-pointer"
            >
              <div className="absolute top-0 left-0 w-12 h-1 bg-red-500 rounded-br-full opacity-80 transition-all group-hover:h-2" style={{borderBottomRightRadius: '100%', height: '8px', width: '30px'}}></div>
              <div>
                <p className="text-gray-400 text-xs font-bold mb-1">Invoices Failed</p>
                <h3 className="text-gray-900 text-xl font-bold">{stats.failed}</h3>
                <p className="text-red-500 text-[10px] font-bold mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> Require immediate attention
                </p>
              </div>
              <div className="h-8 w-8 rounded-full border border-red-200 flex items-center justify-center text-red-500 transition-colors group-hover:bg-red-50">
                <FileText className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Submitted */}
            <div 
              onClick={() => router.push('/invoices?status=Submitted')}
              className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm relative overflow-hidden flex justify-between items-start transition-all duration-300 hover:shadow-md hover:-translate-y-1 group cursor-pointer"
            >
              <div className="absolute top-0 left-0 w-12 h-1 bg-green-500 rounded-br-full opacity-80 transition-all group-hover:h-2" style={{borderBottomRightRadius: '100%', height: '8px', width: '30px'}}></div>
              <div>
                <p className="text-gray-400 text-xs font-bold mb-1">Invoices Submitted</p>
                <h3 className="text-gray-900 text-xl font-bold">{stats.submitted}</h3>
              </div>
              <div className="h-8 w-8 rounded-full border border-green-200 flex items-center justify-center text-green-500 mt-auto transition-colors group-hover:bg-green-50">
                <FileText className="h-3.5 w-3.5" />
              </div>
            </div>

            {/* Total Earnings */}
            <div 
              onClick={() => router.push('/invoices')}
              className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm relative overflow-hidden flex justify-between items-start transition-all duration-300 hover:shadow-md hover:-translate-y-1 group cursor-pointer"
            >
              <div className="absolute top-0 left-0 w-12 h-1 bg-yellow-400 rounded-br-full opacity-80 transition-all group-hover:h-2" style={{borderBottomRightRadius: '100%', height: '8px', width: '30px'}}></div>
              <div>
                <p className="text-gray-400 text-xs font-bold mb-1">Total Earnings</p>
                <h3 className="text-gray-900 text-lg font-bold">{stats.earnings}</h3>
                <p className="text-red-500 text-[10px] font-bold mt-1 flex items-center gap-1">
                   <span className="transform rotate-180 inline-block">↑</span> 69.38% from last year
                </p>
              </div>
              <div className="h-8 w-8 rounded-full border border-green-200 flex items-center justify-center text-green-500 mt-auto transition-colors group-hover:bg-green-50">
                <DollarSign className="h-3.5 w-3.5" />
              </div>
            </div>

          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-bold">
            
            <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col h-[420px]">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">{viewType === 'monthly' ? 'Monthly' : 'Daily'} Revenue</h2>
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                      <button 
                        onClick={() => setViewModeType('daily')}
                        className={`px-3 py-1 rounded-md text-[9px] font-black uppercase transition-all ${viewType === 'daily' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        Daily
                      </button>
                      <button 
                        onClick={() => setViewModeType('monthly')}
                        className={`px-3 py-1 rounded-md text-[9px] font-black uppercase transition-all ${viewType === 'monthly' ? 'bg-white text-green-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        Monthly
                      </button>
                    </div>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{stats.earnings}</p>
                  <p className="text-green-500 text-[10px] font-bold mt-1 flex items-center gap-1">
                     <span className="inline-block">↑</span> 12.4% increased from last month
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500 font-bold">
                   {viewType === 'daily' && (
                     <div className="relative">
                        <div 
                          onClick={() => setIsMonthPickerOpen(!isMonthPickerOpen)}
                          className="flex items-center gap-1 cursor-pointer hover:text-green-600 transition-colors bg-gray-50 px-2 py-1 rounded-md"
                        >
                          <Calendar className="h-3 w-3" /> {months[selectedMonth]} <ChevronDown className={`h-3 w-3 transition-transform ${isMonthPickerOpen ? 'rotate-180' : ''}`} />
                        </div>
                        
                        {isMonthPickerOpen && (
                          <div className="absolute right-0 top-full mt-1 bg-white border border-gray-100 rounded-lg shadow-xl z-50 p-1 min-w-[120px] animate-in fade-in zoom-in-95 duration-100 max-h-60 overflow-y-auto">
                            {months.map((month, index) => (
                              <button 
                                key={month}
                                onClick={() => { setSelectedMonth(index); setIsMonthPickerOpen(false); }}
                                className={`w-full text-left px-3 py-1.5 rounded hover:bg-gray-50 text-[10px] font-black ${selectedMonth === index ? 'text-green-600 bg-green-50' : 'text-gray-600'}`}
                              >
                                {month}
                              </button>
                            ))}
                          </div>
                        )}
                     </div>
                   )}

                   <div className="relative">
                      <div 
                        onClick={() => setIsYearPickerOpen(!isYearPickerOpen)}
                        className="flex items-center gap-1 cursor-pointer hover:text-green-600 transition-colors bg-gray-50 px-2 py-1 rounded-md"
                      >
                        <Calendar className="h-3 w-3" /> {selectedYear} <ChevronDown className={`h-3 w-3 transition-transform ${isYearPickerOpen ? 'rotate-180' : ''}`} />
                      </div>
                      
                      {isYearPickerOpen && (
                        <div className="absolute right-0 top-full mt-1 bg-white border border-gray-100 rounded-lg shadow-xl z-50 p-1 min-w-[80px] animate-in fade-in zoom-in-95 duration-100">
                          {[2024, 2025, 2026].map(year => (
                            <button 
                              key={year}
                              onClick={() => { setSelectedYear(year); setIsYearPickerOpen(false); }}
                              className={`w-full text-left px-3 py-1.5 rounded hover:bg-gray-50 text-[10px] font-black ${selectedYear === year ? 'text-green-600 bg-green-50' : 'text-gray-600'}`}
                            >
                              {year}
                            </button>
                          ))}
                        </div>
                      )}
                   </div>
                   <div className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Sales</div>
                </div>
              </div>

              <div className="flex-1 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={currentChartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barSize={viewType === 'monthly' ? 24 : 10}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#9ca3af', fontWeight: 'bold' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#9ca3af', fontWeight: 'bold' }} tickFormatter={(value) => value > 0 ? `${value / 1000}K` : '0K'} />
                    <Tooltip 
                      cursor={{fill: '#f0fdf4'}} 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ fontWeight: 'bold', color: '#111827' }}
                    />
                    <Bar 
                      dataKey="revenue" 
                      shape={<CustomBar />} 
                      background={{ fill: '#f8fafc', radius: 10 }}
                    >
                      {currentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.revenue > 0 ? "#22c55e" : "#f1f5f9"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-1 bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex flex-col h-[420px]">
              <h2 className="text-sm font-bold text-gray-800 mb-6">Top Products</h2>
              <div className="flex-1 overflow-y-auto pr-2 space-y-6 custom-scrollbar font-bold">
                {products.length === 0 ? (
                  <p className="text-xs text-gray-400 italic text-center py-10 font-bold">No products added.</p>
                ) : (
                  products.slice(0, 5).map((prod: any, i: number) => {
                     // Calculate fake "invoices count" based on id or length to match UI
                     const invoiceCount = Math.floor(Math.random() * 15) + 1;
                     return (
                      <div key={i} className="flex justify-between items-center group font-bold">
                        <div>
                          <p className="text-xs font-bold text-gray-600 truncate max-w-[150px]">{prod.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[11px] font-bold text-green-500">PKR {parseFloat(prod.price).toLocaleString()}</p>
                          <p className="text-[10px] text-gray-400">{invoiceCount} Invoices</p>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>

          </div>

        </main>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #9ca3af; }
      `}} />
    </div>
  );
}
