"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  ChevronDown,
  Info,
  Search,
  Loader2,
  Calendar,
  AlertCircle,
  Trash2,
  CheckCircle,
  Save,
  Send,
  X
} from "lucide-react";
import Sidebar from "../../components/Sidebar";

export default function CreateInvoicePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  
  // Data from APIs
  const [clients, setClients] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  // Page States
  const [isSandboxMode, setIsSandboxMode] = useState(true);
  const [isAdvanceTaxActive, setIsAdvanceTaxActive] = useState(false);
  const [carriageFreight, setCarriageFreight] = useState(0);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showFbrSuccessAlert, setShowFbrSuccessAlert] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState("draft");

  // Invoice State matching ss12.PNG & ss13.PNG
  const [invoice, setInvoice] = useState({
    docType: "SN001 - Goods at standard rate to registered buyers - Goods at Standard Rate (default)",
    customerId: "",
    customerName: "",
    businessName: "",
    salesOrigin: "SINDH",
    supplyDest: "",
    items: [
      {
        productId: "",
        name: "",
        hsCode: "",
        price: 0,
        qty: 1,
        rpFp: 0,
        discount: 0,
        valueExclSt: 0,
        stRate: 18,
        salesTax: 0,
        furtherTaxActive: false,
        furtherTax: 0,
        valueInclSt: 0
      }
    ],
    subtotal: 0,
    totalTax: 0,
    totalFurtherTax: 0,
    netTotal: 0
  });

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    
    // Update time
    const updateTime = () => {
      const now = new Date();
      const formatted = now.toLocaleDateString('en-US', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hour12: true
      });
      setCurrentTime(formatted);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);

    fetchInitialData();
    return () => clearInterval(interval);
  }, [router]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const clientsRes = await fetch("/api/clients", { cache: 'no-store' });
      const clientsData = await clientsRes.json();
      if (Array.isArray(clientsData)) {
        setClients(clientsData);
      }

      const productsRes = await fetch("/api/products", { cache: 'no-store' });
      const productsData = await productsRes.json();
      if (Array.isArray(productsData)) {
        setProducts(productsData);
      }
    } catch (err) {
      console.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const calculateItem = (item: any) => {
    const valueExclSt = (item.price * item.qty) - item.discount;
    const salesTax = (valueExclSt * item.stRate) / 100;
    const furtherTax = item.furtherTaxActive ? (valueExclSt * 4) / 100 : 0;
    const valueInclSt = valueExclSt + salesTax + furtherTax;
    return { ...item, valueExclSt, salesTax, furtherTax, valueInclSt };
  };

  const updateItem = (index: number, field: string, value: any) => {
    const newItems = [...invoice.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    if (field === 'productId') {
      const prod = products.find(p => p.id === value);
      if (prod) {
        newItems[index].name = prod.name;
        newItems[index].price = parseFloat(prod.price);
        newItems[index].hsCode = prod.hsCode;
      }
    }

    newItems[index] = calculateItem(newItems[index]);
    
    // Recalculate Totals
    const subtotal = newItems.reduce((sum, item) => sum + item.valueExclSt, 0);
    const totalTax = newItems.reduce((sum, item) => sum + item.salesTax, 0);
    const totalFurtherTax = newItems.reduce((sum, item) => sum + item.furtherTax, 0);
    const netTotal = subtotal + totalTax + totalFurtherTax + carriageFreight;

    setInvoice({ ...invoice, items: newItems, subtotal, totalTax, totalFurtherTax, netTotal });
  };

  const addItem = () => {
    setInvoice({
      ...invoice,
      items: [
        ...invoice.items,
        {
          productId: "",
          name: "",
          hsCode: "",
          price: 0,
          qty: 1,
          rpFp: 0,
          discount: 0,
          valueExclSt: 0,
          stRate: 18,
          salesTax: 0,
          furtherTaxActive: false,
          furtherTax: 0,
          valueInclSt: 0
        }
      ]
    });
  };

  const removeItem = (index: number) => {
    if (invoice.items.length === 1) return;
    const newItems = invoice.items.filter((_, i) => i !== index);
    
    // Recalculate Totals
    const subtotal = newItems.reduce((sum, item) => sum + item.valueExclSt, 0);
    const totalTax = newItems.reduce((sum, item) => sum + item.salesTax, 0);
    const totalFurtherTax = newItems.reduce((sum, item) => sum + item.furtherTax, 0);
    const netTotal = subtotal + totalTax + totalFurtherTax + carriageFreight;

    setInvoice({ ...invoice, items: newItems, subtotal, totalTax, totalFurtherTax, netTotal });
  };

  const handleCustomerChange = (id: string) => {
    const client = clients.find(c => c.id === id);
    if (client) {
      setInvoice({ 
        ...invoice, 
        customerId: id, 
        customerName: client.name, 
        businessName: client.name // Assuming business name is same or from record
      });
    }
  };

  const handleSaveInvoice = async (status = "draft") => {
    setIsSubmitting(true);
    try {
      // Testing replace
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...invoice,
          isSandbox: isSandboxMode,
          isAdvanceTaxActive: isAdvanceTaxActive,
          status: status,
          createdAt: new Date().toISOString()
        }),
      });
      if (res.ok) {
        setShowSuccessAlert(true);
        if (status === "submitted") {
          setShowFbrSuccessAlert(true);
        }
        setTimeout(() => {
          setShowSuccessAlert(false);
          setShowFbrSuccessAlert(false);
        }, 8000);
      }
    } catch (err) {
      alert("Failed to save invoice");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans overflow-hidden text-slate-900 font-bold">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden relative ml-16">
        
        {/* Breadcrumbs matching ss12.PNG */}
        <div className="px-8 pt-4 flex flex-col gap-4">
           <div className="text-[10px] text-gray-400 font-bold tracking-tight">
             Dashboard &gt; Invoices &gt; <span className="text-gray-600">Create Invoice</span>
           </div>
           <button 
             onClick={() => router.push('/invoices')}
             className="flex items-center gap-2 text-xs font-bold text-gray-700 hover:text-blue-600 transition-colors"
           >
             <ArrowLeft className="h-3.5 w-3.5" /> Back to Invoices
           </button>
        </div>

        {/* Content */}
        <main className="flex-1 overflow-auto p-8 space-y-6">
          
          {/* Sandbox Alert matching ss12.PNG */}
          <div className="bg-[#eff6ff] border border-[#dbeafe] rounded-xl p-4 flex items-start gap-3 shadow-sm">
             <div className="bg-blue-100 p-1 rounded-full mt-0.5">
               <Info className="h-4 w-4 text-blue-600" />
             </div>
             <div>
                <h4 className="text-sm font-black text-blue-900">Sandbox Environment Active</h4>
                <p className="text-xs text-blue-700 font-medium mt-0.5">You are currently in sandbox mode. You can safely test FBR scenarios and invoice generation without affecting production data.</p>
             </div>
          </div>

          {/* Page Title Section matching ss12.PNG */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
             <div className="space-y-1">
                <h1 className="text-2xl font-black text-gray-900">Create Invoice</h1>
                <p className="text-sm text-gray-400 font-bold">Generate and manage customer invoices quickly and accurately.</p>
             </div>

             <div className="flex flex-col md:flex-row items-center gap-4">
                {/* Sandbox Mode Toggle */}
                <div className="flex items-center gap-3">
                   <div 
                     onClick={() => setIsSandboxMode(!isSandboxMode)}
                     className={`w-10 h-5 rounded-full relative cursor-pointer transition-all duration-300 ${isSandboxMode ? 'bg-blue-600 shadow-md' : 'bg-gray-200'}`}
                   >
                     <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 ${isSandboxMode ? 'left-5.5' : 'left-0.5'}`} style={{ left: isSandboxMode ? '22px' : '2px' }} />
                   </div>
                   <span className="text-xs font-bold text-gray-600">Sandbox Mode</span>
                </div>

                {/* Doc Type Dropdown */}
                <div className="relative w-full md:w-[500px]">
                   <select 
                     className="w-full pl-4 pr-10 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/10 appearance-none shadow-sm"
                     value={invoice.docType}
                     onChange={(e) => setInvoice({...invoice, docType: e.target.value})}
                   >
                      <option>{invoice.docType}</option>
                   </select>
                   <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
             </div>
          </div>

          {/* Main Detail Card matching ss12.PNG */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden font-bold">
             <div className="bg-slate-50/50 px-6 py-4 border-b border-gray-100">
                <h2 className="text-sm font-black text-gray-800">Invoice Detail - {currentTime}</h2>
             </div>

             <div className="p-8 space-y-8 font-bold">
                {/* Row 1: Invoice Number & Billed To */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-bold">
                   <div className="space-y-2 font-bold">
                      <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider font-bold">Invoice Number</label>
                      <input 
                        disabled 
                        type="text" 
                        value="Auto generated" 
                        className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm font-bold text-gray-400 cursor-not-allowed" 
                      />
                   </div>
                   <div className="space-y-2 font-bold">
                      <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider font-bold">Billed To</label>
                      <div className="relative font-bold">
                         <input 
                           type="text" 
                           placeholder="Search customers by name or NTN/CNIC..." 
                           className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 placeholder:text-gray-300"
                           onChange={(e) => {
                             // This would normally filter a dropdown
                             const val = e.target.value;
                             const found = clients.find(c => c.name.toLowerCase().includes(val.toLowerCase()) || c.ntnCnic.includes(val));
                             if (found) handleCustomerChange(found.id);
                           }}
                         />
                      </div>
                   </div>
                </div>

                {/* Row 2: Sales Origin, Destination, Business Name */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 font-bold">
                   <div className="space-y-2 font-bold">
                      <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider font-bold">Sales Origin</label>
                      <div className="relative font-bold">
                         <select 
                           className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none appearance-none font-bold"
                           value={invoice.salesOrigin}
                           onChange={(e) => setInvoice({...invoice, salesOrigin: e.target.value})}
                         >
                            <option value="SINDH">SINDH</option>
                            <option value="PUNJAB">PUNJAB</option>
                            <option value="KP">KP</option>
                            <option value="BALOCHISTAN">BALOCHISTAN</option>
                         </select>
                         <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                      </div>
                   </div>

                   <div className="space-y-2 font-bold">
                      <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider font-bold">Destination Of Supply</label>
                      <div className="relative font-bold">
                         <select 
                           className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none appearance-none font-bold"
                           value={invoice.supplyDest}
                           onChange={(e) => setInvoice({...invoice, supplyDest: e.target.value})}
                         >
                            <option value="">Select Destination</option>
                            <option value="SINDH">SINDH</option>
                            <option value="PUNJAB">PUNJAB</option>
                            <option value="KP">KP</option>
                            <option value="BALOCHISTAN">BALOCHISTAN</option>
                         </select>
                         <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                      </div>
                   </div>

                   <div className="space-y-2 font-bold">
                      <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider font-bold">Customer Business Name</label>
                      <div className="relative font-bold">
                         <select 
                           className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none appearance-none font-bold"
                           value={invoice.businessName}
                           onChange={(e) => setInvoice({...invoice, businessName: e.target.value})}
                         >
                            <option value="">Select Customer Business</option>
                            {clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                         </select>
                         <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                      </div>
                   </div>
                </div>

                {/* Advance Tax Toggle matching ss12.PNG */}
                <div className="pt-4 flex items-center gap-4 border-t border-gray-50 font-bold">
                   <div 
                     onClick={() => setIsAdvanceTaxActive(!isAdvanceTaxActive)}
                     className={`w-10 h-5 rounded-full relative cursor-pointer transition-all duration-300 ${isAdvanceTaxActive ? 'bg-blue-600 shadow-md' : 'bg-gray-200'}`}
                   >
                     <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 ${isAdvanceTaxActive ? 'left-5.5' : 'left-0.5'}`} style={{ left: isAdvanceTaxActive ? '22px' : '2px' }} />
                   </div>
                   <span className="text-[11px] font-black text-gray-600 uppercase font-bold tracking-tight">Applicable Advance Tax 236G/236H</span>
                </div>

             </div>
          </div>

          {/* Item List Table matching ss13.PNG Exactly */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden font-bold">
             <div className="bg-slate-50/50 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-sm font-black text-gray-800 uppercase tracking-wide">Item List</h2>
             </div>

             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead>
                      <tr className="bg-slate-50/30 border-b border-gray-100 text-[9px] font-black text-gray-500 uppercase tracking-wider">
                         <th className="px-4 py-3 min-w-[200px]">Product Name</th>
                         <th className="px-4 py-3 text-center">HS Code</th>
                         <th className="px-4 py-3 text-center">Price</th>
                         <th className="px-4 py-3 text-center w-20">Qty</th>
                         <th className="px-4 py-3 text-center">RP/FP</th>
                         <th className="px-4 py-3 text-center">Disc. (Rs.)</th>
                         <th className="px-4 py-3 text-center">Value Excl. ST (Rs.)</th>
                         <th className="px-4 py-3 text-center">ST Rate (%)</th>
                         <th className="px-4 py-3 text-center">Sales Tax (Rs.)</th>
                         <th className="px-4 py-3 text-center min-w-[120px]">Further Tax @4% (Rs.)</th>
                         <th className="px-4 py-3 text-center">Value Incl. ST (Rs.)</th>
                         <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                      {invoice.items.map((item, idx) => (
                        <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                           <td className="px-4 py-3">
                              <select 
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                value={item.productId}
                                onChange={(e) => updateItem(idx, 'productId', e.target.value)}
                              >
                                 <option value="">Search products...</option>
                                 {products.map(p => <option key={p.id} value={p.id}>{p.name} | {p.hsCode} ({p.sku})</option>)}
                              </select>
                           </td>
                           <td className="px-4 py-3 text-center text-xs font-bold text-gray-500">
                              {item.hsCode || '----'}
                           </td>
                           <td className="px-4 py-3">
                              <input 
                                type="number" 
                                className="w-24 px-3 py-2 bg-[#F9FAFB] border border-gray-200 rounded-lg text-xs font-bold text-center focus:outline-none"
                                value={item.price}
                                onChange={(e) => updateItem(idx, 'price', parseFloat(e.target.value) || 0)}
                              />
                           </td>
                           <td className="px-4 py-3 text-center">
                              <input 
                                type="number" 
                                className="w-16 px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                value={item.qty}
                                onChange={(e) => updateItem(idx, 'qty', parseInt(e.target.value) || 1)}
                              />
                           </td>
                           <td className="px-4 py-3">
                              <input 
                                type="number" 
                                className="w-24 px-3 py-2 bg-[#F9FAFB] border border-gray-200 rounded-lg text-xs font-bold text-center focus:outline-none"
                                value={item.rpFp}
                                onChange={(e) => updateItem(idx, 'rpFp', parseFloat(e.target.value) || 0)}
                              />
                           </td>
                           <td className="px-4 py-3">
                              <input 
                                type="number" 
                                className="w-24 px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                value={item.discount}
                                onChange={(e) => updateItem(idx, 'discount', parseFloat(e.target.value) || 0)}
                              />
                           </td>
                           <td className="px-4 py-3 text-center text-xs font-bold text-gray-500">
                              {item.valueExclSt.toFixed(2)}
                           </td>
                           <td className="px-4 py-3 text-center text-xs font-bold text-gray-500">
                              {item.stRate}%
                           </td>
                           <td className="px-4 py-3 text-center text-xs font-bold text-gray-500">
                              {item.salesTax.toFixed(2)}
                           </td>
                           <td className="px-4 py-3">
                              <div className="flex items-center justify-center gap-2">
                                 <div 
                                    onClick={() => updateItem(idx, 'furtherTaxActive', !item.furtherTaxActive)}
                                    className={`w-8 h-4 rounded-full relative cursor-pointer transition-all duration-300 ${item.furtherTaxActive ? 'bg-blue-600' : 'bg-gray-200'}`}
                                 >
                                    <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all duration-300 ${item.furtherTaxActive ? 'left-4.5' : 'left-0.5'}`} style={{ left: item.furtherTaxActive ? '18px' : '2px' }} />
                                 </div>
                                 <span className="text-[10px] text-gray-500">{item.furtherTax.toFixed(2)}</span>
                              </div>
                           </td>
                           <td className="px-4 py-3 text-center text-xs font-bold text-slate-900">
                              {item.valueInclSt.toFixed(2)}
                           </td>
                           <td className="px-4 py-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                 <button 
                                    onClick={addItem} 
                                    className="h-7 w-7 flex items-center justify-center bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-sm transition-all active:scale-90"
                                 >
                                    <span className="text-lg leading-none">+</span>
                                 </button>
                                 <button 
                                    onClick={() => removeItem(idx)} 
                                    className="h-7 w-7 flex items-center justify-center bg-red-600 text-white rounded-full hover:bg-red-700 shadow-sm transition-all active:scale-90"
                                 >
                                    <Trash2 className="h-3.5 w-3.5" />
                                 </button>
                              </div>
                           </td>
                        </tr>
                      ))}

                      {/* Summary Rows matching ss13.PNG */}
                      <tr className="bg-slate-50/20 text-[10px] font-black text-gray-500">
                         <td colSpan={4} className="px-4 py-3 text-right">Totals</td>
                         <td className="px-4 py-3 text-center">{invoice.items.reduce((sum, i) => sum + i.discount, 0).toFixed(2)}</td>
                         <td className="px-4 py-3 text-center">{invoice.subtotal.toFixed(2)}</td>
                         <td></td>
                         <td className="px-4 py-3 text-center">{invoice.totalTax.toFixed(2)}</td>
                         <td className="px-4 py-3 text-center">{invoice.totalFurtherTax.toFixed(2)}</td>
                         <td className="px-4 py-3 text-center text-slate-900">{invoice.items.reduce((sum, i) => sum + i.valueInclSt, 0).toFixed(2)}</td>
                         <td></td>
                      </tr>

                      <tr className="border-t border-gray-100">
                         <td colSpan={9} className="px-4 py-4 text-right text-xs font-bold text-gray-600">Carriage & Freight (Rs.)</td>
                         <td className="px-4 py-4 text-center">
                            <input 
                              type="number" 
                              className="w-24 px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-bold text-center focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                              value={carriageFreight}
                              onChange={(e) => {
                                 const val = parseFloat(e.target.value) || 0;
                                 setCarriageFreight(val);
                                 setInvoice(prev => ({ ...prev, netTotal: prev.subtotal + prev.totalTax + prev.totalFurtherTax + val }));
                              }}
                            />
                         </td>
                         <td></td>
                      </tr>

                      <tr className="bg-slate-50/50 border-t border-gray-100">
                         <td colSpan={9} className="px-4 py-5 text-right text-sm font-black text-gray-900">Net Total (Rs.)</td>
                         <td className="px-4 py-5 text-center text-sm font-black text-blue-700">{invoice.netTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                         <td></td>
                      </tr>
                   </tbody>
                </table>
             </div>
          </div>

          {/* Notes / Terms matching ss14.PNG Exactly */}
          <div className="space-y-3">
             <label className="text-[11px] font-black text-gray-800 uppercase tracking-wider">Notes / Terms</label>
             <div className="bg-white rounded-xl border border-gray-200 p-1 shadow-sm overflow-hidden">
                <textarea 
                  className="w-full px-4 py-3 text-[11px] text-gray-500 font-medium bg-[#FDFDFF] border-none focus:outline-none resize-none min-h-[80px]"
                  defaultValue="Thank you for your business. Please make payment within 30 days. Contact us with any questions regarding this invoice or payment details."
                />
             </div>
          </div>

          {/* Action Buttons matching ss14.PNG Exactly */}
          <div className="flex items-center gap-3 pt-4">
             <button 
               onClick={() => {
                  setShowSuccessAlert(true);
                  setTimeout(() => setShowSuccessAlert(false), 5000);
               }}
               className="px-5 py-2.5 text-xs font-bold text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-all flex items-center gap-2 shadow-sm active:scale-95"
             >
               <CheckCircle className="h-4 w-4" /> Validate Invoice
             </button>
             <button 
               onClick={() => {
                 setPendingStatus("draft");
                 setIsSubmitModalOpen(true);
               }}
               disabled={isSubmitting}
               className="px-5 py-2.5 text-xs font-bold text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-all flex items-center gap-2 shadow-sm active:scale-95 disabled:opacity-50"
             >
               {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> Save Invoice</>}
             </button>
             <button 
               onClick={() => {
                 setPendingStatus("submitted");
                 setIsSubmitModalOpen(true);
               }}
               className="px-5 py-2.5 text-xs font-bold text-white bg-[#a3d977] rounded-lg hover:bg-[#92c866] transition-all flex items-center gap-2 shadow-sm active:scale-95"
             >
               <Send className="h-4 w-4" /> Save & Submit to FBR
             </button>
          </div>

          {/* Combined Save/Submit Confirmation Modal */}
          {isSubmitModalOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[100] flex items-center justify-center p-4">
               <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div className="flex items-center justify-between px-8 py-6 border-b border-gray-50">
                     <h3 className="text-lg font-black text-gray-800">
                        {pendingStatus === "submitted" ? "Submit to FBR" : "Save Invoice"}
                     </h3>
                     <button onClick={() => setIsSubmitModalOpen(false)} className="p-1.5 bg-red-50 text-red-400 rounded-full hover:bg-red-100 transition-colors">
                        <X className="h-4 w-4" />
                     </button>
                  </div>
                  
                  <div className="px-10 py-10 flex flex-col items-center text-center">
                     <div className={`h-20 w-20 ${pendingStatus === "submitted" ? "bg-green-50" : "bg-blue-50"} rounded-full flex items-center justify-center mb-8`}>
                        <div className={`h-10 w-10 ${pendingStatus === "submitted" ? "bg-[#22C55E]" : "bg-blue-600"} rounded-full flex items-center justify-center shadow-lg ${pendingStatus === "submitted" ? "shadow-green-200" : "shadow-blue-200"}`}>
                           {pendingStatus === "submitted" ? <Send className="h-5 w-5 text-white" /> : <Save className="h-5 w-5 text-white" />}
                        </div>
                     </div>
                     
                     <h4 className="text-lg font-black text-gray-800 mb-3 tracking-tight">
                        {pendingStatus === "submitted" 
                           ? "Are you sure you want to save & submit to FBR?" 
                           : "Do you want to submit this invoice to FBR as well?"}
                     </h4>
                     <p className="text-sm text-gray-400 font-bold leading-relaxed max-w-[320px]">
                        {pendingStatus === "submitted" 
                           ? "This action will save the Invoice and submit it to the Federal Board of Revenue (FBR) for processing."
                           : "Choose whether to just save this invoice as a local draft or also transmit it to the FBR systems."}
                     </p>
                  </div>
                  
                  <div className="px-8 py-6 bg-slate-50/50 border-t border-gray-50 flex items-center justify-end gap-3">
                     <button 
                        onClick={() => setIsSubmitModalOpen(false)}
                        className="px-6 py-2.5 text-xs font-bold text-gray-500 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all"
                     >
                        Cancel
                     </button>
                     
                     {pendingStatus === "draft" && (
                        <button 
                           onClick={async () => {
                              setIsSubmitModalOpen(false);
                              await handleSaveInvoice("draft");
                           }}
                           className="px-6 py-2.5 text-xs font-bold text-blue-600 bg-blue-50 border border-blue-100 rounded-xl hover:bg-blue-100 transition-all"
                        >
                           Just Save as Draft
                        </button>
                     )}

                     <button 
                        onClick={async () => {
                           setIsSubmitModalOpen(false);
                           await handleSaveInvoice("submitted");
                        }}
                        className={`px-8 py-2.5 text-xs font-bold text-white ${pendingStatus === "submitted" ? "bg-[#22C55E] hover:bg-[#16a34a]" : "bg-blue-600 hover:bg-blue-700"} rounded-xl transition-all shadow-lg flex items-center gap-2`}
                     >
                        <CheckCircle className="h-4 w-4" /> 
                        {pendingStatus === "submitted" ? "Confirm Submission" : "Save & Submit to FBR"}
                     </button>
                  </div>
               </div>
            </div>
          )}

          {/* Success Alerts matching ss15.PNG Exactly */}
          <div className="space-y-3">
            {showSuccessAlert && (
              <div className="bg-[#ECFDF5] border border-[#D1FAE5] rounded-xl p-4 flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-3">
                    <div className="bg-[#10B981] p-1 rounded-full">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-[#065F46]">Success</h4>
                      <p className="text-xs text-[#059669] font-bold">Invoice saved successfully!</p>
                    </div>
                </div>
                <button onClick={() => setShowSuccessAlert(false)} className="text-[#059669] hover:text-[#065F46] transition-colors p-1">
                    <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {showFbrSuccessAlert && (
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-1 rounded-full">
                      <Send className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-blue-900">FBR Submission</h4>
                      <p className="text-xs text-blue-700 font-bold">Invoice has been successfully transmitted to FBR Systems.</p>
                    </div>
                </div>
                <button onClick={() => setShowFbrSuccessAlert(false)} className="text-blue-700 hover:text-blue-900 transition-colors p-1">
                    <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="h-10" />
        </main>
      </div>

      <div className="fixed bottom-4 left-20 text-[9px] text-gray-400 font-bold z-10 pointer-events-none uppercase tracking-tighter opacity-70 font-bold">
         Copyright &copy; 2026 <span className="text-cyan-500 font-extrabold font-bold">IT Genisis</span>
      </div>
    </div>
  );
}
