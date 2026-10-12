"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  userService,
  UserItem,
  UserCreateDto,
  UserUpdateDto,
} from "../../service/userService";
import {
  Users,
  UserCheck,
  UserX,
  Shield,
  ShieldAlert,
  Search,
  Plus,
  Edit2,
  Trash2,
  KeyRound,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  Lock,
  Unlock,
  Phone,
  Mail,
  Calendar,
  Globe,
} from "lucide-react";

export function UserManager() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserItem | null>(null);
  const [roleModalUser, setRoleModalUser] = useState<UserItem | null>(null);
  const [passwordModalUser, setPasswordModalUser] = useState<UserItem | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserItem | null>(null);

  // Create Form State
  const [createForm, setCreateForm] = useState<UserCreateDto>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    contactNumber: "",
    dialCode: "94",
    countryCode: "LK",
    roles: ["USER"],
    isActive: true,
  });

  // Edit Form State
  const [editForm, setEditForm] = useState<UserUpdateDto>({
    firstName: "",
    lastName: "",
    email: "",
    contactNumber: "",
    dialCode: "94",
    countryCode: "LK",
    roles: ["USER"],
    isActive: true,
  });

  // Password Reset State
  const [newPassword, setNewPassword] = useState("");

  // Role Edit State
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const showStatus = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4500);
  };

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await userService.getAllUsers({
        search: search.trim() || undefined,
        status: selectedStatus,
        role: selectedRole,
      });
      if (res.success && Array.isArray(res.data)) {
        setUsers(res.data);
      } else {
        setUsers([]);
      }
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to load users.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, selectedRole, selectedStatus]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Handle Create User
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.firstName.trim() || !createForm.lastName.trim()) {
      showStatus("error", "First name and last name are required.");
      return;
    }
    try {
      setIsSubmitting(true);
      const res = await userService.createUser(createForm);
      if (res.success) {
        showStatus("success", `User "${res.data.firstName} ${res.data.lastName}" created successfully.`);
        setCreateModalOpen(false);
        setCreateForm({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          contactNumber: "",
          dialCode: "94",
          countryCode: "LK",
          roles: ["USER"],
          isActive: true,
        });
        loadUsers();
      }
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to create user.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Edit Modal
  const openEditModal = (u: UserItem) => {
    setEditUser(u);
    setEditForm({
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email || "",
      contactNumber: u.contactNumber || "",
      dialCode: u.dialCode || "94",
      countryCode: u.countryCode || "LK",
      roles: u.roles || ["USER"],
      isActive: u.isActive,
    });
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    try {
      setIsSubmitting(true);
      const res = await userService.updateUser(editUser.id, editForm);
      if (res.success) {
        showStatus("success", "User details updated successfully.");
        setEditUser(null);
        loadUsers();
      }
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to update user.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Toggle Status (ACTIVE / INACTIVE)
  const handleToggleStatus = async (u: UserItem) => {
    const nextStatus = u.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      const res = await userService.updateUserStatus(u.id, nextStatus as any);
      if (res.success) {
        showStatus("success", `User marked as ${nextStatus}.`);
        loadUsers();
      }
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to update status.");
    }
  };

  // Handle Lock / Unlock
  const handleToggleLock = async (u: UserItem) => {
    const action = u.isLocked ? "UNLOCKED" : "LOCKED";
    try {
      const res = await userService.updateUserStatus(u.id, action as any, 1440);
      if (res.success) {
        showStatus("success", `Account ${action.toLowerCase()} successfully.`);
        loadUsers();
      }
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to lock/unlock user.");
    }
  };

  // Open Role Modal
  const openRoleModal = (u: UserItem) => {
    setRoleModalUser(u);
    setSelectedRoles(u.roles || ["USER"]);
  };

  // Handle Role Update
  const handleRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleModalUser || selectedRoles.length === 0) return;
    try {
      setIsSubmitting(true);
      const res = await userService.updateUserRoles(roleModalUser.id, selectedRoles);
      if (res.success) {
        showStatus("success", "User roles updated successfully.");
        setRoleModalUser(null);
        loadUsers();
      }
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to update roles.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Password Reset
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordModalUser || !newPassword || newPassword.length < 6) {
      showStatus("error", "Password must be at least 6 characters.");
      return;
    }
    try {
      setIsSubmitting(true);
      const res = await userService.resetPassword(passwordModalUser.id, newPassword);
      if (res.success) {
        showStatus("success", `Password reset for ${passwordModalUser.email || passwordModalUser.firstName}.`);
        setPasswordModalUser(null);
        setNewPassword("");
      }
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to reset password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete
  const handleDeleteSubmit = async () => {
    if (!deleteConfirmUser) return;
    try {
      setIsSubmitting(true);
      const res = await userService.deleteUser(deleteConfirmUser.id);
      if (res.success) {
        showStatus("success", "User deleted successfully.");
        setDeleteConfirmUser(null);
        loadUsers();
      }
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to delete user.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Stats calculation
  const totalCount = users.length;
  const activeCount = users.filter((u) => u.status === "ACTIVE").length;
  const hostCount = users.filter((u) => u.roles?.includes("HOST") || u.roles?.includes("ADMIN")).length;
  const lockedCount = users.filter((u) => u.isLocked || u.status === "LOCKED").length;

  return (
    <div className="space-y-6">
      {/* ── Toast Message ── */}
      {statusMessage && (
        <div
          className={`flex items-center gap-2 p-3 text-sm rounded-lg border font-medium ${
            statusMessage.type === "success"
              ? "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]"
              : "bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF]"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DADCE0] pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#202124] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#1A73E8]" />
            User & Access Management
          </h1>
          <p className="text-xs text-[#5F6368] mt-0.5">
            Manage hosts, administrators, villa staff, and registered traveller accounts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadUsers}
            className="p-2 border border-[#DADCE0] rounded-lg hover:bg-[#F1F3F4] text-[#5F6368] transition-colors"
            title="Refresh user list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New User
          </button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#DADCE0] shadow-2xs">
          <span className="text-xs text-[#5F6368] font-medium block mb-1">Total Users</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-[#202124]">{totalCount}</span>
            <Users className="w-5 h-5 text-[#1A73E8] opacity-70" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DADCE0] shadow-2xs">
          <span className="text-xs text-[#5F6368] font-medium block mb-1">Host & Admins</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-[#1A73E8]">{hostCount}</span>
            <Shield className="w-5 h-5 text-[#1A73E8] opacity-70" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DADCE0] shadow-2xs">
          <span className="text-xs text-[#5F6368] font-medium block mb-1">Active Accounts</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-[#137333]">{activeCount}</span>
            <UserCheck className="w-5 h-5 text-[#137333] opacity-70" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DADCE0] shadow-2xs">
          <span className="text-xs text-[#5F6368] font-medium block mb-1">Locked / Inactive</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-[#C5221F]">{lockedCount}</span>
            <UserX className="w-5 h-5 text-[#C5221F] opacity-70" />
          </div>
        </div>
      </div>

      {/* ── Filters & Search ── */}
      <div className="bg-white p-3.5 rounded-xl border border-[#DADCE0] flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, or phone number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs text-[#202124] border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-1/2 sm:w-auto px-3 py-1.5 text-xs text-[#202124] border border-[#DADCE0] rounded-lg bg-white focus:outline-none focus:border-[#1A73E8]"
          >
            <option value="ALL">All Roles</option>
            <option value="HOST">HOST</option>
            <option value="ADMIN">ADMIN</option>
            <option value="MANAGER">MANAGER</option>
            <option value="USER">USER</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-1/2 sm:w-auto px-3 py-1.5 text-xs text-[#202124] border border-[#DADCE0] rounded-lg bg-white focus:outline-none focus:border-[#1A73E8]"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="LOCKED">LOCKED</option>
          </select>
        </div>
      </div>

      {/* ── Users Table ── */}
      <div className="bg-white border border-[#DADCE0] rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F9FA] text-[#5F6368] border-b border-[#DADCE0] uppercase font-semibold">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Roles</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADCE0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#5F6368]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#1A73E8]" />
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#5F6368]">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No users found matching your criteria.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isHostOrAdmin = u.roles?.includes("HOST") || u.roles?.includes("ADMIN");
                  return (
                    <tr key={u.id} className="hover:bg-[#F8F9FA] transition-colors">
                      {/* User Info */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#E8F0FE] text-[#1A73E8] font-bold text-xs flex items-center justify-center shrink-0 border border-[#C2E7FF]">
                            {u.firstName?.[0]?.toUpperCase() || "U"}
                          </div>
                          <div>
                            <span className="font-semibold text-[#202124] block">
                              {u.firstName} {u.lastName}
                            </span>
                            <span className="text-[11px] text-[#5F6368] flex items-center gap-1">
                              <Mail className="w-3 h-3 text-[#5F6368]" />
                              {u.email || "No email"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="py-3 px-4 text-[#5F6368]">
                        {u.contactNumber ? (
                          <div className="flex items-center gap-1 text-[#202124]">
                            <Phone className="w-3 h-3 text-[#5F6368]" />
                            <span>+{u.dialCode || "94"} {u.contactNumber}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">Not set</span>
                        )}
                        <span className="text-[10px] text-gray-400 block">
                          Provider: {u.authProvider || "LOCAL"}
                        </span>
                      </td>

                      {/* Roles */}
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {u.roles?.map((r) => (
                            <span
                              key={r}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                r === "HOST"
                                  ? "bg-[#FEF7E0] text-[#B06000] border-[#FCE8B2]"
                                  : r === "ADMIN"
                                  ? "bg-[#E8F0FE] text-[#1A73E8] border-[#C2E7FF]"
                                  : r === "MANAGER"
                                  ? "bg-[#F3E8FD] text-[#8430CE] border-[#E9D2FD]"
                                  : "bg-[#F1F3F4] text-[#5F6368] border-[#DADCE0]"
                              }`}
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        {u.isLocked || u.status === "LOCKED" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FCE8E6] text-[#C5221F] border border-[#FAD2CF]">
                            <Lock className="w-2.5 h-2.5" />
                            Locked
                          </span>
                        ) : u.status === "ACTIVE" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#E6F4EA] text-[#137333] border border-[#CEEAD6]">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F1F3F4] text-[#5F6368] border border-[#DADCE0]">
                            Inactive
                          </span>
                        )}
                      </td>

                      {/* Joined Date */}
                      <td className="py-3 px-4 text-[#5F6368]">
                        <span className="block">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                        </span>
                        {u.lastLoginAt && (
                          <span className="text-[10px] text-gray-400 block">
                            Last: {new Date(u.lastLoginAt).toLocaleDateString()}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Edit Details */}
                          <button
                            onClick={() => openEditModal(u)}
                            className="p-1.5 text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#F1F3F4] rounded transition-colors"
                            title="Edit details"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Role Assign */}
                          <button
                            onClick={() => openRoleModal(u)}
                            className="p-1.5 text-[#5F6368] hover:text-[#8430CE] hover:bg-[#F1F3F4] rounded transition-colors"
                            title="Change roles"
                          >
                            <Shield className="w-3.5 h-3.5" />
                          </button>

                          {/* Lock / Unlock */}
                          <button
                            onClick={() => handleToggleLock(u)}
                            className="p-1.5 text-[#5F6368] hover:text-[#C5221F] hover:bg-[#F1F3F4] rounded transition-colors"
                            title={u.isLocked ? "Unlock account" : "Lock account"}
                          >
                            {u.isLocked ? (
                              <Unlock className="w-3.5 h-3.5 text-[#137333]" />
                            ) : (
                              <Lock className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Reset Password */}
                          <button
                            onClick={() => {
                              setPasswordModalUser(u);
                              setNewPassword("");
                            }}
                            className="p-1.5 text-[#5F6368] hover:text-[#E37400] hover:bg-[#F1F3F4] rounded transition-colors"
                            title="Reset password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete (only non-host) */}
                          {!u.roles?.includes("HOST") && (
                            <button
                              onClick={() => setDeleteConfirmUser(u)}
                              className="p-1.5 text-[#5F6368] hover:text-[#C5221F] hover:bg-[#F1F3F4] rounded transition-colors"
                              title="Delete user"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── CREATE USER MODAL ── */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#DADCE0] space-y-4">
            <div className="flex items-center justify-between border-b border-[#DADCE0] pb-3">
              <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#1A73E8]" />
                Create New System User
              </h2>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1 text-[#5F6368] hover:bg-[#F1F3F4] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={createForm.firstName}
                    onChange={(e) => setCreateForm({ ...createForm, firstName: e.target.value })}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={createForm.lastName}
                    onChange={(e) => setCreateForm({ ...createForm, lastName: e.target.value })}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#202124] mb-1">Email Address</label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="e.g. host@ominiyet.com"
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#202124] mb-1">Initial Password *</label>
                <input
                  type="password"
                  required
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  placeholder="Min 6 characters"
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">Dial Code</label>
                  <input
                    type="text"
                    value={createForm.dialCode}
                    onChange={(e) => setCreateForm({ ...createForm, dialCode: e.target.value })}
                    placeholder="94"
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-semibold text-[#202124] mb-1">Contact Number</label>
                  <input
                    type="text"
                    value={createForm.contactNumber}
                    onChange={(e) => setCreateForm({ ...createForm, contactNumber: e.target.value })}
                    placeholder="e.g. 714911257"
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#202124] mb-1">Assign Initial Role</label>
                <select
                  value={createForm.roles?.[0] || "USER"}
                  onChange={(e) => setCreateForm({ ...createForm, roles: [e.target.value] })}
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg bg-white focus:outline-none focus:border-[#1A73E8]"
                >
                  <option value="USER">USER (Registered Traveler)</option>
                  <option value="MANAGER">MANAGER (Villa Concierge)</option>
                  <option value="ADMIN">ADMIN (Platform Administrator)</option>
                  <option value="HOST">HOST (Super Admin)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DADCE0]">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-3 py-2 border border-[#DADCE0] rounded-lg text-[#5F6368] hover:bg-[#F1F3F4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold rounded-lg shadow-sm"
                >
                  {isSubmitting ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── EDIT USER MODAL ── */}
      {editUser && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-[#DADCE0] space-y-4">
            <div className="flex items-center justify-between border-b border-[#DADCE0] pb-3">
              <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-[#1A73E8]" />
                Edit User: {editUser.firstName} {editUser.lastName}
              </h2>
              <button
                onClick={() => setEditUser(null)}
                className="p-1 text-[#5F6368] hover:bg-[#F1F3F4] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.firstName}
                    onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.lastName}
                    onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#202124] mb-1">Email Address</label>
                <input
                  type="email"
                  value={editForm.email || ""}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">Dial Code</label>
                  <input
                    type="text"
                    value={editForm.dialCode || ""}
                    onChange={(e) => setEditForm({ ...editForm, dialCode: e.target.value })}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-semibold text-[#202124] mb-1">Contact Number</label>
                  <input
                    type="text"
                    value={editForm.contactNumber || ""}
                    onChange={(e) => setEditForm({ ...editForm, contactNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DADCE0]">
                <button
                  type="button"
                  onClick={() => setEditUser(null)}
                  className="px-3 py-2 border border-[#DADCE0] rounded-lg text-[#5F6368] hover:bg-[#F1F3F4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold rounded-lg shadow-sm"
                >
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── ROLE ASSIGNMENT MODAL ── */}
      {roleModalUser && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-[#DADCE0] space-y-4">
            <div className="flex items-center justify-between border-b border-[#DADCE0] pb-3">
              <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#8430CE]" />
                Update Roles
              </h2>
              <button
                onClick={() => setRoleModalUser(null)}
                className="p-1 text-[#5F6368] hover:bg-[#F1F3F4] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#5F6368]">
              Select roles for <strong className="text-[#202124]">{roleModalUser.firstName} {roleModalUser.lastName}</strong>:
            </p>

            <form onSubmit={handleRoleSubmit} className="space-y-2 text-xs">
              {["HOST", "ADMIN", "MANAGER", "USER"].map((roleName) => (
                <label
                  key={roleName}
                  className="flex items-center gap-2 p-2 rounded-lg border border-[#DADCE0] hover:bg-[#F8F9FA] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedRoles.includes(roleName)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedRoles([...selectedRoles, roleName]);
                      } else {
                        setSelectedRoles(selectedRoles.filter((r) => r !== roleName));
                      }
                    }}
                    className="rounded text-[#1A73E8]"
                  />
                  <span className="font-semibold text-[#202124]">{roleName}</span>
                </label>
              ))}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DADCE0]">
                <button
                  type="button"
                  onClick={() => setRoleModalUser(null)}
                  className="px-3 py-1.5 border border-[#DADCE0] rounded-lg text-[#5F6368]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || selectedRoles.length === 0}
                  className="px-4 py-1.5 bg-[#8430CE] hover:bg-[#681DA8] text-white font-semibold rounded-lg"
                >
                  Update Roles
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── PASSWORD RESET MODAL ── */}
      {passwordModalUser && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-[#DADCE0] space-y-4">
            <div className="flex items-center justify-between border-b border-[#DADCE0] pb-3">
              <h2 className="text-sm font-bold text-[#202124] flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#E37400]" />
                Reset Password
              </h2>
              <button
                onClick={() => setPasswordModalUser(null)}
                className="p-1 text-[#5F6368] hover:bg-[#F1F3F4] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#5F6368]">
              Set a new password for <strong className="text-[#202124]">{passwordModalUser.firstName} {passwordModalUser.lastName}</strong>:
            </p>

            <form onSubmit={handlePasswordSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#202124] mb-1">New Password</label>
                <input
                  type="password"
                  required
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DADCE0]">
                <button
                  type="button"
                  onClick={() => setPasswordModalUser(null)}
                  className="px-3 py-1.5 border border-[#DADCE0] rounded-lg text-[#5F6368]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || newPassword.length < 6}
                  className="px-4 py-1.5 bg-[#E37400] hover:bg-[#C26200] text-white font-semibold rounded-lg"
                >
                  Set Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── DELETE CONFIRMATION MODAL ── */}
      {deleteConfirmUser && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-[#DADCE0] space-y-4">
            <div className="flex items-center gap-2 text-[#C5221F]">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <h2 className="text-sm font-bold">Confirm Account Deletion</h2>
            </div>

            <p className="text-xs text-[#5F6368]">
              Are you sure you want to deactivate and soft-delete user{" "}
              <strong className="text-[#202124]">{deleteConfirmUser.firstName} {deleteConfirmUser.lastName}</strong>? This will revoke all session tokens immediately.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmUser(null)}
                className="px-3 py-1.5 border border-[#DADCE0] rounded-lg text-[#5F6368]"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteSubmit}
                disabled={isSubmitting}
                className="px-4 py-1.5 bg-[#C5221F] hover:bg-[#A51D1A] text-white font-semibold rounded-lg"
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
