"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { DollarSign, CreditCard, Calendar } from "lucide-react";

export default function TransactionsPage() {
  const { user, isAdmin, BACKEND_URL } = useApp();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && isAdmin) {
      fetch(`${BACKEND_URL}/api/bookings/all`, {
        credentials: "include",
      })
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => {
          setTransactions(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [user, isAdmin, BACKEND_URL]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[var(--text-main)] flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-emerald-400" />
          Platform Payment Transactions
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Read-only audit record of all Stripe payments processed across PulseForge.
        </p>
      </div>

      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center">
            <div className="flex flex-col items-center gap-3 py-8" role="status" aria-label="Loading"><div className="relative w-36 h-[2px] bg-[var(--border-strong)] overflow-hidden rounded-full"><div className="studio-loader-bar absolute inset-y-0 left-0 w-2/5 bg-[var(--accent)] rounded-full" /></div><span className="font-mono text-[11px] text-[var(--text-muted)]">Loading</span></div>
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-16 text-center space-y-2">
            <CreditCard className="w-12 h-12 text-[var(--text-muted)] mx-auto" />
            <h3 className="text-base font-bold text-[var(--text-main)]">No Transactions Logged</h3>
            <p className="text-xs text-[var(--text-muted)]">
              When athletes checkout classes, the transaction history appears here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--bg-elevated)] text-[var(--text-muted)] uppercase font-bold tracking-wider border-b border-[var(--border-main)]">
                <tr>
                  <th className="py-4 px-6">User Email</th>
                  <th className="py-4 px-6">Enrolled Class</th>
                  <th className="py-4 px-6">Amount</th>
                  <th className="py-4 px-6">Date</th>
                  <th className="py-4 px-6 text-right">Transaction ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-main)]">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-[var(--bg-elevated)] transition-colors">
                    <td className="py-4 px-6 font-mono text-[var(--text-secondary)]">
                      {tx.userEmail}
                    </td>
                    <td className="py-4 px-6 font-semibold text-[var(--text-main)]">
                      {tx.className}
                    </td>
                    <td className="py-4 px-6 font-bold text-[var(--positive)] tabular-nums">
                      {String(tx.currency || "usd").toLowerCase() === "bdt"
                        ? `৳${Number(tx.price || 0).toLocaleString("en-US")}`
                        : `$${tx.price}`}
                      {tx.billingMode === "subscription" && (
                        <span className="text-[10px] font-mono text-[var(--text-muted)] ml-1">
                          / {tx.billingInterval || "mo"}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-[var(--text-muted)]">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        {new Date(tx.paidAt).toLocaleDateString(undefined, {
                          dateStyle: "medium",
                        })}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right font-mono text-[11px] text-cyan-400">
                      {tx.transactionId}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
