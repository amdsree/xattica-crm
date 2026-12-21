"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import {
  Wrench,
  Search,
  PlusCircle,
  Clock,
  AlertTriangle,
  CheckCircle,
  Building2,
  Share2,
  ArrowRightLeft,
  ChevronRight,
  Filter,
} from "lucide-react";

interface JobPart {
  id: string;
  partName: string;
  sellingPrice: number;
  landingPrice: number;
  quantity: number;
}

interface JobSheet {
  id: string;
  jobNo: string;
  originBranchId: string;
  servicingBranchId?: string | null;
  originBranch: { id: string; name: string; code: string };
  servicingBranch?: { id: string; name: string; code: string } | null;
  customer: { name: string; phone: string; address?: string | null };
  assignedTech?: { name: string } | null;
  deviceType: string;
  brand: string;
  modelNumber: string;
  serialNumber: string;
  complaintDescription: string;
  physicalCondition: string;
  isWarranty: boolean;
  status: string;
  tatDate?: string | null;
  estimatedCost?: number | null;
  estimatedSpareCost?: number | null;
  serviceCharge: number;
  paymentStatus: string;
  paymentMethod?: string | null;
  creditDueDate?: string | null;
  closedOutcome?: string | null;
  partsUsed: JobPart[];
  createdAt: string;
  closedAt?: string | null;
}

export default function JobsQueuePage() {
  const { currentUser, branches } = useAuth();
  const [jobs, setJobs] = useState<JobSheet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedBranchId, setSelectedBranchId] = useState("");

  const canFilterAllBranches =
    currentUser?.role === "SUPER_ADMIN" ||
    currentUser?.role === "SUB_ADMIN" ||
    currentUser?.role === "STAFF_MANAGER";

  const fetchJobs = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (canFilterAllBranches && selectedBranchId) {
        params.append("branchId", selectedBranchId);
      }
      if (search) params.append("search", search);

      const res = await fetch(`/api/jobs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(Array.isArray(data) ? data : data.jobs || []);
      }
    } catch (err) {
      console.error("Failed to fetch jobs", err);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, selectedBranchId, search]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const filteredJobs = jobs.filter((j) => {
    if (statusFilter === "ALL") return true;
    if (statusFilter === "IN_PROGRESS") {
      return ["RECEIVED", "ASSIGNED", "DIAGNOSIS_WIP"].includes(j.status);
    }
    if (statusFilter === "APPROVAL_PENDING") {
      return j.status === "APPROVAL_PENDING";
    }
    if (statusFilter === "INTER_BRANCH") {
      return [
        "TRANSFER_IN_TRANSIT",
        "TRANSFER_WIP",
        "TRANSFER_QA",
      ].includes(j.status);
    }
    if (statusFilter === "OVERDUE") {
      return !j.closedAt && new Date(j.createdAt) < sevenDaysAgo;
    }
    if (statusFilter === "CLOSED") {
      return Boolean(j.closedAt);
    }
    return true;
  });

  const overdueCount = jobs.filter(
    (j) => !j.closedAt && new Date(j.createdAt) < sevenDaysAgo
  ).length;

  const approvalCount = jobs.filter(
    (j) => j.status === "APPROVAL_PENDING"
  ).length;

  const inProgressCount = jobs.filter((j) =>
    ["RECEIVED", "ASSIGNED", "DIAGNOSIS_WIP", "TRANSFER_WIP"].includes(j.status)
  ).length;

  const closedCount = jobs.filter((j) => Boolean(j.closedAt)).length;

  const getStatusBadge = (
    status: string,
    createdAt: string,
    closedAt?: string | null,
    paymentMethod?: string | null,
    creditDueDate?: string | null
  ) => {
    const isOverdue = !closedAt && new Date(createdAt) < sevenDaysAgo;

    if (isOverdue) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
          <AlertTriangle className="w-3 h-3" />
          OVERDUE (&gt;7d)
        </span>
      );
    }

    switch (status) {
      case "RECEIVED":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-800 border border-zinc-200">
            Intake Received
          </span>
        );
      case "ASSIGNED":
      case "DIAGNOSIS_WIP":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
            In Progress
          </span>
        );
      case "APPROVAL_PENDING":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            Approval Pending
          </span>
        );
      case "TRANSFER_IN_TRANSIT":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
            <ArrowRightLeft className="w-3 h-3" />
            Transfer In Transit
          </span>
        );
      case "TRANSFER_WIP":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200">
            <Wrench className="w-3 h-3" />
            Servicing at Branch
          </span>
        );
      case "TRANSFER_QA":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
            <ArrowRightLeft className="w-3 h-3" />
            Returning to Origin
          </span>
        );
      case "READY_FOR_DELIVERY":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            Ready for Delivery
          </span>
        );
      case "DELIVERED_PAID":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
            {paymentMethod && paymentMethod !== "CREDIT"
              ? `Payment Collected (${paymentMethod})`
              : "Payment Collected"}
          </span>
        );
      case "DELIVERED_CREDIT": {
        const isCreditOverdue = creditDueDate
          ? new Date(creditDueDate) < now
          : Boolean(closedAt && new Date(closedAt) < sevenDaysAgo);
        if (isCreditOverdue) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-300">
              <AlertTriangle className="w-3 h-3" />
              Credit Overdue (&gt;7d)
            </span>
          );
        }
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-300">
            Credit (7-Day Limit)
          </span>
        );
      }
      case "NON_REPAIRABLE":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-800 border border-rose-200">
            Non Repairable
          </span>
        );
      case "RETURNED_UNREPAIRED":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-700">
            Returned No Service
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-800">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
              Service Jobs Queue
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-600 border border-zinc-200">
              {canFilterAllBranches
                ? "All Branches"
                : currentUser?.branch?.name}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            PC, laptop, and field IT service work orders.
          </p>
        </div>

        <Link
          href="/jobs/new"
          className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium transition-colors whitespace-nowrap"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          New Jobsheet
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white px-4 py-3.5 rounded-lg border border-zinc-200/90">
          <div className="flex items-center justify-between text-zinc-500 text-[11px] font-medium uppercase tracking-wider">
            <span>In Progress</span>
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-zinc-950 mt-1.5 tabular-nums">
            {inProgressCount}
          </p>
        </div>

        <div className="bg-white px-4 py-3.5 rounded-lg border border-zinc-200/90">
          <div className="flex items-center justify-between text-zinc-500 text-[11px] font-medium uppercase tracking-wider">
            <span>Overdue (&gt;7d)</span>
            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-red-600 mt-1.5 tabular-nums">
            {overdueCount}
          </p>
        </div>

        <div className="bg-white px-4 py-3.5 rounded-lg border border-zinc-200/90">
          <div className="flex items-center justify-between text-zinc-500 text-[11px] font-medium uppercase tracking-wider">
            <span>Approval Pending</span>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-zinc-950 mt-1.5 tabular-nums">
            {approvalCount}
          </p>
        </div>

        <div className="bg-white px-4 py-3.5 rounded-lg border border-zinc-200/90">
          <div className="flex items-center justify-between text-zinc-500 text-[11px] font-medium uppercase tracking-wider">
            <span>Closed Cases</span>
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-zinc-950 mt-1.5 tabular-nums">
            {closedCount}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-zinc-200/90 overflow-hidden">
        <div className="p-3.5 border-b border-zinc-200/80 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5 justify-between items-stretch sm:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by Job #, phone, customer, or serial..."
                className="w-full pl-8 pr-3 h-8.5 bg-zinc-50 border border-zinc-200 rounded-md text-xs text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:border-zinc-400 focus:outline-none transition-colors"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {canFilterAllBranches && (
              <div className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-zinc-400" />
                <select
                  className="bg-zinc-50 border border-zinc-200 rounded-md px-2.5 h-8.5 text-xs font-medium text-zinc-800 focus:bg-white focus:border-zinc-400 focus:outline-none"
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                >
                  <option value="">All Branches</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.code})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto text-xs">
            {[
              { id: "ALL", label: `All (${jobs.length})` },
              { id: "IN_PROGRESS", label: `In Progress (${inProgressCount})` },
              { id: "APPROVAL_PENDING", label: `Waiting Approval (${approvalCount})` },
              { id: "INTER_BRANCH", label: "Inter-Branch" },
              { id: "OVERDUE", label: `Overdue >7d (${overdueCount})` },
              { id: "CLOSED", label: `Closed (${closedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors ${
                  statusFilter === tab.id
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="py-14 text-center text-zinc-500 text-xs">
            Loading service jobs...
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="py-14 text-center text-zinc-500 text-xs">
            No service jobs found matching the current criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50/80 border-b border-zinc-200 text-zinc-500 font-medium text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Job ID</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Registered</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Device & Serial</th>
                  <th className="py-2.5 px-3">Complaint</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Branch & Tech</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Age / TAT</th>
                  <th className="py-2.5 px-3.5 text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredJobs.map((job) => {
                  const createdDate = new Date(job.createdAt);
                  const daysOld = Math.floor(
                    (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24)
                  );

                  return (
                    <tr
                      key={job.id}
                      className="hover:bg-zinc-50/90 transition-colors"
                    >
                      <td className="py-3 px-3.5 font-mono font-semibold text-zinc-950 whitespace-nowrap">
                        <Link href={`/jobs/${job.id}`} className="hover:text-red-600 transition-colors">
                          {job.jobNo}
                        </Link>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap tabular-nums">
                        <p className="font-medium text-zinc-900">
                          {createdDate.toLocaleDateString()}
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          {createdDate.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </td>

                      <td className="py-3 px-3">
                        <p className="font-medium text-zinc-900">
                          {job.customer.name}
                        </p>
                        <p className="text-[11px] text-zinc-500 tabular-nums">{job.customer.phone}</p>
                      </td>

                      <td className="py-3 px-3">
                        <p className="font-medium text-zinc-900">
                          {job.brand} {job.modelNumber}
                        </p>
                        <p className="text-[11px] text-zinc-500 font-mono">
                          SN: {job.serialNumber}
                        </p>
                      </td>

                      <td className="py-3 px-3 max-w-[220px]">
                        <p className="text-zinc-800 truncate">
                          {job.complaintDescription}
                        </p>
                        {job.isWarranty && (
                          <span className="text-[10px] text-emerald-700 font-medium block mt-0.5">
                            Warranty
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <span className="font-mono font-semibold text-zinc-900">
                            {job.originBranch.code}
                          </span>
                          {job.servicingBranch &&
                            job.servicingBranch.id !== job.originBranchId && (
                              <span className="text-zinc-500 font-mono text-[11px]">
                                -&gt; {job.servicingBranch.code}
                              </span>
                            )}
                        </div>
                        <p className="text-[11px] text-zinc-500 truncate">
                          {job.assignedTech?.name || "Unassigned"}
                        </p>
                      </td>

                      <td className="py-3 px-3 whitespace-nowrap">
                        {getStatusBadge(
                          job.status,
                          job.createdAt,
                          job.closedAt,
                          job.paymentMethod,
                          job.creditDueDate
                        )}
                      </td>

                      <td className="py-3 px-3 text-zinc-500 whitespace-nowrap tabular-nums">
                        <p className="font-medium text-zinc-900">
                          {daysOld === 0 ? "Today" : `${daysOld}d`}
                        </p>
                        {job.tatDate && (
                          <p className="text-[11px] text-zinc-400">
                            TAT {new Date(job.tatDate).toLocaleDateString()}
                          </p>
                        )}
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap">
                        <Link
                          href={`/jobs/${job.id}`}
                          className="inline-flex items-center gap-0.5 px-2.5 py-1 border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 rounded-md font-medium transition-colors"
                        >
                          Open
                          <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                        </Link>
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
