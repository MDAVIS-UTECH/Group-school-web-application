/* CIT2011 Group Project — Student 5: Financial Accounting & Reporting Engineer | Group Project
   Assignment references:
   - Section 3(A), page 1: Financial Ledger Module (tuition, transactions, account status).
   - Section 6, page 3: tuition state ledgers, search queries and printable data output.
   - Section 4, page 2: native Vanilla JavaScript and browser storage.
   Student 5: Name: Michaelan Davis | ID#: 2005026 | Day/Time: Thursday@6pm
*/
"use strict";

document.addEventListener("DOMContentLoaded", function () {
  const ledgerRows = document.getElementById("ledgerRows");
  const transactionRows = document.getElementById("transactionRows");
  const toast = document.getElementById("toast");

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function getClassName(classId) {
    const group = PortalData.get("classes").find(item => item.id === classId);
    return group ? group.name : classId;
  }

  // Section 3(A): calculate each student's billed amount, total payments and account status.
  function buildAccount(student) {
    const fee = PortalData.get("fees").find(item => item.studentId === student.id) ||
      { tuition: 0, otherFees: 0, discount: 0, dueDate: "" };
    const payments = PortalData.get("payments").filter(item => item.studentId === student.id);
    const billed = Math.max(0, Number(fee.tuition) + Number(fee.otherFees) - Number(fee.discount));
    const paid = payments.reduce((sum, item) => sum + Number(item.amount), 0);
    const balance = Math.max(0, billed - paid);
    const status = balance === 0 ? "Paid" : paid > 0 ? "Pending" : "Outstanding";
    return { student, fee, payments, billed, paid, balance, status };
  }

  function getAccounts() {
    return PortalData.get("students").map(buildAccount);
  }

  function statusBadge(status) {
    const cssClass = status.toLowerCase();
    return `<span class="badge ${cssClass}">${status}</span>`;
  }

  // Section 6: search by student name/ID and filter by status/class.
  function renderLedger() {
    const search = document.getElementById("ledgerSearch").value.trim().toLowerCase();
    const status = document.getElementById("statusFilter").value;
    const classId = document.getElementById("classFilter").value;
    const accounts = getAccounts().filter(account => {
      const fullName = `${account.student.firstName} ${account.student.lastName}`.toLowerCase();
      const matchesSearch = !search || fullName.includes(search) || account.student.id.toLowerCase().includes(search);
      const matchesStatus = !status || account.status === status;
      const matchesClass = !classId || account.student.classId === classId;
      return matchesSearch && matchesStatus && matchesClass;
    });

    if (!accounts.length) {
      ledgerRows.innerHTML = '<tr><td colspan="9" class="empty-state">No accounts match the selected filters.</td></tr>';
      return;
    }
    ledgerRows.innerHTML = accounts.map(account => `
      <tr>
        <td><strong>${PortalData.escapeHTML(account.student.firstName)} ${PortalData.escapeHTML(account.student.lastName)}</strong><br><span class="muted small-text">${PortalData.escapeHTML(account.student.id)}</span></td>
        <td>${PortalData.escapeHTML(getClassName(account.student.classId))}</td>
        <td class="currency">${PortalData.money(account.fee.tuition)}</td>
        <td class="currency">${PortalData.money(account.fee.otherFees)}</td>
        <td class="currency">${PortalData.money(account.fee.discount)}</td>
        <td class="currency"><strong>${PortalData.money(account.billed)}</strong></td>
        <td class="currency">${PortalData.money(account.paid)}</td>
        <td class="currency"><strong>${PortalData.money(account.balance)}</strong></td>
        <td>${statusBadge(account.status)}</td>
      </tr>`).join("");
  }

  // Section 3(A): refresh dashboard totals using array methods and account calculations.
  function updateSummary() {
    const accounts = getAccounts();
    const billed = accounts.reduce((sum, account) => sum + account.billed, 0);
    const collected = accounts.reduce((sum, account) => sum + account.paid, 0);
    const outstanding = accounts.reduce((sum, account) => sum + account.balance, 0);
    document.getElementById("totalBilled").textContent = PortalData.money(billed);
    document.getElementById("totalCollected").textContent = PortalData.money(collected);
    document.getElementById("totalOutstanding").textContent = PortalData.money(outstanding);
    document.getElementById("paidCount").textContent = accounts.filter(account => account.status === "Paid").length;
  }

  function populateClassFilter() {
    const select = document.getElementById("classFilter");
    PortalData.get("classes").forEach(group => {
      const option = document.createElement("option");
      option.value = group.id;
      option.textContent = group.name;
      select.appendChild(option);
    });
  }

  function populatePaymentStudents() {
    const select = document.getElementById("paymentStudent");
    PortalData.get("students").forEach(student => {
      const option = document.createElement("option");
      option.value = student.id;
      option.textContent = `${student.firstName} ${student.lastName} (${student.id})`;
      select.appendChild(option);
    });
  }

  // Section 3(A): validate and append a payment transaction to the shared payments array.
  document.getElementById("paymentForm").addEventListener("submit", function (event) {
    event.preventDefault();
    const studentId = document.getElementById("paymentStudent").value;
    const amount = Number(document.getElementById("paymentAmount").value);
    const method = document.getElementById("paymentMethod").value;
    const date = document.getElementById("paymentDate").value;
    const reference = document.getElementById("paymentReference").value.trim();
    const note = document.getElementById("paymentNote").value.trim();

    if (!studentId || !method || !date || !reference || !Number.isFinite(amount) || amount <= 0) {
      showToast("Complete all required fields and enter a valid amount.");
      return;
    }
    const payments = PortalData.get("payments");
    if (payments.some(item => item.reference.toLowerCase() === reference.toLowerCase())) {
      showToast("That receipt/reference already exists. Enter a unique reference.");
      return;
    }
    payments.push({
      id: `PAY-${Date.now()}`, studentId, amount, method, date, reference, note
    });
    if (PortalData.set("payments", payments)) {
      this.reset();
      renderLedger();
      renderTransactions();
      updateSummary();
      showToast("Payment record saved and account balance updated.");
    } else {
      showToast("Could not save the payment record. Check browser storage.");
    }
  });

  // Section 6: multi-parameter transaction search.
  function renderTransactions() {
    const search = document.getElementById("transactionSearch").value.trim().toLowerCase();
    const dateFilter = document.getElementById("transactionDate").value;
    const students = PortalData.get("students");
    const matches = PortalData.get("payments").filter(payment => {
      const student = students.find(item => item.id === payment.studentId);
      const name = student ? `${student.firstName} ${student.lastName}`.toLowerCase() : "";
      const searchable = `${payment.id} ${payment.reference} ${payment.method} ${payment.note} ${payment.studentId} ${name}`.toLowerCase();
      return (!search || searchable.includes(search)) && (!dateFilter || payment.date === dateFilter);
    }).sort((a, b) => b.date.localeCompare(a.date));

    if (!matches.length) {
      transactionRows.innerHTML = '<tr><td colspan="6" class="empty-state">No transaction records match this search.</td></tr>';
      return;
    }
    transactionRows.innerHTML = matches.map(payment => `
      <tr><td><strong>${PortalData.escapeHTML(payment.reference)}</strong><br><span class="muted small-text">${PortalData.escapeHTML(payment.id)}</span></td>
      <td>${PortalData.escapeHTML(PortalData.studentName(payment.studentId))}</td>
      <td>${PortalData.escapeHTML(payment.date)}</td>
      <td>${PortalData.escapeHTML(payment.method)}</td>
      <td class="currency"><strong>${PortalData.money(payment.amount)}</strong></td>
      <td>${PortalData.escapeHTML(payment.note || "—")}</td></tr>`).join("");
  }

  // Section 6: create a print-ready report based on the chosen account status.
  function generateFinancialReport() {
    const status = document.getElementById("reportStatus").value;
    const accounts = getAccounts().filter(account => !status || account.status === status);
    const totalBilled = accounts.reduce((sum, account) => sum + account.billed, 0);
    const totalPaid = accounts.reduce((sum, account) => sum + account.paid, 0);
    const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
    const reportTitle = status ? `${status} accounts report` : "All student accounts report";

    document.getElementById("financialReport").innerHTML = `
      <article class="report-card">
        <div class="report-head"><div><span class="eyebrow">School Portal · Financial reporting</span><h2>${reportTitle}</h2><p class="muted small-text">Generated ${new Date().toLocaleDateString("en-JM")}</p></div><strong>${accounts.length} account(s)</strong></div>
        <div class="report-metrics">
          <div class="report-metric"><small>Total billed</small><strong>${PortalData.money(totalBilled)}</strong></div>
          <div class="report-metric"><small>Total collected</small><strong>${PortalData.money(totalPaid)}</strong></div>
          <div class="report-metric"><small>Outstanding balance</small><strong>${PortalData.money(totalBalance)}</strong></div>
        </div>
        <div class="table-wrap"><table><thead><tr><th>Student</th><th>Student ID</th><th>Class</th><th>Billed</th><th>Paid</th><th>Balance</th><th>Status</th></tr></thead><tbody>
        ${accounts.map(account => `<tr><td>${PortalData.escapeHTML(account.student.firstName)} ${PortalData.escapeHTML(account.student.lastName)}</td><td>${PortalData.escapeHTML(account.student.id)}</td><td>${PortalData.escapeHTML(getClassName(account.student.classId))}</td><td>${PortalData.money(account.billed)}</td><td>${PortalData.money(account.paid)}</td><td>${PortalData.money(account.balance)}</td><td>${account.status}</td></tr>`).join("")}
        </tbody></table></div>
        <p class="footer-note">This report uses fictional local demonstration records and is not an official school financial statement.</p>
      </article>`;
  }

  // Section 4: event listeners connect search controls to the DOM rendering functions.
  ["ledgerSearch", "statusFilter", "classFilter"].forEach(id => {
    document.getElementById(id).addEventListener(id === "ledgerSearch" ? "input" : "change", renderLedger);
  });
  document.getElementById("clearFilters").addEventListener("click", function () {
    document.getElementById("ledgerSearch").value = "";
    document.getElementById("statusFilter").value = "";
    document.getElementById("classFilter").value = "";
    renderLedger();
  });
  ["transactionSearch", "transactionDate"].forEach(id => {
    document.getElementById(id).addEventListener(id === "transactionSearch" ? "input" : "change", renderTransactions);
  });
  document.getElementById("clearTransactionSearch").addEventListener("click", function () {
    document.getElementById("transactionSearch").value = "";
    document.getElementById("transactionDate").value = "";
    renderTransactions();
  });
  document.getElementById("generateFinancialReport").addEventListener("click", generateFinancialReport);
  document.getElementById("printFinancialReport").addEventListener("click", function () {
    if (!document.querySelector("#financialReport .report-card")) {
      showToast("Generate a financial report before printing.");
      return;
    }
    window.print();
  });
  document.getElementById("resetDemo").addEventListener("click", function () {
    if (window.confirm("Restore all original fictional sample records? This replaces saved demo data.")) {
      PortalData.reset();
      renderLedger();
      renderTransactions();
      updateSummary();
      showToast("Demo data restored.");
    }
  });

  populateClassFilter();
  populatePaymentStudents();
  renderLedger();
  renderTransactions();
  updateSummary();
});
