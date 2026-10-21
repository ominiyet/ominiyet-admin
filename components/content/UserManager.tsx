"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  userService,
  UserItem,
  UserUpdateDto,
} from "../../service/userService";
import {
  Users,
  UserCheck,
  UserX,
  Shield,
  ShieldCheck,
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
  Smartphone,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface UserManagerProps {
  activeRoleFilter?: "ALL" | "ADMIN" | "USER";
}

export function UserManager({ activeRoleFilter = "ALL" }: UserManagerProps) {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>(activeRoleFilter);
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Sync selectedRole if parent tab changes
  useEffect(() => {
    setSelectedRole(activeRoleFilter);
  }, [activeRoleFilter]);

  // Modals
  const [editUser, setEditUser] = useState<UserItem | null>(null);
  const [roleModalUser, setRoleModalUser] = useState<UserItem | null>(null);
  const [passwordModalUser, setPasswordModalUser] = useState<UserItem | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserItem | null>(null);

  // ── Phone OTP Invite Modal State ──
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteStep, setInviteStep] = useState<1 | 2>(1);
  const [inviteForm, setInviteForm] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    dialCode: string;
    isoCode: string;
    phone: string;
    role: "ADMIN" | "USER";
    otp: string;
  }>({
    firstName: "",
    lastName: "",
    email: "",
    dialCode: "+94",
    isoCode: "LK",
    phone: "",
    role: "ADMIN",
    otp: "",
  });
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [otpExpiry, setOtpExpiry] = useState<number>(60);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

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
    setTimeout(() => setStatusMessage(null), 5000);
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

  // Countdown timer for OTP
  useEffect(() => {
    if (inviteModalOpen && inviteStep === 2 && otpExpiry > 0) {
      const timer = setInterval(() => {
        setOtpExpiry((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [inviteModalOpen, inviteStep, otpExpiry]);

  // Open Phone Invite Modal
  const openInviteModal = () => {
    setInviteStep(1);
    setDevOtp(null);
    setInviteForm({
      firstName: "",
      lastName: "",
      email: "",
      dialCode: "+94",
      isoCode: "LK",
      phone: "",
      role: selectedRole === "USER" ? "USER" : "ADMIN",
      otp: "",
    });
    setInviteModalOpen(true);
  };

  // Step 1: Send OTP to Phone
  const handleInitiateOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteForm.firstName.trim() || !inviteForm.lastName.trim()) {
      showStatus("error", "First name and last name are required.");
      return;
    }
    const cleanPhone = inviteForm.phone.replace(/[^0-9]/g, "");
    if (!cleanPhone || cleanPhone.length < 7) {
      showStatus("error", "Please enter a valid phone number.");
      return;
    }

    try {
      setIsSendingOtp(true);
      const res = await userService.initiatePhoneInvite({
        firstName: inviteForm.firstName.trim(),
        lastName: inviteForm.lastName.trim(),
        email: inviteForm.email.trim() || undefined,
        dialCode: inviteForm.dialCode.trim(),
        isoCode: inviteForm.isoCode.trim(),
        phone: cleanPhone,
        role: inviteForm.role,
      });

      if (res.success) {
        setDevOtp(res.data?.devOtp || null);
        setInviteStep(2);
        setOtpExpiry(res.data?.expiresInSeconds || 60);
        showStatus("success", `OTP code dispatched to ${inviteForm.dialCode} ${cleanPhone}.`);
      } else {
        showStatus("error", res.message || "Failed to dispatch verification code.");
      }
    } catch (err: any) {
      showStatus("error", err?.message || "Failed to send verification OTP.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Step 2: Verify OTP and finalize user creation
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = inviteForm.phone.replace(/[^0-9]/g, "");
    const cleanOtp = inviteForm.otp.trim();
    if (!cleanOtp || cleanOtp.length < 6) {
      showStatus("error", "Please enter the complete 6-digit OTP code.");
      return;
    }

    try {
      setIsVerifyingOtp(true);
      const res = await userService.verifyPhoneInvite({
        dialCode: inviteForm.dialCode.trim(),
        isoCode: inviteForm.isoCode.trim(),
        phone: cleanPhone,
        otp: cleanOtp,
        role: inviteForm.role,
      });

      if (res.success) {
        showStatus(
          "success",
          `User "${res.data.firstName} ${res.data.lastName}" verified and created as ${inviteForm.role} successfully!`
        );
        setInviteModalOpen(false);
        loadUsers();
      } else {
        showStatus("error", res.message || "Verification failed. Check the OTP and try again.");
      }
    } catch (err: any) {
      showStatus("error", err?.message || "Verification failed. Check the OTP and try again.");
    } finally {
      setIsVerifyingOtp(false);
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
  const adminCount = users.filter((u) => u.roles?.includes("ADMIN") || u.roles?.includes("HOST")).length;
  const generalCount = users.filter((u) => !u.roles?.includes("ADMIN") && !u.roles?.includes("HOST")).length;
  const activeCount = users.filter((u) => u.status === "ACTIVE").length;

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
            User Management & IAM Access
          </h1>
          <p className="text-xs text-[#5F6368] mt-0.5">
            Administer platform administrators, villa staff, and registered guests. All user registrations enforce Phone OTP verification.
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
            onClick={openInviteModal}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Smartphone className="w-4 h-4" />
            Add User via Phone OTP
          </button>
        </div>
      </div>

      {/* ── Segmented Scope Tabs: All / Admin Users / General Users ── */}
      <div className="flex items-center gap-2 border-b border-[#DADCE0] pb-2">
        <button
          onClick={() => setSelectedRole("ALL")}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            selectedRole === "ALL"
              ? "bg-[#1A73E8] text-white shadow-2xs"
              : "text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124]"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          All Users ({totalCount})
        </button>

        <button
          onClick={() => setSelectedRole("ADMIN")}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            selectedRole === "ADMIN"
              ? "bg-[#8430CE] text-white shadow-2xs"
              : "text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124]"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Admin Users & IAM ({adminCount})
        </button>

        <button
          onClick={() => setSelectedRole("USER")}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            selectedRole === "USER"
              ? "bg-[#137333] text-white shadow-2xs"
              : "text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124]"
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          General Users ({generalCount})
        </button>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#DADCE0] shadow-2xs">
          <span className="text-xs text-[#5F6368] font-medium block mb-1">Total Registered</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-[#202124]">{totalCount}</span>
            <Users className="w-5 h-5 text-[#1A73E8] opacity-70" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DADCE0] shadow-2xs">
          <span className="text-xs text-[#5F6368] font-medium block mb-1">Admin Users</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-[#8430CE]">{adminCount}</span>
            <ShieldCheck className="w-5 h-5 text-[#8430CE] opacity-70" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DADCE0] shadow-2xs">
          <span className="text-xs text-[#5F6368] font-medium block mb-1">General Users</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-[#137333]">{generalCount}</span>
            <UserCheck className="w-5 h-5 text-[#137333] opacity-70" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-[#DADCE0] shadow-2xs">
          <span className="text-xs text-[#5F6368] font-medium block mb-1">Active Accounts</span>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-[#1A73E8]">{activeCount}</span>
            <CheckCircle2 className="w-5 h-5 text-[#1A73E8] opacity-70" />
          </div>
        </div>
      </div>

      {/* ── Filters & Search ── */}
      <div className="bg-white p-3.5 rounded-xl border border-[#DADCE0] flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search users by name, phone, or email..."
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
            <option value="ADMIN">ADMIN</option>
            <option value="HOST">HOST</option>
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
                <th className="py-3 px-4">Contact (Phone OTP Verified)</th>
                <th className="py-3 px-4">IAM Roles</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Registered Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DADCE0]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#5F6368]">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#1A73E8]" />
                    Loading system users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#5F6368]">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    No users found matching current filters.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isAdminOrHost = u.roles?.includes("HOST") || u.roles?.includes("ADMIN");
                  return (
                    <tr key={u.id} className="hover:bg-[#F8F9FA] transition-colors">
                      {/* User Info */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 border ${
                              isAdminOrHost
                                ? "bg-[#F3E8FD] text-[#8430CE] border-[#D7AEFB]"
                                : "bg-[#E8F0FE] text-[#1A73E8] border-[#C2E7FF]"
                            }`}
                          >
                            {u.firstName?.[0]?.toUpperCase() || "U"}
                          </div>
                          <div>
                            <span className="font-semibold text-[#202124] block">
                              {u.firstName} {u.lastName}
                            </span>
                            {u.email ? (
                              <span className="text-[11px] text-[#5F6368] flex items-center gap-1">
                                <Mail className="w-3 h-3 text-[#5F6368]" />
                                {u.email}
                              </span>
                            ) : (
                              <span className="text-[11px] text-[#80868B] italic">No email linked</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Contact Number & Verification */}
                      <td className="py-3 px-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-[#202124] font-medium">
                            <Phone className="w-3 h-3 text-[#1A73E8]" />
                            <span>
                              {u.dialCode ? `+${u.dialCode.replace("+", "")}` : "+94"}{" "}
                              {u.contactNumber || "N/A"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            {u.contactVerified ? (
                              <span className="inline-flex items-center gap-1 text-[10px] text-[#137333] font-semibold">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                OTP Verified
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] text-[#E37400] font-medium">
                                Unverified
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Roles */}
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {u.roles?.map((r) => {
                            const isHost = r === "HOST";
                            const isAdmin = r === "ADMIN";
                            return (
                              <span
                                key={r}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                  isHost
                                    ? "bg-[#F3E8FD] text-[#8430CE] border-[#D7AEFB]"
                                    : isAdmin
                                    ? "bg-[#E8F0FE] text-[#1A73E8] border-[#AECBFA]"
                                    : "bg-[#F1F3F4] text-[#3C4043] border-[#DADCE0]"
                                }`}
                              >
                                {isAdminOrHost && <Shield className="w-2.5 h-2.5" />}
                                {r}
                              </span>
                            );
                          })}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors cursor-pointer ${
                            u.status === "ACTIVE"
                              ? "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6] hover:bg-[#CEEAD6]"
                              : "bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF] hover:bg-[#FAD2CF]"
                          }`}
                          title="Click to toggle active status"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              u.status === "ACTIVE" ? "bg-[#137333]" : "bg-[#C5221F]"
                            }`}
                          />
                          {u.status}
                        </button>
                      </td>

                      {/* Registered Date */}
                      <td className="py-3 px-4 text-[#5F6368]">
                        <span className="flex items-center gap-1 text-[11px]">
                          <Calendar className="w-3 h-3" />
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "Initial"}
                        </span>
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

      {/* ═════════════════════════════════════════════════════════════════════ */}
      {/* ── PHONE OTP INVITATION & USER CREATION MODAL ── */}
      {/* ═════════════════════════════════════════════════════════════════════ */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#DADCE0] space-y-4">
            <div className="flex items-center justify-between border-b border-[#DADCE0] pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center border border-[#AECBFA]">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#202124]">
                    Add User via Phone OTP
                  </h2>
                  <p className="text-[11px] text-[#5F6368]">
                    {inviteStep === 1
                      ? "Step 1 of 2: Phone & Account Profile"
                      : "Step 2 of 2: OTP Verification"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInviteModalOpen(false)}
                className="p-1 text-[#5F6368] hover:bg-[#F1F3F4] rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* STEP 1: Details & Send Code */}
            {inviteStep === 1 && (
              <form onSubmit={handleInitiateOtp} className="space-y-3.5 text-xs">
                <div className="bg-[#E8F0FE] border border-[#AECBFA] text-[#1A73E8] p-3 rounded-xl flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#1A73E8]" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>Phone OTP Security:</strong> All admin and general accounts must be verified through a registered mobile number OTP before access is granted.
                  </p>
                </div>

                {/* Role Selection */}
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Select Account Role *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setInviteForm({ ...inviteForm, role: "ADMIN" })}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        inviteForm.role === "ADMIN"
                          ? "border-[#8430CE] bg-[#F3E8FD] text-[#8430CE]"
                          : "border-[#DADCE0] hover:bg-[#F8F9FA] text-[#5F6368]"
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-xs mb-0.5">
                        <span>Admin User</span>
                        <Shield className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[10px] opacity-80 block">Console & Management Access</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setInviteForm({ ...inviteForm, role: "USER" })}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        inviteForm.role === "USER"
                          ? "border-[#137333] bg-[#E6F4EA] text-[#137333]"
                          : "border-[#DADCE0] hover:bg-[#F8F9FA] text-[#5F6368]"
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-xs mb-0.5">
                        <span>General User</span>
                        <UserCheck className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[10px] opacity-80 block">Guest Traveler Account</span>
                    </button>
                  </div>
                </div>

                {/* Names */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#202124] mb-1">First Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Hasika"
                      value={inviteForm.firstName}
                      onChange={(e) => setInviteForm({ ...inviteForm, firstName: e.target.value })}
                      className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#202124] mb-1">Last Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Sandaruwan"
                      value={inviteForm.lastName}
                      onChange={(e) => setInviteForm({ ...inviteForm, lastName: e.target.value })}
                      className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">
                    Mobile Phone Number *
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={inviteForm.dialCode}
                      onChange={(e) => setInviteForm({ ...inviteForm, dialCode: e.target.value })}
                      className="w-28 px-2 py-2 border border-[#DADCE0] rounded-lg bg-white font-medium focus:outline-none focus:border-[#1A73E8]"
                    >
                      <option value="+94">🇱🇰 +94</option>
                      <option value="+1">🇺🇸 +1</option>
                      <option value="+44">🇬🇧 +44</option>
                      <option value="+61">🇦🇺 +61</option>
                      <option value="+49">🇩🇪 +49</option>
                      <option value="+971">🇦🇪 +971</option>
                      <option value="+91">🇮🇳 +91</option>
                    </select>

                    <input
                      type="tel"
                      required
                      placeholder="e.g. 706459413"
                      value={inviteForm.phone}
                      onChange={(e) => setInviteForm({ ...inviteForm, phone: e.target.value })}
                      className="flex-1 px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                    />
                  </div>
                  <span className="text-[10px] text-[#5F6368] mt-1 block">
                    Enter the phone number without leading zero (e.g. 706459413).
                  </span>
                </div>

                {/* Email (Optional) */}
                <div>
                  <label className="block font-semibold text-[#202124] mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    placeholder="e.g. user@example.com"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg focus:outline-none focus:border-[#1A73E8]"
                  />
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DADCE0]">
                  <button
                    type="button"
                    onClick={() => setInviteModalOpen(false)}
                    className="px-3 py-2 border border-[#DADCE0] rounded-lg text-[#5F6368] hover:bg-[#F1F3F4]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSendingOtp}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    {isSendingOtp ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Sending OTP...
                      </>
                    ) : (
                      <>
                        Send Verification Code
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: OTP Verification */}
            {inviteStep === 2 && (
              <form onSubmit={handleVerifyOtp} className="space-y-4 text-xs">
                <div className="text-center p-3 bg-[#F8F9FA] rounded-xl border border-[#DADCE0] space-y-1">
                  <span className="text-[11px] text-[#5F6368] block">Code sent via SMS to</span>
                  <span className="text-sm font-bold text-[#202124]">
                    {inviteForm.dialCode} {inviteForm.phone}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInviteStep(1)}
                    className="text-[10px] text-[#1A73E8] hover:underline block mx-auto"
                  >
                    Edit Phone Number
                  </button>
                </div>

                {/* Development Mode Quick-Fill Banner */}
                {devOtp && (
                  <div className="p-3 bg-[#FEF7E0] border border-[#FEEFC3] rounded-xl flex items-center justify-between text-[#B06000]">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider block">
                        Dev Mode Detected
                      </span>
                      <span className="text-xs font-mono font-bold text-[#202124]">
                        OTP: {devOtp}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInviteForm({ ...inviteForm, otp: devOtp })}
                      className="px-2.5 py-1 bg-[#1A73E8] text-white text-[11px] font-semibold rounded-lg hover:bg-[#1557B0] transition-colors"
                    >
                      Fill Code
                    </button>
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-[#202124] mb-1.5 text-center">
                    Enter 6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    autoFocus
                    placeholder="• • • • • •"
                    value={inviteForm.otp}
                    onChange={(e) => setInviteForm({ ...inviteForm, otp: e.target.value.replace(/[^0-9]/g, "") })}
                    className="w-full text-center text-xl tracking-[0.4em] font-mono py-2.5 px-3 border-2 border-[#1A73E8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20"
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#5F6368] px-1">
                  <span>
                    Expires in: <strong className="text-[#202124]">{otpExpiry}s</strong>
                  </span>
                  {otpExpiry === 0 ? (
                    <button
                      type="button"
                      onClick={handleInitiateOtp}
                      className="text-[#1A73E8] font-semibold hover:underline"
                    >
                      Resend OTP Code
                    </button>
                  ) : (
                    <span className="text-[#80868B]">Resend available after countdown</span>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-[#DADCE0]">
                  <button
                    type="button"
                    onClick={() => setInviteStep(1)}
                    className="px-3 py-2 border border-[#DADCE0] rounded-lg text-[#5F6368] hover:bg-[#F1F3F4]"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={isVerifyingOtp || inviteForm.otp.length < 6}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#137333] hover:bg-[#0D5B27] disabled:opacity-50 text-white font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    {isVerifyingOtp ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verify & Create User
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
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
                Update IAM Roles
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
              Are you sure you want to deactivate and delete user{" "}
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
