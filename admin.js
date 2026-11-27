/*
  Morant Bay High School — Administrator Student Registry
  Student 3: Carissa Williams.
  Assignment sections: administrator CRUD / student registration and shared localStorage.
*/
"use strict";

document.addEventListener("DOMContentLoaded", function () {
  const session = AuthState.requireRole("admin");
  if (!session) return;

  const form = document.getElementById("studentForm");
  const tbody = document.getElementById("studentTableBody");
  const summary = document.getElementById("summaryStats");
  let editingId = null;

  function classForGrade(grade) {
    return grade === "Grade 11" ? "C11A" : "C10A";
  }
  function nextStudentId(students) {
    const nums = students.map(student => {
      const match = String(student.id || "").match(/MBHS-\d{4}-(\d+)/);
      return match ? Number(match[1]) : 0;
    });
    return "MBHS-" + new Date().getFullYear() + "-" + String(Math.max(0, ...nums) + 1).padStart(3, "0");
  }
  function render() {
    const students = PortalData.get("students");
    tbody.innerHTML = "";
    if (!students.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No students registered yet.</td></tr>';
    } else {
      students.forEach(student => {
        const name = student.fullName || [student.firstName, student.lastName].filter(Boolean).join(" ");
        const id = student.id || student.studentId;
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${PortalData.escapeHTML(id)}</td>
          <td>${PortalData.escapeHTML(name)}</td>
          <td>${PortalData.escapeHTML(student.gradeLevel || "")}</td>
          <td>${PortalData.escapeHTML(student.semester || "Semester 1")}</td>
          <td><span class="badge">${PortalData.escapeHTML(student.enrollmentStatus || student.status || "Active")}</span></td>
          <td><button type="button" class="btn-edit" data-edit="${PortalData.escapeHTML(id)}">Edit</button>
          <button type="button" class="btn-delete" data-delete="${PortalData.escapeHTML(id)}">Delete</button></td>`;
        tbody.appendChild(row);
      });
    }
    const active = students.filter(s => (s.enrollmentStatus || s.status) === "Active").length;
    const grades = new Set(students.map(s => s.gradeLevel || (s.classId && s.classId.startsWith("C11") ? "Grade 11" : "Grade 10"))).size;
    summary.innerHTML = `
      <div class="stat-card"><strong>${students.length}</strong><span>Total Students</span></div>
      <div class="stat-card"><strong>${active}</strong><span>Active</span></div>
      <div class="stat-card"><strong>${grades}</strong><span>Grade Levels</span></div>`;
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const fullName = document.getElementById("fullName").value.trim();
    const gradeLevel = document.getElementById("gradeLevel").value;
    const semester = document.getElementById("semester").value;
    const enrollmentStatus = document.getElementById("enrollmentStatus").value;
    if (fullName.length < 3 || !/^[a-zA-Z\s.'-]+$/.test(fullName) || !gradeLevel || !semester || !enrollmentStatus) {
      alert("Please enter a valid full name and complete every field.");
      return;
    }
    const students = PortalData.get("students");
    const duplicate = students.find(s => (s.fullName || `${s.firstName} ${s.lastName}`).toLowerCase() === fullName.toLowerCase() && s.id !== editingId);
    if (duplicate) { alert("A student with that name is already registered."); return; }

    if (editingId) {
      const index = students.findIndex(s => s.id === editingId);
      if (index >= 0) {
        const parts = fullName.split(/\s+/);
        students[index] = { ...students[index], fullName, firstName:parts.shift(), lastName:parts.join(" "), gradeLevel, semester, enrollmentStatus, status:enrollmentStatus, classId:classForGrade(gradeLevel) };
      }
    } else {
      const parts = fullName.split(/\s+/);
      const id = nextStudentId(students);
      students.push({
        id, studentId:id, fullName, firstName:parts.shift(), lastName:parts.join(" "),
        gradeLevel, semester, enrollmentStatus, status:enrollmentStatus,
        classId:classForGrade(gradeLevel)
      });
    }
    if (!PortalData.set("students", students)) { alert("Could not save the shared student records."); return; }
    editingId = null;
    form.reset();
    document.getElementById("enrollmentStatus").value = "Active";
    form.querySelector('button[type="submit"]').textContent = "Register Student";
    render();
  });
  tbody.addEventListener("click", function (event) {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");
    const students = PortalData.get("students");
    if (editButton) {
      const student = students.find(s => s.id === editButton.dataset.edit);
      if (!student) return;
      editingId = student.id;
      document.getElementById("fullName").value = student.fullName || `${student.firstName} ${student.lastName}`;
      document.getElementById("gradeLevel").value = student.gradeLevel || "Grade 10";
      document.getElementById("semester").value = student.semester || "Semester 1";
      document.getElementById("enrollmentStatus").value = student.enrollmentStatus || student.status || "Active";
      form.querySelector('button[type="submit"]').textContent = "Update Student";
      form.scrollIntoView({ behavior:"smooth", block:"center" });
    }
    if (deleteButton) {
      const student = students.find(s => s.id === deleteButton.dataset.delete);
      if (!student || !confirm("Remove " + (student.fullName || student.id) + " from the shared student register?")) return;
      PortalData.set("students", students.filter(s => s.id !== student.id));
      // Remove dependent grade, fee and payment records so other modules stay consistent.
      ["grades", "fees", "payments"].forEach(key => {
        PortalData.set(key, PortalData.get(key).filter(record => record.studentId !== student.id));
      });
      render();
    }
  });
  render();
});
