# Xattica CRM: Operations Manual for Branch Staff & Technicians

**System URL:** `https://service.xatticagaming.win`  
**Target Roles:** Branch Managers, Intake Desk Staff, In-House Technicians, Field Technicians

---

## 1. Quick Role Guide

| Role | Primary Duties | Key Permissions |
| :--- | :--- | :--- |
| **Branch Manager / Counter Staff** | Customer intake, delivery, payment collection | Create jobsheets, close cases, record payments, print receipts |
| **In-House Technician (Chip-Level/Bench)** | Bench hardware diagnosis, component soldering, parts testing | Claim jobs, update diagnosis logs, allocate spare parts, request reopen |
| **Field Technician (Doorstep Visits)** | On-site client visits, doorstep diagnostics, pickups | Update mobile status, record field findings, deliver hardware |

---

## 2. Signing In & Account Setup

1. Open your browser and go to `https://service.xatticagaming.win/login`.
2. Enter your assigned username and password.
3. Click **Sign in to Xattica CRM**.
4. Check your header bar at the top right. Make sure your name and home branch code appear correctly.
5. **Change your temporary password:**
   - Click the **Password** button in the top navigation bar.
   - Enter your current password.
   - Enter your new password (minimum 8 characters).
   - Click **Update Password**.

---

## 3. Creating a New Job Sheet (Intake Counter)

Follow these steps when a customer drops off a computer or component:

```
[Customer Drop-Off] -> [Click "New Jobsheet"] -> [Enter Specs & Issue] -> [Print Receipt]
```

1. Click **New Jobsheet** in the top navigation bar.
2. Select your **Origin Branch** (your store location).
3. **Customer Details:**
   - Enter the customer's full name.
   - Enter their 10-digit mobile phone number.
   - Enter their email and city address (optional).
4. **Hardware Specifications:**
   - Select the device type (Custom Gaming PC, Workstation, Laptop, GPU, Motherboard).
   - Enter the brand, model, and serial number.
   - List included accessories (power supply cables, display adapters, external antennas).
   - Carefully record the physical condition (scratches, dents, missing screws, liquid marks).
5. **Reported Problem:**
   - Describe the exact issue reported by the customer (e.g., No Display, Overheating, Blue Screen of Death, Random Shutdowns).
6. **Cost Estimate:**
   - Enter an approximate initial estimate if discussed with the customer.
7. Click **Create & Print Jobsheet**.
8. Hand the printed **Customer Counter Receipt** to the client. Attach the **Workshop Tag** to the physical device.

---

## 4. Managing the Jobs Queue

The **Jobs Queue** (`/`) is your daily workshop dashboard.

### Finding Specific Jobs
- **Search Bar:** Type the Job Sheet Number (e.g., `COK-2026-0042`), customer name, or phone number.
- **Status Filter:** Select one status to focus your list:
  - `ALL`: Shows all active workshop jobs.
  - `RECEIVED`: New intake awaiting technician assignment.
  - `ASSIGNED`: Assigned to a technician, diagnosis pending.
  - `DIAGNOSIS_WIP`: Under active bench inspection or repair.
  - `READY_FOR_DELIVERY`: Repaired or finished, awaiting customer pickup.
  - `DELIVERED_PAID`: Case closed and settled.
- **Branch Scope:** Technicians see jobs belonging to their home workshop. Administrative staff can filter by specific branch.

---

## 5. Technician Workflow: Diagnosis & Servicing

### Step A: Claiming or Assigning a Job
1. Locate the job in the queue with status `RECEIVED`.
2. Click the job card to open the Job Details view.
3. Select your name from the **Assigned Technician** dropdown and click **Assign**.
4. Status changes automatically to `DIAGNOSIS_WIP`.

### Step B: Logging Bench Findings
1. Scroll down to **Workshop Logs & Remarks**.
2. Type clear technical observations (e.g., "Tested VRM MOSFETs: Phase 2 shorted. 12V rail pulling 0V.").
3. Click **Update Technical Logs**.

### Step C: Allocating Spare Parts from Inventory
1. In the **Parts & Spares Used** section, click **Add Replacement Part**.
2. Select the part from available branch stock (e.g., Thermal Paste Arctic MX-6, 1TB NVMe SSD).
3. Specify the quantity used.
4. The system automatically calculates:
   - Part Cost (Landing value)
   - Customer Billed Price
   - Automatic deduction from store inventory quantity.
5. Click **Save Parts**.

---

## 6. Inter-Branch Transfers (Hub & Chip-Level Escalation)

When a branch needs specialized chip-level repair at Cochin Central Workshop:

```
[Origin Branch: DISPATCH] -> [Courier Transit] -> [Hub: RECEIVE] -> [Hub: REPAIR] -> [RETURN]
```

### Dispatching to Another Branch
1. Open the Job Sheet.
2. Under **Custody Transfer**, select the **Servicing Branch** (e.g., `Xattica Cochin`).
3. Enter courier tracking number or courier personnel name.
4. Click **Initiate Transfer**. Status updates to `TRANSFER_IN_TRANSIT`.

### Receiving at the Servicing Branch
1. When the package arrives physically at Cochin, open the job card.
2. Click **Confirm Package Arrival**.
3. Status changes to `TRANSFER_WIP`. Cochin technicians can now run diagnostics and solder components.

### Returning Hardware to Origin Branch
1. Once bench testing completes, click **Send Back to Home Branch**.
2. When the original store receives the box, click **Confirm Return Received**.
3. Status changes to `READY_FOR_DELIVERY`.

---

## 7. Closing Cases & Customer Delivery

When repair completes or hardware is returned unrepaired:

### Step 1: Set Final Outcome
Open the job sheet and click **Close Case / Settle Bill**:
- `REPAIR_DONE`: Hardware repaired and quality tested.
- `NON_REPAIRABLE`: Board level failure beyond repair (burnt PCB layers).
- `RETURNED_NO_SERVICE`: Customer cancelled or rejected estimate.

### Step 2: Final Service Charges
- Enter the final **Labor / Service Charge** (Rs).
- Verify all replacement parts are listed.

### Step 3: Payment Collection
Select the customer payment mode:
- **PAID (Cash / UPI / Card):** Enter transaction reference. Case marks as `DELIVERED_PAID`.
- **CREDIT (Payment Due):** Delivery on credit requires Super Admin or Sub Admin authorization. Delivery cannot proceed on credit without approval.
- **UNPAID:** Item ready on counter, awaiting customer arrival.

### Step 4: Final Handover
1. Click **Confirm Settlement & Print Delivery Note**.
2. Collect the customer signature on the delivery challan.
3. Hand over the physical device and warranty card.

---

## 8. Service Reopening Protocol

If a completed job sheet needs rework or warranty re-inspection:

```
[Technician Requests Reopen] -> [Admin Reviews Reason] -> [Approved: Back to WIP]
```

1. Completed cases are locked to protect accounting records.
2. Technicians cannot directly edit a completed case.
3. **To request a reopen:**
   - Open the completed job sheet.
   - Click **Request Reopen Service**.
   - Enter a clear explanation (e.g., "Customer returned with intermittent display drop after 2 days").
   - Click **Submit Reopen Request**.
4. The request alerts Super Admin (`admin`) and Sub Admins (`theerdha`, `ctowaves`).
5. Once an administrator approves, the job moves back to `DIAGNOSIS_WIP` with full audit history preserved.

---

## 9. Quick Help & Support Escalation

| Issue | Resolution |
| :--- | :--- |
| **Forgot password** | Contact Super Admin (`admin`) to reset credentials. |
| **Serial number mismatch** | Add note to technical logs before starting disassembly. |
| **Out of stock replacement part** | Contact store inventory manager to transfer stock. |
| **Credit delivery approval needed** | Contact Sub Admin (`theerdha` / `ctowaves`) or Super Admin. |
