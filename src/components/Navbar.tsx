"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import {
  PlusCircle,
  LayoutDashboard,
  Wrench,
  Building2,
  LogOut,
  KeyRound,
} from "lucide-react";
import ChangePasswordModal from "@/components/ChangePasswordModal";

export default function Navbar() {
  const pathname = usePathname();
  const {
    currentUser,
    branches,
    adminBranchView,
    switchAdminBranch,
    logout,
    isLoading,
  } = useAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  if (pathname === "/login" || pathname === "/track" || pathname.startsWith("/track/")) {
    return null;
  }

  if (isLoading || !currentUser) {
    return (
      <header className="border-b border-zinc-200 bg-white h-14 flex items-center justify-between px-6">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-zinc-200 animate-pulse rounded-md" />
          <span className="font-medium text-xs text-zinc-400">Loading Xattica CRM...</span>
        </div>
      </header>
    );
  }

  const canAccessAdmin =
    currentUser.role === "SUPER_ADMIN" ||
    currentUser.role === "SUB_ADMIN" ||
    currentUser.role === "STAFF_MANAGER";

  return (
    <header className="border-b border-zinc-200/90 bg-white/95 backdrop-blur-sm sticky top-0 z-50 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 gap-4">
          <div className="flex items-center gap-6 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-8 h-8 rounded-md overflow-hidden bg-zinc-950 flex items-center justify-center ring-1 ring-zinc-900/10 shrink-0">
                <Image
                  src="/xattica-logo.jpg"
                  alt="Xattica Logo"
                  width={32}
                  height={32}
                  className="object-cover w-full h-full"
                  priority
                />
              </div>
              <div className="leading-none">
                <span className="text-sm font-bold tracking-tight text-zinc-950 block">
                  XATTICA
                </span>
                <span className="text-[10px] text-zinc-500 font-medium block mt-0.5 whitespace-nowrap">
                  Service CRM
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <Link
                href="/"
                className={`px-2.5 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors ${
                  pathname === "/"
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-zinc-500" />
                  Jobs Queue
                </span>
              </Link>

              <Link
                href="/jobs/new"
                className={`px-2.5 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors ${
                  pathname === "/jobs/new"
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <PlusCircle className="w-3.5 h-3.5 text-zinc-500" />
                  New Jobsheet
                </span>
              </Link>

              {canAccessAdmin && (
                <Link
                  href="/admin"
                  className={`px-2.5 py-1.5 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors ${
                    pathname === "/admin"
                      ? "bg-zinc-100 text-zinc-950"
                      : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <LayoutDashboard className="w-3.5 h-3.5 text-zinc-500" />
                    Admin Center
                  </span>
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canAccessAdmin && (
              <div className="hidden lg:flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 px-2.5 h-8 rounded-md text-xs">
                <Building2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <select
                  className="bg-transparent font-medium text-zinc-800 focus:outline-none cursor-pointer text-xs"
                  value={adminBranchView || ""}
                  onChange={(e) => switchAdminBranch(e.target.value || null)}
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

            <div className="hidden sm:flex items-center gap-1.5 px-2.5 h-8 rounded-md bg-zinc-50 border border-zinc-200/80 text-xs text-zinc-700 whitespace-nowrap">
              <span className="font-medium text-zinc-900">{currentUser.name}</span>
              <span className="text-zinc-300">/</span>
              <span className="font-mono text-[11px] text-zinc-500">
                {currentUser.branch?.code || currentUser.role.replace("_", " ")}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              title="Change Password"
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 text-xs font-medium whitespace-nowrap transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5 text-zinc-500" />
              <span className="hidden sm:inline">Password</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void logout();
              }}
              title="Sign out"
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-md border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 text-xs font-medium whitespace-nowrap transition-colors"
            >
              <LogOut className="w-3.5 h-3.5 text-zinc-500" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </div>

      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </header>
  );
}
