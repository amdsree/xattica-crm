"use client";

import React, { useState, useEffect, Suspense, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  CheckCircle2,
  Clock,
  Phone,
  MapPin,
  Laptop,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Receipt,
  Cpu,
  RefreshCw,
} from "lucide-react";

interface TimelineItem {
  step: number;
  title: string;
  description: string;
  date: string | null;
  completed: boolean;
  current: boolean;
}

interface TrackResult {
  jobNo: string;
  status: string;
  statusLabel: string;
  statusStep: number;
  statusColor: string;
  device: {
    type: string;
    brand: string;
    model: string;
    serialNumber: string;
    physicalCondition: string;
    complaint: string;
  };
  dates: {
    intakeDate: string;
    estimatedDelivery?: string | null;
    deliveredDate?: string | null;
  };
  branch: {
    name: string;
    code: string;
    phone: string;
    address: string;
  };
  customer: {
    maskedName: string;
  };
  billing: {
    isAvailable: boolean;
    totalEstimate?: number | null;
    serviceCharge?: number | null;
    parts: Array<{ partName: string; quantity: number; price: number }>;
    totalBilled?: number | null;
    paymentStatus: string;
  };
  timeline: TimelineItem[];
}

function TrackContent() {
  const searchParams = useSearchParams();
  const [jobNo, setJobNo] = useState(searchParams.get("jobNo") || "");
  const [phone, setPhone] = useState(searchParams.get("phone") || "");
  const [result, setResult] = useState<TrackResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const performLookup = useCallback(async (targetJob: string, targetPhone: string) => {
    if (!targetJob.trim() || !targetPhone.trim()) {
      setError("Please enter both Job Sheet Number and registered phone number.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const query = new URLSearchParams({
        jobNo: targetJob.trim().toUpperCase(),
        phone: targetPhone.trim(),
      });

      const res = await fetch(`/api/track?${query.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to find service record.");
      }

      setResult(data);
    } catch (err) {
      setResult(null);
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const paramJob = searchParams.get("jobNo");
    const paramPhone = searchParams.get("phone");
    if (paramJob && paramPhone) {
      setJobNo(paramJob);
      setPhone(paramPhone);
      performLookup(paramJob, paramPhone);
    }
  }, [searchParams, performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(jobNo, phone);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="border-b border-zinc-800 bg-zinc-900/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/track" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg overflow-hidden bg-black flex items-center justify-center flex-shrink-0 border border-zinc-700">
              <Image
                src="/xattica-logo.jpg"
                alt="Xattica Logo"
                width={36}
                height={36}
                className="object-cover w-full h-full"
                priority
              />
            </div>
            <div>
              <span className="text-base font-black tracking-tight text-white block leading-tight">
                XATTICA
              </span>
              <span className="text-[9px] text-red-500 font-bold tracking-wider uppercase block">
                Customer Service Tracker
              </span>
            </div>
          </Link>

          <Link
            href="/login"
            className="text-xs font-semibold text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-zinc-700 transition-colors"
          >
            Staff Portal
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/60 border border-red-800/60 text-red-400 text-xs font-bold tracking-wide uppercase">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Live Hardware Repair Status</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Track Your PC & Component Service
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto">
            Enter your Job Sheet Number and registered mobile number to check real-time workshop bench diagnostics, estimated completion, and collection readiness.
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Job Sheet Number *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. COK-2026-0001"
                    value={jobNo}
                    onChange={(e) => setJobNo(e.target.value.toUpperCase())}
                    className="w-full pl-3 pr-9 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-mono text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <Search className="w-4 h-4 text-zinc-500 absolute right-3 top-3 pointer-events-none" />
                </div>
                <span className="text-[10px] text-zinc-500 block mt-1">
                  Found on your printed counter receipt slip.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Registered Mobile Number *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Full 10 digits or last 4 digits"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-3 pr-9 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm font-mono text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <Phone className="w-4 h-4 text-zinc-500 absolute right-3 top-3 pointer-events-none" />
                </div>
                <span className="text-[10px] text-zinc-500 block mt-1">
                  The contact number provided during counter intake.
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-red-950 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Searching Records...</span>
                  </>
                ) : (
                  <>
                    <span>Track Status</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-4 p-4 rounded-xl bg-red-950/40 border border-red-800/80 text-red-300 text-xs flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Lookup Notice</span>
                <span className="text-zinc-300">{error}</span>
              </div>
            </div>
          )}
        </div>

        {result && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-800 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 bg-zinc-800 text-zinc-200 rounded-md border border-zinc-700">
                      {result.jobNo}
                    </span>
                    <span className="text-xs text-zinc-400">
                      Client: <strong className="text-white">{result.customer.maskedName}</strong>
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-white mt-1.5 flex items-center gap-2">
                    <Laptop className="w-5 h-5 text-red-500" />
                    <span>{result.device.brand} {result.device.model}</span>
                  </h2>
                  <span className="text-xs text-zinc-400 block mt-0.5">
                    Category: {result.device.type} | S/N: {result.device.serialNumber}
                  </span>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-[10px] font-bold text-zinc-400 block uppercase tracking-wider">
                    Current Milestone
                  </span>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-bold mt-1 border ${
                      result.status === "READY_FOR_DELIVERY"
                        ? "bg-emerald-950/80 text-emerald-300 border-emerald-700"
                        : result.status.startsWith("DELIVERED")
                        ? "bg-zinc-800 text-zinc-300 border-zinc-700"
                        : result.status.startsWith("TRANSFER")
                        ? "bg-purple-950/80 text-purple-300 border-purple-700"
                        : result.status === "NON_REPAIRABLE"
                        ? "bg-rose-950/80 text-rose-300 border-rose-700"
                        : "bg-blue-950/80 text-blue-300 border-blue-700"
                    }`}
                  >
                    {result.statusLabel}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">
                  Service Progress Roadmap
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  {result.timeline.map((item) => (
                    <div
                      key={item.step}
                      className={`p-3.5 rounded-xl border text-xs relative transition-all ${
                        item.current
                          ? "bg-red-950/40 border-red-600/80 shadow-md ring-1 ring-red-600/50"
                          : item.completed
                          ? "bg-zinc-950/70 border-emerald-800/60"
                          : "bg-zinc-950/30 border-zinc-800/60 opacity-60"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-[10px] uppercase tracking-wider text-zinc-400">
                          Step 0{item.step}
                        </span>
                        {item.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : item.current ? (
                          <Clock className="w-4 h-4 text-red-400 animate-pulse" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-zinc-700" />
                        )}
                      </div>

                      <span className="font-bold text-white block text-xs">
                        {item.title}
                      </span>
                      <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                        {item.description}
                      </p>

                      {item.date && (
                        <span className="text-[10px] text-zinc-500 block mt-2 font-mono">
                          {new Date(item.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                  <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-2">
                    <MapPin className="w-4 h-4 text-red-500" />
                    <span className="text-xs font-bold text-white">
                      Workshop Location & Helpline
                    </span>
                  </div>
                  <div className="text-xs space-y-1">
                    <span className="font-bold text-white block">
                      Xattica {result.branch.name} ({result.branch.code})
                    </span>
                    <p className="text-zinc-400 text-[11px] leading-relaxed">
                      {result.branch.address}
                    </p>
                    <div className="pt-2">
                      <a
                        href={`tel:${result.branch.phone.replace(/\s+/g, "")}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-xs font-semibold border border-zinc-700 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Call Store: {result.branch.phone}</span>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                  <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-2">
                    <Cpu className="w-4 h-4 text-red-500" />
                    <span className="text-xs font-bold text-white">
                      Reported Issue & Diagnostics
                    </span>
                  </div>
                  <div className="text-xs space-y-1.5">
                    <div>
                      <span className="text-[10px] text-zinc-500 block uppercase font-bold">
                        Customer Reported Issue
                      </span>
                      <p className="text-zinc-300 text-xs">
                        {result.device.complaint}
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] text-zinc-500 block uppercase font-bold">
                        Intake Physical State
                      </span>
                      <p className="text-zinc-400 text-[11px]">
                        {result.device.physicalCondition || "Standard bench intake."}
                      </p>
                    </div>
                    {result.dates.estimatedDelivery && (
                      <div className="pt-1 flex items-center justify-between border-t border-zinc-800 text-xs">
                        <span className="text-zinc-400">Target Delivery TAT:</span>
                        <span className="font-bold text-white font-mono">
                          {new Date(result.dates.estimatedDelivery).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {result.billing.isAvailable && (
                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
                    <div className="flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-white">
                        Service Bill Summary
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        result.billing.paymentStatus === "PAID"
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                          : "bg-amber-950 text-amber-300 border border-amber-800"
                      }`}
                    >
                      {result.billing.paymentStatus === "PAID" ? "Settled / Paid" : "Payable on Pickup"}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-zinc-400">
                      <span>Service & Labor Charges:</span>
                      <span className="font-mono text-white">
                        Rs {(result.billing.serviceCharge || 0).toLocaleString()}
                      </span>
                    </div>

                    {result.billing.parts.length > 0 && (
                      <div className="pt-2 border-t border-zinc-800 space-y-1">
                        <span className="text-[10px] font-bold text-zinc-500 uppercase block">
                          Replaced Components & Hardware
                        </span>
                        {result.billing.parts.map((p, index) => (
                          <div key={index} className="flex justify-between text-[11px] text-zinc-300">
                            <span>
                              {p.partName} {p.quantity > 1 ? `x ${p.quantity}` : ""}
                            </span>
                            <span className="font-mono">
                              Rs {(p.price * p.quantity).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t border-zinc-800 flex justify-between items-center text-sm">
                      <span className="font-bold text-white">Total Amount:</span>
                      <span className="font-black text-emerald-400 text-base font-mono">
                        Rs {(result.billing.totalBilled || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-800/80 py-6 text-center text-xs text-zinc-500">
        <p>Xattica - Premier PC Builder In Kerala | Workshop Helpline: +91 98470 00000</p>
      </footer>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400 text-sm">
          Loading Xattica Service Tracker...
        </div>
      }
    >
      <TrackContent />
    </Suspense>
  );
}
