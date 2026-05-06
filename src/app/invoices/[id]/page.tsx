"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Mail, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Building,
  User,
  Hash,
  Loader2
} from "lucide-react";
import Sidebar from "../../components/Sidebar";

export default function ViewInvoicePage() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState<any>(null);
  const [settings, setSettings] = useState<any>({
    companyName: "IT Genisis",
    address: "Karachi, Pakistan",
    ntn: "1234567-8",
    phone: "+92 000 0000000",
    email: "info@itgenisis.com"
  });

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    fetchInvoice();
    fetchSettings();
  }, [router, params.id]);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings", { cache: 'no-store' });
      const data = await res.json();
      setSettings(data);
    } catch (err) {
      console.error("Failed to fetch settings");
    }
  };

  const fetchInvoice = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/invoices", { cache: 'no-store' });
      const data = await res.json();
      const found = data.find((inv: any) => inv.id === params.id);
      setInvoice(found);
    } catch (err) {
      console.error("Failed to fetch invoice");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-bold">
       <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
    </div>
  );

  if (!invoice) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-bold">
       <p className="text-gray-500">Invoice not found.</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans overflow-hidden print:bg-white">
      <div className="print:hidden">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden relative ml-16 print:ml-0">
        {/* Header - Hidden on Print */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-40 print:hidden">
           <div className="flex items-center gap-4">
              <button onClick={() => router.push('/invoices')} className="p-2 hover:bg-gray-50 rounded-lg text-gray-400 font-bold"><ArrowLeft className="h-5 w-5" /></button>
              <h1 className="text-xl font-bold text-gray-900 font-bold font-bold">Invoice #{invoice.id.slice(-6).toUpperCase()}</h1>
           </div>
          
          <div className="flex items-center gap-3">
             <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 active:scale-95 transition-all">
               <Printer className="h-4 w-4" /> Print
             </button>
             <button className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md active:scale-95 transition-all">
               <Download className="h-4 w-4" /> Download PDF
             </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-8 z-0 flex justify-center bg-slate-100/50 print:p-0 print:bg-white">
          
          {/* Invoice Paper A4 Style */}
          <div className="w-full max-w-[850px] bg-white shadow-2xl rounded-3xl p-12 min-h-[1100px] flex flex-col border border-gray-100 print:shadow-none print:rounded-none print:border-none">
            
            {/* Invoice Top: Brand and Info */}
            <div className="flex justify-between items-start mb-16">
               <div>
                  <div className="flex items-center gap-2 mb-4">
                     <div className="bg-blue-600 p-2 rounded-xl text-white font-bold text-2xl leading-none">IT</div>
                     <span className="text-3xl font-extrabold text-[#1e293b] tracking-tighter">{settings.companyName || "IT Genisis"}</span>
                  </div>
                  <div className="space-y-1 text-sm text-gray-500 font-medium font-bold">
                     <p>{settings.address}</p>
                     <p>NTN: {settings.ntn}</p>
                     <p>{settings.phone}</p>
                     <p>{settings.email}</p>
                  </div>
               </div>
               <div className="text-right">
                  <h2 className="text-5xl font-black text-slate-100 uppercase tracking-tighter mb-4 select-none">Invoice</h2>
                  <div className="space-y-2">
                     <div className="flex justify-end items-center gap-3">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-bold font-bold">Invoice Number</span>
                        <span className="text-sm font-bold text-gray-900 font-bold font-bold font-bold">#{invoice.id.slice(-8).toUpperCase()}</span>
                     </div>
                     <div className="flex justify-end items-center gap-3 font-bold">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-bold font-bold">Invoice Date</span>
                        <span className="text-sm font-bold text-gray-900 font-bold font-bold font-bold font-bold">{new Date(invoice.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                     </div>
                     <div className="flex justify-end items-center gap-3 font-bold font-bold">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-bold font-bold font-bold font-bold">Status</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                           invoice.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}>{invoice.status}</span>
                     </div>
                  </div>
               </div>
            </div>

            {/* Bill To Section */}
            <div className="grid grid-cols-2 gap-12 mb-16 border-y border-gray-100 py-10 font-bold">
               <div>
                  <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-4 font-bold">Bill To:</p>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 font-bold font-bold font-bold font-bold">{invoice.customerName}</h3>
                  <div className="space-y-1 text-sm text-gray-500 font-medium font-bold font-bold">
                     <p>{invoice.customerEmail}</p>
                     <p>Pakistan</p>
                  </div>
               </div>
               <div className="text-right font-bold">
                  <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-4 font-bold">Payment Details:</p>
                  <div className="space-y-1 text-sm text-gray-500 font-medium font-bold">
                     <p>Bank: HBL Pakistan</p>
                     <p>A/C Name: {settings.companyName}</p>
                     <p>IBAN: PK00HBL1234567890</p>
                  </div>
               </div>
            </div>

            {/* Table Section */}
            <div className="flex-1 mb-16 font-bold">
               <table className="w-full text-left font-bold">
                  <thead>
                     <tr className="border-b-2 border-slate-900 font-bold">
                        <th className="py-4 text-[11px] font-black text-slate-900 uppercase tracking-widest font-bold">Item Description</th>
                        <th className="py-4 text-center text-[11px] font-black text-slate-900 uppercase tracking-widest w-24 font-bold font-bold">Qty</th>
                        <th className="py-4 text-right text-[11px] font-black text-slate-900 uppercase tracking-widest w-32 font-bold font-bold">Unit Price</th>
                        <th className="py-4 text-right text-[11px] font-black text-slate-900 uppercase tracking-widest w-32 font-bold font-bold">Total</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-bold">
                     {invoice.items.map((item: any, i: number) => (
                        <tr key={i} className="font-bold">
                           <td className="py-6 font-bold">
                              <p className="text-sm font-bold text-gray-900 font-bold font-bold font-bold">{item.name}</p>
                           </td>
                           <td className="py-6 text-center text-sm font-bold text-gray-600 font-bold font-bold">{item.quantity}</td>
                           <td className="py-6 text-right text-sm font-bold text-gray-600 font-bold font-bold font-bold">PKR {parseFloat(item.price).toLocaleString()}</td>
                           <td className="py-6 text-right text-sm font-bold text-gray-900 font-bold font-bold font-bold font-bold font-bold font-bold">PKR {parseFloat(item.total).toLocaleString()}</td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>

            {/* Footer Summary */}
            <div className="border-t-2 border-slate-900 pt-8 flex justify-end font-bold">
               <div className="w-80 space-y-3 font-bold">
                  <div className="flex justify-between text-sm font-bold">
                     <span className="text-gray-400">Subtotal</span>
                     <span className="text-gray-900">PKR {(invoice.subtotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  
                  {invoice.totalTax > 0 && (
                    <div className="flex justify-between text-sm font-bold">
                       <span className="text-gray-400">Sales Tax (GST)</span>
                       <span className="text-gray-900">PKR {(invoice.totalTax || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}

                  {invoice.totalFurtherTax > 0 && (
                    <div className="flex justify-between text-sm font-bold">
                       <span className="text-gray-400">Further Tax (4%)</span>
                       <span className="text-gray-900">PKR {(invoice.totalFurtherTax || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-4 border-t border-gray-100 font-bold">
                     <span className="text-base font-black text-slate-900 uppercase">Total Amount</span>
                     <span className="text-2xl font-black text-blue-600 font-bold">PKR {(invoice.netTotal || invoice.total || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
               </div>
            </div>

            {/* Notes Section */}
            <div className="mt-20 pt-10 border-t border-gray-100 font-bold font-bold font-bold font-bold">
               <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 font-bold font-bold">Terms & Notes:</p>
               <p className="text-[11px] text-gray-500 leading-relaxed font-medium font-bold font-bold font-bold">
                  Please pay within 15 days of the invoice date. Thank you for choosing {settings.companyName}. 
                  This is a computer-generated invoice and does not require a physical signature.
               </p>
            </div>

          </div>

          <div className="h-20 print:hidden" />
        </main>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page { margin: 0; size: auto; }
          body { background: white; -webkit-print-color-adjust: exact; }
        }
      `}} />
    </div>
  );
}
