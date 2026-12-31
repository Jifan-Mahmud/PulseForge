"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import toast from "react-hot-toast";
import { CheckSquare, Eye, X, Check, Award, AlertCircle } from "lucide-react";

export default function AppliedTrainersPage() {
  const { user, isAdmin, BACKEND_URL } = useApp();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [selectedApp, setSelectedApp] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [processing, setProcessing] = useState(false);

  const fetchApplications = () => {
    fetch(`${BACKEND_URL}/api/trainer-applications`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setApplications(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    if (user && isAdmin) fetchApplications();
  }, [user, isAdmin]);

  const openModal = (app) => {
    setSelectedApp(app);
    setFeedback("");
  };

  const handleDecision = async (status) => {
    if (!selectedApp) return;

    setProcessing(true);
    try {
      const res = await fetch(
        `${BACKEND_URL}/api/trainer-applications/${selectedApp._id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            status,
            feedback,
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        toast.success(`Application marked as ${status}!`);
        setSelectedApp(null);
        fetchApplications();
      } else {
        toast.error(data.message || "Failed to update application");
      }
    } catch (err) {
      toast.error("Decision update failed");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[var(--text-main)] flex items-center gap-2">
          <CheckSquare className="w-6 h-6 text-emerald-400" />
          Pending Trainer Applications
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Review coach submissions, verify athletic credentials, and approve or reject with custom feedback.
        </p>
      </div>

      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center">
            <div className="flex flex-col items-center gap-3 py-8" role="status" aria-label="Loading"><div className="relative w-36 h-[2px] bg-[var(--border-strong)] overflow-hidden rounded-full"><div className="studio-loader-bar absolute inset-y-0 left-0 w-2/5 bg-[var(--accent)] rounded-full" /></div><span className="font-mono text-[11px] text-[var(--text-muted)]">Loading</span></div>
          </div>
        ) : applications.length === 0 ? (
          <div className="p-16 text-center space-y-2">
            <Award className="w-12 h-12 text-[var(--text-muted)] mx-auto" />
            <h3 className="text-base font-bold text-[var(--text-main)]">No Pending Applications</h3>
            <p className="text-xs text-[var(--text-muted)]">
              All submitted trainer applications have been reviewed!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-elevated)] text-[var(--text-muted)] uppercase font-bold tracking-wider border-b border-[var(--border-main)]">
                <tr>
                  <th className="py-4 px-6">Applicant</th>
                  <th className="py-4 px-6">Email</th>
                  <th className="py-4 px-6">Specialty</th>
                  <th className="py-4 px-6">Experience</th>
                  <th className="py-4 px-6 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)]">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-[var(--bg-elevated)] transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            app.userImage ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              app.userName || "Trainer"
                            )}&background=10b981&color=000`
                          }
                          alt={app.userName}
                          className="w-8 h-8 rounded-full border border-[var(--border-main)] object-cover"
                        />
                        <span className="font-bold text-[var(--text-main)] block">
                          {app.userName}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-[var(--text-secondary)] font-mono">
                      {app.userEmail}
                    </td>
                    <td className="py-4 px-6 text-emerald-400 font-semibold">
                      {app.specialty}
                    </td>
                    <td className="py-4 px-6 text-[var(--text-secondary)]">
                      {app.experience} years
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => openModal(app)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-bold text-xs flex items-center gap-1.5 ml-auto transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details & Review Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-2xl p-6 sm:p-8 space-y-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-main)]">
              <h3 className="text-lg font-bold text-[var(--text-main)]">Review Trainer Candidate</h3>
              <button
                onClick={() => setSelectedApp(null)}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-main)] text-xs text-[var(--text-secondary)]">
              <div className="flex justify-between py-1 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Candidate Name:</span>
                <span className="font-bold text-[var(--text-main)]">{selectedApp.userName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Candidate Email:</span>
                <span className="font-mono text-[var(--text-main)]">{selectedApp.userEmail}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Experience:</span>
                <span className="font-bold text-emerald-400">
                  {selectedApp.experience} Years Field Coaching
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-[var(--border-main)]">
                <span className="text-[var(--text-muted)]">Primary Specialty:</span>
                <span className="font-bold text-cyan-400">{selectedApp.specialty}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[var(--text-muted)]">Availability / Schedule:</span>
                <span className="font-medium text-[var(--text-main)]">{selectedApp.availableTime}</span>
              </div>
            </div>

            {/* Admin Feedback Input */}
            <div>
              <label className="text-xs font-semibold text-[var(--text-secondary)] block mb-1.5">
                Admin Review Feedback (Shown to Candidate upon rejection or update)
              </label>
              <textarea
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Write specific feedback regarding credentials, certifications, or expectations..."
                className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-main)] text-[var(--text-main)] text-xs focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            {/* Two Action Buttons: Approve and Reject */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => handleDecision("Reject")}
                disabled={processing}
                className="flex-1 py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 font-bold text-xs transition-colors disabled:opacity-50"
              >
                Reject Application
              </button>

              <button
                onClick={() => handleDecision("Approved")}
                disabled={processing}
                className="flex-1 py-3 rounded-xl bg-emerald-500 text-black hover:opacity-95 font-black text-xs transition-colors shadow-md shadow-none disabled:opacity-50"
              >
                Approve (Promote to Trainer)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
