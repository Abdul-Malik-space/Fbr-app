"use client";

import React, { useState, useEffect } from "react";
import { 
  X, 
  User, 
  Mail, 
  Phone, 
  Building, 
  MapPin, 
  Shield, 
  Camera,
  Loader2,
  Check
} from "lucide-react";

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
}

const ProfileDrawer = ({ isOpen, onClose, userName }: ProfileDrawerProps) => {
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("profile"); // profile or company

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "+92 300 1234567",
    role: "Administrator"
  });

  const [company, setCompany] = useState({
    name: "IT Genisis",
    ntn: "1234567-8",
    address: "Office 402, Business Center, Karachi",
    email: "contact@itgenisis.com"
  });

  useEffect(() => {
    if (isOpen) {
      const email = localStorage.getItem("userEmail") || "user@example.com";
      const name = localStorage.getItem("userName") || userName;
      setProfile(prev => ({ ...prev, name, email }));
    }
  }, [isOpen, userName]);

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      localStorage.setItem("userName", profile.name);
      setIsSaving(false);
      alert("Profile updated successfully!");
      window.location.reload();
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />
      
      <div className="absolute inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl flex flex-col transform transition-transform duration-500 ease-in-out border-l border-gray-100 font-sans">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-50">
           <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Profile Settings</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Manage your account</p>
              </div>
           </div>
           <button 
             onClick={onClose} 
             className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full transition-colors"
           >
             <X className="h-6 w-6" />
           </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[#FDFDFD]">
          
          {/* Avatar Section */}
          <div className="flex flex-col items-center">
             <div className="relative group">
                <div className="h-24 w-24 bg-gray-100 rounded-[2rem] overflow-hidden border-4 border-white shadow-xl">
                   <img 
                     src={`https://ui-avatars.com/api/?name=${profile.name}&background=random&size=128`} 
                     alt="Avatar" 
                     className="h-full w-full object-cover" 
                   />
                </div>
                <button className="absolute bottom-0 right-0 p-2 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 transition-all active:scale-95">
                   <Camera className="h-4 w-4" />
                </button>
             </div>
             <h3 className="mt-4 text-lg font-bold text-gray-900">{profile.name}</h3>
             <p className="text-xs text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded-full mt-1">
               {profile.role}
             </p>
          </div>

          {/* Tabs */}
          <div className="flex p-1 bg-gray-100 rounded-xl font-bold">
            <button 
              onClick={() => setActiveTab("profile")}
              className={`flex-1 py-2 text-xs rounded-lg transition-all ${activeTab === "profile" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              Personal
            </button>
            <button 
              onClick={() => setActiveTab("company")}
              className={`flex-1 py-2 text-xs rounded-lg transition-all ${activeTab === "company" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              Company
            </button>
          </div>

          {activeTab === "profile" ? (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
               <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input 
                      type="text" 
                      value={profile.name}
                      onChange={(e) => setProfile({...profile, name: e.target.value})}
                      className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold transition-all"
                    />
                  </div>
               </div>

               <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input 
                      type="email" 
                      value={profile.email}
                      disabled
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm text-gray-400 font-bold cursor-not-allowed"
                    />
                  </div>
               </div>

               <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input 
                      type="text" 
                      value={profile.phone}
                      onChange={(e) => setProfile({...profile, phone: e.target.value})}
                      className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold transition-all"
                    />
                  </div>
               </div>

               <div className="pt-4 border-t border-gray-50">
                  <div className="flex items-center justify-between p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                     <div className="flex items-center gap-3">
                        <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                           <Shield className="h-4 w-4" />
                        </div>
                        <div>
                           <p className="text-xs font-bold text-gray-900">Two-Factor Auth</p>
                           <p className="text-[10px] text-gray-500">Enhanced security active</p>
                        </div>
                     </div>
                     <div className="w-10 h-6 bg-blue-600 rounded-full flex items-center px-1">
                        <div className="h-4 w-4 bg-white rounded-full ml-auto shadow-sm" />
                     </div>
                  </div>
               </div>
            </div>
          ) : (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
               <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Company Name</label>
                  <div className="relative">
                    <Building className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input 
                      type="text" 
                      value={company.name}
                      onChange={(e) => setCompany({...company, name: e.target.value})}
                      className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold transition-all"
                    />
                  </div>
               </div>

               <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">NTN Number</label>
                  <div className="relative">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input 
                      type="text" 
                      value={company.ntn}
                      onChange={(e) => setCompany({...company, ntn: e.target.value})}
                      className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold transition-all"
                    />
                  </div>
               </div>

               <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Business Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 h-4 w-4 text-gray-400" />
                    <textarea 
                      value={company.address}
                      onChange={(e) => setCompany({...company, address: e.target.value})}
                      className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 text-gray-900 font-bold transition-all h-24 resize-none"
                    ></textarea>
                  </div>
               </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-50 bg-white sticky bottom-0">
           <button 
             onClick={handleSave}
             disabled={isSaving}
             className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-2xl transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70"
           >
             {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Check className="h-5 w-5" /> Save Changes</>}
           </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileDrawer;
