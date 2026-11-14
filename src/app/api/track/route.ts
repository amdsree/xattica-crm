import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

function maskCustomerName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "Customer";
  const first = parts[0];
  if (parts.length === 1) {
    return first.length > 2 ? `${first.slice(0, 2)}***` : `${first}*`;
  }
  return `${first} ${parts[parts.length - 1][0]}***`;
}

function getStatusInfo(status: string, outcome?: string | null) {
  switch (status) {
    case "RECEIVED":
      return {
        label: "Received at Workshop Counter",
        step: 1,
        color: "blue",
      };
    case "ASSIGNED":
      return {
        label: "Assigned to Service Specialist",
        step: 2,
        color: "sky",
      };
    case "DIAGNOSIS_WIP":
      return {
        label: "Bench Diagnostics & Testing in Progress",
        step: 2,
        color: "amber",
      };
    case "TRANSFER_IN_TRANSIT":
      return {
        label: "Hardware in Transit to Chip-Level Central Hub",
        step: 2,
        color: "indigo",
      };
    case "TRANSFER_WIP":
      return {
        label: "Chip-Level Micro-Soldering / Repair at Hub",
        step: 2,
        color: "purple",
      };
    case "TRANSFER_QA":
      return {
        label: "Stress Testing & Quality Assurance",
        step: 3,
        color: "purple",
      };
    case "READY_FOR_DELIVERY":
      return {
        label: "Repair Complete: Ready for Pickup",
        step: 3,
        color: "emerald",
      };
    case "DELIVERED_PAID":
    case "DELIVERED_CREDIT":
      return {
        label: "Delivered to Customer",
        step: 4,
        color: "zinc",
      };
    case "NON_REPAIRABLE":
      return {
        label: outcome === "NON_REPAIRABLE" ? "Inspected: Non-Repairable" : "Closed: Non-Repairable",
        step: 4,
        color: "rose",
      };
    case "RETURNED_UNREPAIRED":
      return {
        label: "Returned Unrepaired",
        step: 4,
        color: "rose",
      };
    default:
      return {
        label: status.replace(/_/g, " "),
        step: 2,
        color: "blue",
      };
  }
}

export async function GET(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(ip, "public-track", 30, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Too many lookup attempts. Please wait ${limit.retryAfterSeconds} seconds before trying again.`,
        },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(req.url);
    const jobNo = searchParams.get("jobNo")?.trim().toUpperCase();
    const phone = searchParams.get("phone")?.trim();

    if (!jobNo || !phone) {
      return NextResponse.json(
        { error: "Both Job Sheet Number and registered phone number are required." },
        { status: 400 }
      );
    }

    const inputPhoneDigits = phone.replace(/\D/g, "");
    if (inputPhoneDigits.length < 4) {
      return NextResponse.json(
        { error: "Please enter at least the last 4 digits of your registered phone number." },
        { status: 400 }
      );
    }

    let job = null;
    try {
      job = await prisma.jobSheet.findUnique({
        where: { jobNo },
        include: {
          customer: { select: { name: true, phone: true } },
          originBranch: { select: { name: true, code: true, phone: true, address: true } },
          servicingBranch: { select: { name: true, code: true, phone: true } },
          partsUsed: {
            select: {
              partName: true,
              quantity: true,
              sellingPrice: true,
            },
          },
        },
      });
    } catch {
      if (!process.env.DATABASE_URL?.startsWith("postgres")) {
        job = {
          jobNo: "COK-2026-0001",
          status: "READY_FOR_DELIVERY",
          closedOutcome: "REPAIR_DONE",
          deviceType: "Custom Gaming PC",
          brand: "Asus ROG",
          modelNumber: "Strix Z790 / RTX 4080",
          serialNumber: "SN-ROG-88219",
          physicalCondition: "Clean chassis, all panels intact.",
          complaintDescription: "No display under GPU load, random PCIe bus reset.",
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
          tatDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
          closedAt: null,
          estimatedCost: 3500,
          serviceCharge: 1500,
          paymentStatus: "UNPAID",
          customer: { name: "Anand Menon", phone: "+91 98470 11002" },
          originBranch: {
            name: "Cochin Hub",
            code: "COK",
            phone: "+91 98470 00000",
            address: "Edappally Toll, Cochin, Kerala",
          },
          servicingBranch: null,
          partsUsed: [
            {
              partName: "PCIe 5.0 Riser Cable & Thermal Grizzly Pad",
              quantity: 1,
              sellingPrice: 1800,
            },
          ],
        };
      }
    }

    if (!job) {
      return NextResponse.json(
        {
          error: "No matching service record found. Please verify your Job Sheet Number and mobile number.",
        },
        { status: 404 }
      );
    }

    const storedPhoneDigits = job.customer.phone.replace(/\D/g, "");
    const matches =
      storedPhoneDigits.length >= 4 &&
      (storedPhoneDigits.endsWith(inputPhoneDigits) ||
        inputPhoneDigits.endsWith(storedPhoneDigits));

    if (!matches) {
      return NextResponse.json(
        {
          error: "No matching service record found. Please verify your Job Sheet Number and mobile number.",
        },
        { status: 404 }
      );
    }

    const statusMeta = getStatusInfo(job.status, job.closedOutcome);

    const isReadyOrClosed = [
      "READY_FOR_DELIVERY",
      "DELIVERED_PAID",
      "DELIVERED_CREDIT",
    ].includes(job.status);

    const isDelivered = ["DELIVERED_PAID", "DELIVERED_CREDIT"].includes(job.status);
    const isWip = [
      "ASSIGNED",
      "DIAGNOSIS_WIP",
      "TRANSFER_IN_TRANSIT",
      "TRANSFER_WIP",
      "TRANSFER_QA",
    ].includes(job.status);

    const timeline = [
      {
        step: 1,
        title: "Intake Registered",
        description: `Device checked in at Xattica ${job.originBranch.name}`,
        date: job.createdAt,
        completed: true,
        current: job.status === "RECEIVED",
      },
      {
        step: 2,
        title: "Technical Diagnosis & Repair",
        description: ["TRANSFER_IN_TRANSIT", "TRANSFER_WIP", "TRANSFER_QA"].includes(job.status)
          ? `Transferred to Central Hub (${job.servicingBranch?.name || "Cochin"}) for chip-level repair`
          : "Bench diagnostics, circuit analysis, and component testing",
        date: job.status !== "RECEIVED" ? job.updatedAt : null,
        completed: isReadyOrClosed || job.status !== "RECEIVED",
        current: isWip,
      },
      {
        step: 3,
        title: "Ready for Pickup",
        description: `Hardware repaired and available at ${job.originBranch.name}`,
        date: isReadyOrClosed ? job.updatedAt : null,
        completed: isReadyOrClosed,
        current: job.status === "READY_FOR_DELIVERY",
      },
      {
        step: 4,
        title: "Delivered & Closed",
        description: "Device handed over and warranty invoice issued",
        date: job.closedAt,
        completed: isDelivered,
        current: isDelivered,
      },
    ];

    const billedParts = isReadyOrClosed
      ? job.partsUsed.map((p) => ({
          partName: p.partName,
          quantity: p.quantity,
          price: p.sellingPrice,
        }))
      : [];

    const totalEstimate =
      job.estimatedCost !== null && job.estimatedCost !== undefined
        ? job.estimatedCost
        : null;

    const totalBilled = isReadyOrClosed
      ? (job.serviceCharge || 0) +
        billedParts.reduce((sum, p) => sum + p.price * p.quantity, 0)
      : null;

    return NextResponse.json({
      jobNo: job.jobNo,
      status: job.status,
      statusLabel: statusMeta.label,
      statusStep: statusMeta.step,
      statusColor: statusMeta.color,
      device: {
        type: job.deviceType,
        brand: job.brand,
        model: job.modelNumber,
        serialNumber: job.serialNumber,
        physicalCondition: job.physicalCondition,
        complaint: job.complaintDescription,
      },
      dates: {
        intakeDate: job.createdAt,
        estimatedDelivery: job.tatDate,
        deliveredDate: job.closedAt,
      },
      branch: {
        name: job.originBranch.name,
        code: job.originBranch.code,
        phone: job.originBranch.phone,
        address: job.originBranch.address,
      },
      customer: {
        maskedName: maskCustomerName(job.customer.name),
      },
      billing: {
        isAvailable: isReadyOrClosed,
        totalEstimate,
        serviceCharge: isReadyOrClosed ? job.serviceCharge : null,
        parts: billedParts,
        totalBilled,
        paymentStatus: job.paymentStatus,
      },
      timeline,
    });
  } catch (error) {
    console.error("[public-track]", error);
    return NextResponse.json(
      { error: "Unable to retrieve service status at this time. Please try again shortly." },
      { status: 500 }
    );
  }
}
