"use client";

import { useState, useEffect } from "react";
import { UserPlus, Trash2, Users, Shield, LogOut, Loader2, Mail, Lock, Settings, Save, X, Eye, EyeOff, Edit2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Profile edit states (for Admin's own profile)
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [adminProfile, setAdminProfile] = useState<any>(null);
  const [profileEmail, setProfileEmail] = useState("");
  const [profilePassword, setProfilePassword] = useState("");

  // User editing states (for Admin to edit other users)
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");

  // Password visibility state for each user
  const [showPasswords, setShowPasswords] = useState<{ [key: string]: boolean }>({});

  const router = useRouter();

  useEffect(() => {
    const role = localStorage.getItem("userRole");
    if (role !== "admin") {
      router.push("/login");
      return;
    }
    fetchUsers();
  }, [router]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/users", { cache: 'no-store' });
      const data = await res.json();
      setUsers(data);
      
      const admin = data.find((u: any) => u.role === "admin");
      if (admin) {
        setAdminProfile(admin);
        setProfileEmail(admin.email || "");
        setProfilePassword(""); // Don't show existing password
      }
    } catch (err) {
      console.error("Failed to fetch users");
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const addUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: "user" }),
      });
      
      if (res.ok) {
        setEmail("");
        setPassword("");
        await fetchUsers();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create user");
      }
    } catch (err) {
      alert("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          id: adminProfile.id, 
          email: profileEmail, 
          password: profilePassword || undefined // Only send if changed
        }),
      });
      
      if (res.ok) {
        alert("Profile updated successfully! Please login again if you changed credentials.");
        setIsEditingProfile(false);
        setProfilePassword("");
        await fetchUsers();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update profile");
      }
    } catch (err) {
      alert("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditingUser = (user: any) => {
    setEditingUser(user);
    setEditEmail(user.email || "");
    setEditPassword(""); // Don't show existing password
  };

  const cancelEditingUser = () => {
    setEditingUser(null);
    setEditEmail("");
    setEditPassword("");
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          id: editingUser.id, 
          email: editEmail, 
          password: editPassword || undefined // Only send if changed
        }),
      });
      
      if (res.ok) {
        alert("User updated successfully!");
        cancelEditingUser();
        await fetchUsers();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update user");
      }
    } catch (err) {
      alert("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    
    try {
      const res = await fetch("/api/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        fetchUsers();
      }
    } catch (err) {
      console.error("Failed to delete user");
    }
  };

  const handleLogout = () => {
    document.cookie = "isLoggedIn=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    document.cookie = "userRole=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    localStorage.clear();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 text-blue-600 mb-8">
            <Shield className="h-8 w-8" />
            <span className="text-xl font-bold tracking-tight text-slate-900">Admin Panel</span>
          </div>
          
          <nav className="space-y-1">
            <button 
              onClick={() => { setIsEditingProfile(false); cancelEditingUser(); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium w-full text-left transition-colors ${
                !isEditingProfile ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Users className="h-5 w-5" />
              User Management
            </button>
            <button 
              onClick={() => { setIsEditingProfile(true); cancelEditingUser(); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium w-full text-left transition-colors ${
                isEditingProfile ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Settings className="h-5 w-5" />
              Admin Profile
            </button>
          </nav>
        </div>
        
        <div className="mt-auto p-6 border-t border-slate-100">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              {isEditingProfile ? "Admin Settings" : (editingUser ? "Edit User" : "User Management")}
            </h1>
            <p className="text-slate-500 mt-1">
              {isEditingProfile ? "Update your admin credentials." : (editingUser ? `Updating credentials for ${editingUser.email}` : "Create and manage access for your team members.")}
            </p>
          </div>
          <button 
            onClick={handleLogout}
            className="md:hidden p-2 text-slate-600 hover:text-red-600"
          >
            <LogOut className="h-6 w-6" />
          </button>
        </header>

        {isEditingProfile ? (
          /* Admin Profile Edit Section */
          <div className="max-w-xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
              <div className="flex items-center gap-3 mb-8 pb-6 border-b border-slate-100">
                <div className="p-3 bg-blue-50 rounded-2xl">
                  <Shield className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Edit Admin Profile</h2>
                  <p className="text-sm text-slate-500 text-sm">Change your login email and password.</p>
                </div>
              </div>

              <form onSubmit={updateProfile} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Admin Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="password"
                      value={profilePassword}
                      onChange={(e) => setProfilePassword(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                      required
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400 font-medium">Use a strong password to keep your account secure.</p>
                </div>
                
                <div className="flex gap-4 pt-4">
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200 disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Save className="h-5 w-5" /> Save Changes</>}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all flex items-center gap-2"
                  >
                    <X className="h-5 w-5" /> Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* User Management Section */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              {editingUser ? (
                /* Edit User Form */
                <div className="bg-white rounded-2xl shadow-sm border border-blue-200 p-6 sticky top-8 bg-blue-50/30">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Edit2 className="h-5 w-5 text-blue-600" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Edit User Account</h2>
                  </div>
                  
                  <form onSubmit={handleUpdateUser} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">New Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm text-slate-900 font-medium"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="password"
                          value={editPassword}
                          onChange={(e) => setEditPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm text-slate-900 font-medium"
                          required
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                      >
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Updates"}
                      </button>
                      <button 
                        type="button"
                        onClick={cancelEditingUser}
                        className="px-3 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-white transition-all text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* Add New User Form */
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-8">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="p-2 bg-green-50 rounded-lg">
                      <UserPlus className="h-5 w-5 text-green-600" />
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Add New User</h2>
                  </div>
                  
                  <form onSubmit={addUser} className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="email"
                          placeholder="user@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm text-slate-900 font-medium"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="password"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm text-slate-900 font-medium"
                          required
                        />
                      </div>
                    </div>
                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                    >
                      {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create User"}
                    </button>
                  </form>
                </div>
              )}
            </div>

            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="font-bold text-slate-900">Active Users</h2>
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold">
                    {users.length} Total
                  </span>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50">
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User Details</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Password</th>
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {isLoading ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-12 text-center">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-2" />
                            <p className="text-slate-400 text-sm">Loading users...</p>
                          </td>
                        </tr>
                      ) : users.map((user) => (
                        <tr key={user.id} className={`hover:bg-slate-50/50 transition-colors ${editingUser?.id === user.id ? 'bg-blue-50/50' : ''}`}>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm uppercase">
                                {user.email.charAt(0)}
                              </div>
                              <span className="text-sm font-medium text-slate-900">{user.email}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                              {user.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-mono text-slate-600">
                                {showPasswords[user.id] ? user.password : "••••••••"}
                              </span>
                              <button 
                                onClick={() => togglePasswordVisibility(user.id)}
                                className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
                              >
                                {showPasswords[user.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-1">
                              <button
                                onClick={() => startEditingUser(user)}
                                className={`p-2 rounded-lg transition-all ${
                                  editingUser?.id === user.id 
                                    ? 'bg-blue-600 text-white' 
                                    : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50'
                                }`}
                                title="Edit User"
                              >
                                <Edit2 className="h-5 w-5" />
                              </button>
                              {user.role !== "admin" && (
                                <button
                                  onClick={() => deleteUser(user.id)}
                                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                  title="Delete User"
                                >
                                  <Trash2 className="h-5 w-5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
