"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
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
import Sidebar from "../../../components/Sidebar";

export default function EditInvoicePage() {
  const router = useRouter();
  const params = useParams();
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

  // Invoice State
  const [invoice, setInvoice] = useState<any>({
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
  }, [router, params.id]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [clientsRes, productsRes, invoicesRes] = await Promise.all([
        fetch("/api/clients", { cache: 'no-store' }),
        fetch("/api/products", { cache: 'no-store' }),
        fetch("/api/invoices", { cache: 'no-store' })
      ]);

      const clientsData = await clientsRes.json();
      const productsData = await productsRes.json();
      const invoicesData = await invoicesRes.json();

      if (Array.isArray(clientsData)) setClients(clientsData);
      if (Array.isArray(productsData)) setProducts(productsData);

      const found = invoicesData.find((inv: any) => inv.id === params.id);
      if (found) {
        setInvoice(found);
        setIsSandboxMode(found.isSandbox !== undefined ? found.isSandbox : true);
        setIsAdvanceTaxActive(found.isAdvanceTaxActive || false);
        setCarriageFreight(found.carriageFreight || 0);
      } else {
        alert("Invoice not found");
        router.push("/invoices");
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
    const newItem = {
      productId: "",
      name: "",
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
    };
    setInvoice({ ...invoice, items: [...invoice.items, newItem] });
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
        businessName: client.name 
      });
    }
  };

  const handleUpdateInvoice = async (status = "draft") => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/invoices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...invoice,
          isSandbox: isSandboxMode,
          isAdvanceTaxActive: isAdvanceTaxActive,
          carriageFreight: carriageFreight,
          status: status,
          updatedAt: new Date().toISOString()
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
          if (status === "submitted") router.push("/invoices");
        }, 3000);
      }
    } catch (err) {
      alert("Failed to update invoice");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
       <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans overflow-hidden text-slate-900 font-bold">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden relative ml-16">
        
        <div className="px-8 pt-4 flex flex-col gap-4">
           <div className="text-[10px] text-gray-400 font-bold tracking-tight">
             Dashboard &gt; Invoices &gt; <span className="text-gray-600">Edit Invoice</span>
           </div>
           <button 
             onClick={() => router.push('/invoices')}
             className="flex items-center gap-2 text-xs font-bold text-gray-700 hover:text-blue-600 transition-colors"
           >
             <ArrowLeft className="h-3.5 w-3.5" /> Back to Invoices
           </button>
        </div>

        <main className="flex-1 overflow-auto p-8 space-y-6">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
             <div className="space-y-1">
                <h1 className="text-2xl font-black text-gray-900">Edit Invoice #{params.id?.toString().slice(-6).toUpperCase()}</h1>
                <p className="text-sm text-gray-400 font-bold">Update and manage your draft invoice details.</p>
             </div>

             <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="flex items-center gap-3">
                   <div 
                     onClick={() => setIsSandboxMode(!isSandboxMode)}
                     className={`w-10 h-5 rounded-full relative cursor-pointer transition-all duration-300 ${isSandboxMode ? 'bg-blue-600 shadow-md' : 'bg-gray-200'}`}
                   >
                     <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300`} style={{ left: isSandboxMode ? '22px' : '2px' }} />
                   </div>
                   <span className="text-xs font-bold text-gray-600">Sandbox Mode</span>
                </div>
             </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider">Invoice Number</label>
                      <input 
                        disabled 
                        type="text" 
                        value={invoice.id?.toUpperCase() || ""} 
                        className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm font-bold text-gray-400 cursor-not-allowed" 
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider">Billed To</label>
                      <select 
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none"
                        value={invoice.customerId}
                        onChange={(e) => handleCustomerChange(e.target.value)}
                      >
                         <option value="">Select Customer</option>
                         {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider">Sales Origin</label>
                      <select 
                        className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm font-bold focus:outline-none"
                        value={invoice.salesOrigin}
                        onChange={(e) => setInvoice({...invoice, salesOrigin: e.target.value})}
                      >
                         <option value="SINDH">SINDH</option>
                         <option value="PUNJAB">PUNJAB</option>
                         <option value="KP">KP</option>
                         <option value="BALOCHISTAN">BALOCHISTAN</option>
                      </select>
                   </div>
                   <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider">Destination</label>
                      <select 
                        className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm font-bold focus:outline-none"
                        value={invoice.supplyDest}
                        onChange={(e) => setInvoice({...invoice, supplyDest: e.target.value})}
                      >
                         <option value="SINDH">SINDH</option>
                         <option value="PUNJAB">PUNJAB</option>
                         <option value="KP">KP</option>
                         <option value="BALOCHISTAN">BALOCHISTAN</option>
                      </select>
                   </div>
                   <div className="space-y-2">
                      <label className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider">Business Name</label>
                      <input 
                        type="text"
                        className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold"
                        value={invoice.businessName || ""}
                        onChange={(e) => setInvoice({...invoice, businessName: e.target.value})}
                      />
                   </div>
                </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
             <table className="w-full text-left">
                <thead>
                   <tr className="bg-slate-50 border-b border-gray-100 text-[10px] font-black text-gray-500 uppercase">
                      <th className="px-6 py-4">Item</th>
                      <th className="px-6 py-4 text-center">Price</th>
                      <th className="px-6 py-4 text-center">Qty</th>
                      <th className="px-6 py-4 text-center">Disc.</th>
                      <th className="px-6 py-4 text-right">Total</th>
                      <th className="px-6 py-4 text-right">Action</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                   {invoice.items?.map((item: any, idx: number) => (
                     <tr key={idx}>
                        <td className="px-6 py-4">
                           <select 
                             className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs font-bold"
                             value={item.productId}
                             onChange={(e) => updateItem(idx, 'productId', e.target.value)}
                           >
                              <option value="">Select Product</option>
                              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                           </select>
                        </td>
                        <td className="px-6 py-4">
                           <input type="number" className="w-24 px-3 py-2 border border-gray-200 rounded-lg text-xs font-bold text-center" value={item.price} onChange={(e) => updateItem(idx, 'price', parseFloat(e.target.value))} />
                        </td>
                        <td className="px-6 py-4">
                           <input type="number" className="w-16 px-3 py-2 border border-gray-200 rounded-lg text-xs font-bold text-center" value={item.qty} onChange={(e) => updateItem(idx, 'qty', parseInt(e.target.value))} />
                        </td>
                        <td className="px-6 py-4">
                           <input type="number" className="w-24 px-3 py-2 border border-gray-200 rounded-lg text-xs font-bold text-center" value={item.discount} onChange={(e) => updateItem(idx, 'discount', parseFloat(e.target.value))} />
                        </td>
                        <td className="px-6 py-4 text-right text-xs font-bold">PKR {item.valueInclSt?.toFixed(2)}</td>
                        <td className="px-6 py-4 text-right">
                           <button onClick={() => removeItem(idx)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                        </td>
                     </tr>
                   ))}
                </tbody>
             </table>
             <div className="p-4 border-t border-gray-50">
                <button onClick={addItem} className="text-blue-600 text-xs font-bold hover:underline">+ Add Item</button>
             </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
             <button 
               onClick={() => {
                 setPendingStatus("draft");
                 setIsSubmitModalOpen(true);
               }}
               disabled={isSubmitting}
               className="px-6 py-2.5 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all flex items-center gap-2"
             >
               {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> Save Changes</>}
             </button>
             <button 
               onClick={() => {
                 setPendingStatus("submitted");
                 setIsSubmitModalOpen(true);
               }}
               className="px-6 py-2.5 text-xs font-bold text-white bg-green-500 rounded-lg hover:bg-green-600 transition-all flex items-center gap-2"
             >
               <Send className="h-4 w-4" /> Save & Submit to FBR
             </button>
          </div>

          {isSubmitModalOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[100] flex items-center justify-center p-4">
               <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div className="px-8 py-6 border-b border-gray-50 flex justify-between">
                     <h3 className="text-lg font-black text-gray-800">{pendingStatus === "submitted" ? "Submit to FBR" : "Save Changes"}</h3>
                     <button onClick={() => setIsSubmitModalOpen(false)} className="text-gray-400"><X className="h-5 w-5" /></button>
                  </div>
                  <div className="p-10 text-center space-y-4">
                     <div className={`h-16 w-16 mx-auto rounded-full flex items-center justify-center ${pendingStatus === 'submitted' ? 'bg-green-100' : 'bg-blue-100'}`}>
                        {pendingStatus === 'submitted' ? <Send className="h-8 w-8 text-green-600" /> : <Save className="h-8 w-8 text-blue-600" />}
                     </div>
                     <h4 className="text-lg font-bold">Are you sure?</h4>
                     <p className="text-sm text-gray-500 font-bold">
                        {pendingStatus === 'submitted' 
                           ? "This will save the changes and transmit the invoice to FBR." 
                           : "This will save the changes to your draft invoice."}
                     </p>
                  </div>
                  <div className="px-8 py-6 bg-slate-50 flex justify-end gap-3">
                     <button onClick={() => setIsSubmitModalOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-500 bg-white border border-gray-200 rounded-lg">Cancel</button>
                     <button 
                        onClick={() => {
                           setIsSubmitModalOpen(false);
                           handleUpdateInvoice(pendingStatus);
                        }}
                        className={`px-6 py-2 text-xs font-bold text-white rounded-lg ${pendingStatus === 'submitted' ? 'bg-green-600' : 'bg-blue-600'}`}
                     >
                        Confirm
                     </button>
                  </div>
               </div>
            </div>
          )}

          <div className="fixed top-8 right-8 space-y-3 z-[200]">
            {showSuccessAlert && (
              <div className="bg-green-50 border border-green-100 rounded-xl p-4 flex items-center gap-3 shadow-lg animate-in slide-in-from-right-8">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <p className="text-xs font-bold text-green-700">Invoice updated successfully!</p>
              </div>
            )}
            {showFbrSuccessAlert && (
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center gap-3 shadow-lg animate-in slide-in-from-right-8">
                <Send className="h-5 w-5 text-blue-500" />
                <p className="text-xs font-bold text-blue-700">Transmitted to FBR!</p>
              </div>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}
