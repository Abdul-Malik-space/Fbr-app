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
  Package,
  Settings,
  Tag,
  Info
} from "lucide-react";
import * as XLSX from 'xlsx';
import Sidebar from "../components/Sidebar";
import ProfileDrawer from "../components/ProfileDrawer";

export default function ProductsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All");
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

  // Side Drawer States
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const [hsSearch, setHsSearch] = useState("");
  const [showHsSuggestions, setShowHsSuggestions] = useState(false);

  const sampleHsCodes = [
    { code: "8471.3010", label: "Laptop/Computer" },
    { code: "8517.1219", label: "Smartphone/Mobile" },
    { code: "8415.1011", label: "Air Conditioner" },
    { code: "1006.3010", label: "Basmati Rice" },
    { code: "2523.2900", label: "Portland Cement" },
    { code: "3102.1000", label: "Urea Fertilizer" },
    { code: "1701.9910", label: "Refined Sugar" },
    { code: "1516.2010", label: "Vegetable Ghee" },
    { code: "7214.2010", label: "Iron/Steel Bars" },
    { code: "3917.2310", label: "PVC Pipes" },
  ];

  const filteredHsSuggestions = sampleHsCodes.filter(h => 
    h.code.includes(hsSearch) || h.label.toLowerCase().includes(hsSearch.toLowerCase())
  );

  // Manage Columns State
  const [isManageColumnsOpen, setIsManageColumnsOpen] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState({
    product: true,
    type: true,
    hsCode: true,
    uom: true,
    stRate: true,
    sro: true,
    itemNo: true,
    stdPrice: true,
    noOfInv: true,
    revenue: true,
    actions: true
  });

  const [newProduct, setNewProduct] = useState({
    hsCode: "",
    sku: "",
    name: "",
    type: "",
    stRate: "",
    uom: "",
    price: "",
    sro: "",
    itemNo: ""
  });

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    fetchProducts();
  }, [router]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/products", { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) {
        setProducts(data);
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.error("Failed to fetch products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleColumn = (col: keyof typeof visibleColumns) => {
    setVisibleColumns(prev => ({ ...prev, [col]: !prev[col] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const method = editingProductId ? "PUT" : "POST";
      const payload = editingProductId ? { ...newProduct, id: editingProductId } : newProduct;
      
      const res = await fetch("/api/products", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      
      if (res.ok) {
        setIsDrawerOpen(false);
        setEditingProductId(null);
        setNewProduct({ hsCode: "", sku: "", name: "", type: "", stRate: "", uom: "", price: "", sro: "", itemNo: "" });
        await fetchProducts();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (p: any) => {
    setEditingProductId(p.id);
    setNewProduct({
      hsCode: p.hsCode || "",
      sku: p.sku || "",
      name: p.name || "",
      type: p.type || "",
      stRate: p.stRate || "",
      uom: p.uom || "",
      price: p.price || "0",
      sro: p.sro || "",
      itemNo: p.itemNo || ""
    });
    setIsDrawerOpen(true);
    setActiveMenuId(null);
  };

  const handleDeleteClick = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch("/api/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) fetchProducts();
    } finally {
      setActiveMenuId(null);
    }
  };

  const handleExportCSV = () => {
    const dataToExport = filteredProducts.length > 0 ? filteredProducts.map(p => ({
      name: p.name,
      sku: p.sku || '----',
      type: p.type || 'NON-ADJUSTABLE SUPPLIES',
      hsCode: p.hsCode || '----',
      uom: p.uom || 'KG',
      stRate: p.stRate || '18',
      price: p.price || 0,
      category: p.category || 'Uncategorized',
      sro: p.sro || '---',
      itemNo: p.itemNo || '---'
    })) : [{
      name: '', sku: '', type: '', hsCode: '', uom: '', stRate: '', price: '', category: '', sro: '', itemNo: ''
    }];

    const headers = ["Product Name", "SKU", "Type", "HS Code", "UOM", "ST Rate (%)", "Price", "Category", "SRO", "Item No"];
    const csvRows = [
      headers.join(","),
      ...dataToExport.map(p => [
        `"${p.name}"`, `"${p.sku}"`, `"${p.type}"`, `"${p.hsCode}"`, `"${p.uom}"`, `"${p.stRate}"`, p.price, `"${p.category}"`, `"${p.sro}"`, `"${p.itemNo}"`
      ].join(","))
    ];

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Products_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
    setIsExportDropdownOpen(false);
  };

  const handleExportExcel = () => {
    const exportData = filteredProducts.length > 0 ? filteredProducts.map(p => ({
      'Product Name': p.name,
      'SKU': p.sku || '----',
      'Type': p.type || 'NON-ADJUSTABLE SUPPLIES',
      'HS Code': p.hsCode || '----',
      'UOM': p.uom || 'KG',
      'ST Rate (%)': p.stRate || '18',
      'Price': p.price || 0,
      'Category': p.category || 'Uncategorized',
      'SRO': p.sro || '---',
      'Item No': p.itemNo || '---'
    })) : [{
      'Product Name': '',
      'SKU': '',
      'Type': '',
      'HS Code': '',
      'UOM': '',
      'ST Rate (%)': '',
      'Price': '',
      'Category': '',
      'SRO': '',
      'Item No': ''
    }];

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products");
    XLSX.writeFile(workbook, `Products_${new Date().toISOString().split('T')[0]}.xlsx`);
    setIsExportDropdownOpen(false);
  };

  const handleExport = () => {
    handleExportExcel();
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
            // Mapping common field names
            const product = {
              name: item['Product Name'] || item.name || '',
              sku: item['SKU'] || item.sku || '',
              type: item['Type'] || item.type || 'NON-ADJUSTABLE SUPPLIES',
              hsCode: item['HS Code'] || item.hsCode || '',
              uom: item['UOM'] || item.uom || 'KG',
              stRate: item['ST Rate (%)'] || item.stRate || '18',
              price: item['Price'] || item.price || 0,
              category: item['Category'] || item.category || 'Uncategorized',
              sro: item['SRO'] || item.sro || '---',
              itemNo: item['Item No'] || item.itemNo || '---',
              stock: item['Stock'] || item.stock || 0
            };

            if (!product.name) continue;

            await fetch("/api/products", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(product),
            });
            successCount++;
          } catch (err) {
            console.error("Failed to import product:", item);
          }
        }

        alert(`Successfully imported ${successCount} products.`);
        fetchProducts();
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

  const categories = ["All", ...Array.from(new Set(products.map(p => p.category || "Uncategorized")))];

  const filteredProducts = Array.isArray(products) ? products.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         p.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         p.hsCode?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || (p.category || "Uncategorized") === selectedCategory;
    return matchesSearch && matchesCategory;
  }) : [];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex font-sans overflow-hidden text-slate-900">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-hidden relative ml-16">
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0 z-40">
           <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gray-900 font-bold uppercase tracking-tight">Products</h1>
                <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-1.5 py-0.5 rounded">{products.length}</span>
              </div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Dashboard &gt; Products</p>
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
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-1 border-b border-gray-50 pb-1">Show/Hide Columns</p>
                    <div className="space-y-0.5 max-h-[300px] overflow-y-auto">
                      {Object.keys(visibleColumns).map((col) => (
                        <label key={col} className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors group">
                          <input type="checkbox" checked={visibleColumns[col as keyof typeof visibleColumns]} onChange={() => toggleColumn(col as keyof typeof visibleColumns)} className="w-3.5 h-3.5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500" />
                          <span className="text-[10px] font-bold text-gray-600 group-hover:text-indigo-600 uppercase">{col}</span>
                        </label>
                      ))}
                    </div>
                 </div>
               )}
             </div>

             <button onClick={fetchProducts} className="p-1.5 text-gray-400 hover:text-blue-600 border border-gray-200 rounded-lg active:scale-95 transition-all">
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

        {/* Toolbar */}
        <div className="bg-white p-4 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 z-30 font-bold">
          <div className="flex items-center gap-3 flex-1 min-w-[300px] relative">
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-2 px-3 py-2 text-xs font-bold border rounded-lg transition-all ${isFilterOpen ? 'bg-blue-50 border-blue-200 text-blue-600' : 'text-gray-600 border-gray-200 hover:bg-gray-50'}`}
            >
              <FilterIcon className="h-4 w-4" /> Filter <ChevronDown className={`h-4 w-4 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
            </button>

            {isFilterOpen && (
              <div className="absolute left-0 top-full mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-2xl z-[100] p-3 animate-in fade-in slide-in-from-top-1 font-bold">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 px-1 border-b border-gray-50 pb-1">Filter by Category</p>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => { setSelectedCategory(cat); setIsFilterOpen(false); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold uppercase transition-colors ${selectedCategory === cat ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                {selectedCategory !== "All" && (
                  <button 
                    onClick={() => { setSelectedCategory("All"); setIsFilterOpen(false); }}
                    className="w-full mt-2 pt-2 border-t border-gray-50 text-[9px] font-bold text-red-500 hover:text-red-600 text-center uppercase tracking-widest"
                  >
                    Clear Filter
                  </button>
                )}
              </div>
            )}
            <div className="relative flex-1 max-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search" 
                className="w-full pl-10 pr-4 py-2 bg-[#F8F9FA] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-slate-900 font-bold font-bold font-bold"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 font-bold">
             <div className="flex bg-gray-100 p-1 rounded-lg mr-2">
                <button onClick={() => setViewMode("grid")} className={`p-1.5 rounded-md shadow-sm transition-all ${viewMode === "grid" ? "bg-green-500 text-white" : "text-gray-400 hover:text-gray-600"}`}><Grid className="h-4 w-4" /></button>
                <button onClick={() => setViewMode("list")} className={`p-1.5 rounded-md transition-all ${viewMode === "list" ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600"}`}><List className="h-4 w-4" /></button>
             </div>
             <button 
                onClick={() => { setEditingProductId(null); setIsDrawerOpen(true); }}
                className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-md active:scale-95 font-bold"
             >
                <Plus className="h-4 w-4 font-bold" /> Add Products
             </button>
             <button 
               onClick={() => document.getElementById('import-products')?.click()}
               className="bg-white hover:bg-gray-50 text-blue-700 border border-blue-200 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all active:scale-95 font-bold"
             >
                <Upload className="h-4 w-4 font-bold" /> Import From File
             </button>
             <input 
               id="import-products"
               type="file" 
               accept=".xlsx,.xls,.csv,.json"
               className="hidden" 
               onChange={handleImport}
             />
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

        {/* Content Table */}
        <main className="flex-1 overflow-auto p-6 pb-60 z-0 font-bold">
          {loading ? (
             <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm font-bold">
                <RefreshCcw className="h-10 w-10 animate-spin text-blue-500 mb-4" />
                <p className="text-gray-400 font-bold text-lg font-bold">Loading products...</p>
             </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm text-gray-400 italic font-bold">No products found.</div>
          ) : viewMode === "list" ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 min-w-[1200px] font-bold">
              <table className="w-full text-left border-collapse font-bold">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-gray-100 font-bold uppercase text-[9px] text-gray-500 tracking-wider font-bold">
                    {visibleColumns.product && <th className="px-6 py-4 font-bold">Product</th>}
                    {visibleColumns.type && <th className="px-4 py-4 text-center font-bold">Type</th>}
                    {visibleColumns.hsCode && <th className="px-4 py-4 text-center font-bold">H.S Code</th>}
                    {visibleColumns.uom && <th className="px-4 py-4 text-center font-bold">UOM</th>}
                    {visibleColumns.stRate && <th className="px-4 py-4 text-center font-bold">ST Rate (%)</th>}
                    {visibleColumns.sro && <th className="px-4 py-4 text-center font-bold">SRO</th>}
                    {visibleColumns.itemNo && <th className="px-4 py-4 text-center font-bold">Item No.</th>}
                    {visibleColumns.stdPrice && <th className="px-4 py-4 text-center font-bold font-bold font-bold">Std. Price</th>}
                    {visibleColumns.noOfInv && <th className="px-4 py-4 text-center font-bold">No. of Inv</th>}
                    {visibleColumns.revenue && <th className="px-4 py-4 text-center font-bold">Revenue</th>}
                    {visibleColumns.actions && <th className="px-6 py-4 text-right font-bold">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-[10px] font-bold text-slate-800 font-bold">
                  {filteredProducts.map((p, i) => (
                    <tr key={i} className="hover:bg-slate-50/50 transition-colors group font-bold">
                      {visibleColumns.product && (
                        <td className="px-6 py-4 font-bold">
                          <p className="text-blue-600 font-bold hover:underline cursor-pointer font-bold">{p.name}</p>
                          <p className="text-[9px] text-gray-400 font-bold uppercase font-bold">SKU: {p.sku || '----'}</p>
                        </td>
                      )}
                      {visibleColumns.type && (
                        <td className="px-4 py-4 text-center font-bold">
                           <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full text-[8px] font-bold uppercase font-bold">
                             {p.type || 'NON-ADJUSTABLE SUPPLIES'}
                           </span>
                        </td>
                      )}
                      {visibleColumns.hsCode && <td className="px-4 py-4 text-center font-bold text-gray-600 font-bold">{p.hsCode || '----'}</td>}
                      {visibleColumns.uom && <td className="px-4 py-4 text-center font-black text-gray-800 uppercase font-bold">{p.uom || 'KG'}</td>}
                      {visibleColumns.stRate && <td className="px-4 py-4 text-center font-bold text-gray-900 font-bold">{p.stRate || '18'}%</td>}
                      {visibleColumns.sro && (
                        <td className="px-4 py-4 text-center font-bold">
                           {p.sro && p.sro !== '---' ? (
                             <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full text-[8px] font-bold uppercase font-bold">
                               {p.sro}
                             </span>
                           ) : <span className="text-gray-300 font-bold">---</span>}
                        </td>
                      )}
                      {visibleColumns.itemNo && <td className="px-4 py-4 text-center font-bold text-gray-500 font-bold">{p.itemNo || '---'}</td>}
                      {visibleColumns.stdPrice && <td className="px-4 py-4 text-center font-bold text-green-600 font-bold">PKR {parseFloat(p.price).toLocaleString()}</td>}
                      {visibleColumns.noOfInv && <td className="px-4 py-4 text-center font-bold text-gray-500 font-bold">0</td>}
                      {visibleColumns.revenue && <td className="px-4 py-4 text-center font-bold text-green-500 font-bold">PKR 0</td>}
                      {visibleColumns.actions && (
                        <td className="px-6 py-4 text-right relative font-bold">
                           <button onClick={() => setActiveMenuId(activeMenuId === p.id ? null : p.id)} className="p-1 hover:bg-gray-200 rounded-md font-bold">
                             <MoreVertical className="h-4 w-4 text-gray-400 font-bold" />
                           </button>
                           {activeMenuId === p.id && (
                             <div className={`absolute right-6 ${i > filteredProducts.length - 3 && i > 2 ? 'bottom-full mb-2' : 'top-10'} w-32 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100 font-bold`}>
                               <button onClick={() => handleEditClick(p)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-gray-50 font-bold font-bold"><Edit2 className="h-3.5 w-3.5 font-bold" /> Edit</button>
                               <button onClick={() => handleDeleteClick(p.id)} className="w-full flex items-center gap-2 px-4 py-2.5 text-[10px] font-bold text-red-500 hover:bg-red-50 transition-colors font-bold font-bold font-bold"><Trash2 className="h-3.5 w-3.5 font-bold" /> Delete</button>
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
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 font-bold">
                {filteredProducts.map((p, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition-all relative group font-bold">
                     <div className="flex justify-between items-start mb-4 font-bold">
                        <div className="h-10 w-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 font-bold uppercase font-bold">
                           {p.name.charAt(0)}
                        </div>
                        <button onClick={() => setActiveMenuId(activeMenuId === p.id ? null : p.id)} className="p-1 text-gray-400 hover:bg-gray-50 rounded-md font-bold font-bold"><MoreVertical className="h-4 w-4 font-bold" /></button>
                     </div>
                     <h3 className="text-sm font-bold text-gray-900 truncate mb-1 font-bold">{p.name}</h3>
                     <p className="text-[10px] text-gray-400 font-bold mb-4 uppercase font-bold">SKU: {p.sku || '----'}</p>
                     <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-50 font-bold">
                        <div><p className="text-[8px] text-gray-400 uppercase font-bold font-bold">HS Code</p><p className="text-[10px] font-bold font-bold font-bold">{p.hsCode || '---'}</p></div>
                        <div><p className="text-[8px] text-gray-400 uppercase font-bold font-bold">Price</p><p className="text-[10px] font-bold text-green-600 font-bold font-bold">PKR {p.price}</p></div>
                        <div><p className="text-[8px] text-gray-400 uppercase font-bold font-bold">ST Rate</p><p className="text-[10px] font-bold font-bold font-bold font-bold">{p.stRate}%</p></div>
                        <div><p className="text-[8px] text-gray-400 uppercase font-bold font-bold font-bold">UOM</p><p className="text-[10px] font-bold font-bold font-bold">{p.uom}</p></div>
                     </div>
                  </div>
                ))}
             </div>
          )}
        </main>
      </div>

      {/* Slide-over Drawer matching ss8.PNG Exactly */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden font-bold">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setIsDrawerOpen(false)} />
          <div className="absolute inset-y-0 right-0 max-w-2xl w-full bg-white shadow-2xl flex flex-col transform transition-transform duration-500 ease-in-out border-l border-gray-100 font-bold">
            <div className="flex items-center justify-between px-8 py-5 border-b border-gray-50 font-bold">
              <h2 className="text-xl font-bold text-gray-900 font-bold">{editingProductId ? "Edit Product" : "Add New Product"}</h2>
              <button onClick={() => setIsDrawerOpen(false)} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors font-bold font-bold"><X className="h-6 w-6 font-bold" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 pb-60 space-y-8 bg-[#FDFDFD] font-bold">
              <form id="product-form" onSubmit={handleSubmit} className="space-y-6 font-bold">
                
                {/* HS Code - Full Width matching ss8.PNG */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider font-bold">HS Code<span className="text-red-500 ml-0.5 font-bold font-bold">*</span></label>
                  <div className="relative font-bold font-bold">
                    <input 
                      required 
                      type="text" 
                      className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold font-bold font-bold" 
                      placeholder="Search HS Code (e.g. 8471)"
                      value={newProduct.hsCode}
                      autoComplete="off"
                      onFocus={() => setShowHsSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowHsSuggestions(false), 200)}
                      onChange={(e) => {
                        setNewProduct({...newProduct, hsCode: e.target.value});
                        setHsSearch(e.target.value);
                      }}
                    />
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 font-bold font-bold" />
                    
                    {/* HS Code Suggestions Dropdown */}
                    {showHsSuggestions && filteredHsSuggestions.length > 0 && (
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-[100] max-h-60 overflow-y-auto font-bold py-2 animate-in fade-in slide-in-from-top-1">
                        {filteredHsSuggestions.map((h, i) => (
                          <div 
                            key={i}
                            className="px-4 py-3 hover:bg-blue-50 cursor-pointer transition-colors border-b border-gray-50 last:border-none group"
                            onClick={() => {
                              setNewProduct({...newProduct, hsCode: h.code});
                              setHsSearch(h.code);
                              setShowHsSuggestions(false);
                            }}
                          >
                            <div className="text-xs font-black text-blue-600 group-hover:text-blue-700">{h.code}</div>
                            <div className="text-[10px] text-gray-500 font-bold">{h.label}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] text-gray-400 font-bold font-bold font-bold italic">Enter at least 3 characters (digits or letters) to search HS Code</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-bold font-bold">
                  {/* SKU */}
                  <div className="space-y-2 font-bold font-bold">
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider font-bold">SKU</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold font-bold font-bold" 
                      placeholder="Enter SKU (optional)"
                      value={newProduct.sku}
                      onChange={(e) => setNewProduct({...newProduct, sku: e.target.value})}
                    />
                  </div>
                  
                  {/* Product Name */}
                  <div className="space-y-2 font-bold font-bold">
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider font-bold">Product Name<span className="text-red-500 ml-0.5 font-bold font-bold">*</span></label>
                    <input 
                      required 
                      type="text" 
                      className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold font-bold font-bold" 
                      placeholder="Enter product name"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    />
                  </div>

                  {/* Product Type */}
                  <div className="space-y-2 font-bold font-bold">
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider font-bold font-bold">Product Type<span className="text-red-500 ml-0.5 font-bold font-bold font-bold">*</span></label>
                    <div className="relative font-bold font-bold">
                      <select 
                        required 
                        className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold font-bold appearance-none font-bold font-bold"
                        value={newProduct.type}
                        onChange={(e) => setNewProduct({...newProduct, type: e.target.value})}
                      >
                        <option value="">Select Product Type</option>
                        <option value="NON-ADJUSTABLE SUPPLIES">Non-Adjustable Supplies</option>
                        <option value="SERVICES (FED IN ST MODE)">Services (FED in ST Mode)</option>
                        <option value="TOLL MANUFACTURING">Toll Manufacturing</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none font-bold" />
                    </div>
                  </div>

                  {/* Sale Tax Rate */}
                  <div className="space-y-2 font-bold font-bold">
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider font-bold font-bold">Sale Tax Rate<span className="text-red-500 ml-0.5 font-bold font-bold font-bold">*</span></label>
                    <div className="relative font-bold font-bold font-bold">
                      <select 
                        required 
                        className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold font-bold appearance-none font-bold font-bold"
                        value={newProduct.stRate}
                        onChange={(e) => setNewProduct({...newProduct, stRate: e.target.value})}
                      >
                        <option value="">Select Tax Rate</option>
                        <option value="18">18% Standard Rate</option>
                        <option value="0">0% Zero Rate</option>
                        <option value="1">1% Reduced Rate</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none font-bold font-bold" />
                    </div>
                  </div>

                  {/* UOM */}
                  <div className="space-y-2 font-bold font-bold font-bold">
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider font-bold font-bold font-bold">Unit of Measure<span className="text-red-500 ml-0.5 font-bold font-bold font-bold font-bold">*</span></label>
                    <div className="relative font-bold font-bold font-bold">
                      <select 
                        required 
                        className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold font-bold appearance-none font-bold font-bold"
                        value={newProduct.uom}
                        onChange={(e) => setNewProduct({...newProduct, uom: e.target.value})}
                      >
                        <option value="">Select Unit</option>
                        <option value="KG">Kilogram (KG)</option>
                        <option value="PCS">Pieces (PCS)</option>
                        <option value="LTR">Liters (LTR)</option>
                        <option value="UNIT">Unit (UNIT)</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none font-bold font-bold" />
                    </div>
                  </div>

                  {/* Standard Price */}
                  <div className="space-y-2 font-bold font-bold">
                    <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider font-bold font-bold font-bold">Standard Price<span className="text-red-500 ml-0.5 font-bold font-bold font-bold font-bold">*</span></label>
                    <input 
                      required 
                      type="number" 
                      step="0.01" 
                      className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold font-bold font-bold" 
                      placeholder="0.00"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                    />
                  </div>
                </div>

                {/* Tax Exemption Section matching ss8.PNG */}
                <div className="pt-4 border-t border-gray-100 font-bold font-bold">
                   <div className="flex items-center gap-2 mb-2 font-bold">
                      <h3 className="text-sm font-black text-gray-800 font-bold">Tax Exemption Details</h3>
                      <Info className="h-3.5 w-3.5 text-gray-400 font-bold font-bold" />
                   </div>
                   <p className="text-[10px] text-gray-400 font-bold mb-6 font-bold">Required for Exemption, Zero Rate, and Reduced Rate products</p>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-bold font-bold font-bold">
                      <div className="space-y-2 font-bold">
                        <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider font-bold">SRO / Schedule No</label>
                        <div className="relative font-bold">
                          <select 
                            className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold appearance-none font-bold"
                            value={newProduct.sro}
                            onChange={(e) => setNewProduct({...newProduct, sro: e.target.value})}
                          >
                            <option value="">Select SRO/Schedule</option>
                            <option value="EIGHTH SCHEDULE">Eighth Schedule</option>
                            <option value="NINTH SCHEDULE">Ninth Schedule</option>
                            <option value="---">---</option>
                          </select>
                          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none font-bold font-bold" />
                        </div>
                      </div>

                      <div className="space-y-2 font-bold">
                        <label className="block text-xs font-bold text-gray-800 uppercase tracking-wider font-bold">Item No</label>
                        <div className="relative font-bold">
                          <select 
                            className="w-full px-4 py-3 bg-[#F9FAFB] border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold appearance-none font-bold"
                            value={newProduct.itemNo}
                            onChange={(e) => setNewProduct({...newProduct, itemNo: e.target.value})}
                          >
                            <option value="">Select Item No</option>
                            <option value="81">Item 81</option>
                            <option value="1(G)">Item 1(G)</option>
                            <option value="---">---</option>
                          </select>
                          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none font-bold font-bold" />
                        </div>
                      </div>
                   </div>
                </div>

              </form>
            </div>
            
            <div className="p-8 border-t border-gray-50 flex justify-end gap-4 bg-white sticky bottom-0 font-bold">
              <button 
                type="button" 
                onClick={() => {setIsDrawerOpen(false); setEditingProductId(null);}} 
                className="px-8 py-3 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors text-sm border border-gray-200 font-bold font-bold"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                form="product-form" 
                disabled={isSubmitting} 
                className="px-12 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl transition-all shadow-xl shadow-blue-100 text-sm flex items-center justify-center gap-2 disabled:opacity-70 active:scale-[0.98] font-bold font-bold"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin font-bold" /> : (editingProductId ? "Update Product" : "Save Product")}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-4 left-20 text-[9px] text-gray-400 font-bold z-10 pointer-events-none uppercase tracking-tighter opacity-70 font-bold">
         Copyright &copy; 2026 <span className="text-cyan-500 font-extrabold font-bold">IT Genisis</span>
      </div>
    </div>
  );
}
