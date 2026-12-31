"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import toast from "react-hot-toast";
import { Users, ShieldAlert, MessageSquare } from "lucide-react";

export default function ManageUsersPage() {
  const { user, isAdmin, BACKEND_URL } = useApp();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    fetch(`${BACKEND_URL}/api/users`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setUsers(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    if (user && isAdmin) fetchUsers();
  }, [user, isAdmin]);

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === "blocked" ? "active" : "blocked";
    try {
      const res = await fetch(`${BACKEND_URL}/api/users/${userId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        toast.success(`User status changed to ${newStatus}`);
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, status: newStatus } : u))
        );
      } else {
        toast.error("Failed to update status");
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  const handleMakeAdmin = async (userId) => {
    if (!confirm("Are you sure you want to promote this user to Administrator?")) {
      return;
    }

    try {
      const res = await fetch(`${BACKEND_URL}/api/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role: "admin" }),
      });

      if (res.ok) {
        toast.success("User promoted to Admin");
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, role: "admin" } : u))
        );
      } else {
        toast.error("Failed to promote user");
      }
    } catch (err) {
      toast.error("Network error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-[var(--border-main)] space-y-1.5">
        <p className="font-mono text-xs text-[var(--text-muted)]">Administration</p>
        <h1 className="scene-display text-5xl text-[var(--text-main)] flex items-center gap-3">
          Manage users
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Oversee registered members, restrict account writes, promote administrators, or open direct messages.
        </p>
      </div>

      {/* Soft Block Policy Note */}
      <div className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] text-xs text-[var(--text-secondary)] flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" strokeWidth={1.5} />
        <p className="leading-relaxed">
          <strong className="text-[var(--text-main)] font-medium">Soft block policy:</strong>{" "}
          Blocked accounts keep read-only browsing access while bookings, trainer applications, and comments return “Action restricted by Admin”.
        </p>
      </div>

      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] overflow-hidden">
        {loading ? (
          <div className="p-16 text-center">
            <div className="w-6 h-6 border-2 border-[var(--border-strong)] border-t-[var(--accent)] rounded-full animate-spin mx-auto" />
          </div>
        ) : users.length === 0 ? (
          <div className="p-16 text-center text-sm text-[var(--text-muted)] space-y-2">
            <Users className="w-6 h-6 mx-auto" strokeWidth={1.5} />
            <p>No registered users found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-elevated)]/60 text-[var(--text-muted)] border-b border-[var(--border-main)]">
                <tr>
                  <th className="py-3.5 px-5 font-medium">User</th>
                  <th className="py-3.5 px-5 font-medium">Email</th>
                  <th className="py-3.5 px-5 font-medium">Role</th>
                  <th className="py-3.5 px-5 font-medium">Status</th>
                  <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)]">
                {users.map((u) => {
                  const isBlocked = u.status === "blocked";
                  const isAdminRole = u.role === "admin";

                  return (
                    <tr key={u._id} className="hover:bg-[var(--bg-elevated)]/40 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              u.image ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                u.name || "User"
                              )}&background=1b1b1e&color=f2ede4`
                            }
                            alt={u.name}
                            className="w-8 h-8 rounded-lg object-cover grayscale"
                          />
                          <span className="font-medium text-[var(--text-main)]">
                            {u.name || "Member"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-[var(--text-secondary)] font-mono">
                        {u.email}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`font-mono text-[11px] capitalize ${
                            isAdminRole
                              ? "text-[var(--accent)]"
                              : u.role === "trainer"
                              ? "text-[var(--text-main)]"
                              : "text-[var(--text-secondary)]"
                          }`}
                        >
                          {u.role || "user"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] capitalize text-[var(--text-secondary)]">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isBlocked ? "bg-[var(--negative)]" : "bg-[var(--positive)]"
                            }`}
                          />
                          {u.status || "active"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-2">
                        {u.email?.toLowerCase().trim() !== user?.email?.toLowerCase().trim() && (
                          <Link
                            href={`/dashboard/chat?email=${encodeURIComponent(u.email)}&name=${encodeURIComponent(u.name || "Member")}`}
                            className="h-8 px-3 rounded-lg border border-[var(--border-main)] hover:bg-[var(--bg-elevated)] text-[var(--text-main)] font-medium text-xs transition-colors inline-flex items-center gap-1.5"
                            title={`Chat with ${u.name || u.email}`}
                          >
                            <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.5} />
                            Chat
                          </Link>
                        )}

                        <button
                          onClick={() => handleToggleStatus(u._id, u.status)}
                          className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${
                            isBlocked
                              ? "border-[var(--positive)]/40 text-[var(--positive)] hover:bg-[var(--positive)]/10"
                              : "border-[var(--negative)]/40 text-[var(--negative)] hover:bg-[var(--negative)]/10"
                          }`}
                        >
                          {isBlocked ? "Unblock" : "Block"}
                        </button>

                        {!isAdminRole && (
                          <button
                            onClick={() => handleMakeAdmin(u._id)}
                            className="h-8 px-3 rounded-lg border border-[var(--border-main)] hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-main)] text-xs font-medium transition-colors"
                          >
                            Make admin
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
