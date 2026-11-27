/*
  Morant Bay High School — Shared Portal Data
  Group roles: Student 1 Rennals Forrest; Student 2 Dominic Cox;
  Student 3 Carissa Williams; Student 4 and 5 Michaelan Davis
  Vanilla JavaScript only. Shared localStorage collections are used by all portal modules.
*/
"use strict";

const PortalData = (() => {
  const STORAGE_KEYS = {
    students: "sc_portal_students",
    subjects: "sc_portal_subjects",
    classes: "sc_portal_classes",
    grades: "sc_portal_grades",
    fees: "sc_portal_fees",
    payments: "sc_portal_payments"
  };

  const DEMO_DATA = {
    students: [
      { id:"MBHS-2026-001", studentId:"MBHS-2026-001", firstName:"Aaliyah", lastName:"Brown", fullName:"Aaliyah Brown", classId:"C10A", gradeLevel:"Grade 10", semester:"Semester 1", enrollmentStatus:"Active", status:"Active" },
      { id:"MBHS-2026-002", studentId:"MBHS-2026-002", firstName:"Jaden", lastName:"Campbell", fullName:"Jaden Campbell", classId:"C10A", gradeLevel:"Grade 10", semester:"Semester 1", enrollmentStatus:"Active", status:"Active" },
      { id:"MBHS-2026-003", studentId:"MBHS-2026-003", firstName:"Mia", lastName:"Williams", fullName:"Mia Williams", classId:"C10B", gradeLevel:"Grade 10", semester:"Semester 1", enrollmentStatus:"Active", status:"Active" },
      { id:"MBHS-2026-004", studentId:"MBHS-2026-004", firstName:"Noah", lastName:"Clarke", fullName:"Noah Clarke", classId:"C11A", gradeLevel:"Grade 11", semester:"Semester 1", enrollmentStatus:"Active", status:"Active" },
      { id:"MBHS-2026-005", studentId:"MBHS-2026-005", firstName:"Zara", lastName:"Thompson", fullName:"Zara Thompson", classId:"C11A", gradeLevel:"Grade 11", semester:"Semester 1", enrollmentStatus:"Active", status:"Active" },
      { id:"MBHS-2026-006", studentId:"MBHS-2026-006", firstName:"Ethan", lastName:"Reid", fullName:"Ethan Reid", classId:"C11B", gradeLevel:"Grade 11", semester:"Semester 1", enrollmentStatus:"Active", status:"Active" }
    ],
    subjects: [
      { id:"SUB-ENG", name:"English Language", code:"ENG101", classIds:["C10A","C10B","C11A","C11B"] },
      { id:"SUB-MAT", name:"Mathematics", code:"MAT101", classIds:["C10A","C10B","C11A","C11B"] },
      { id:"SUB-ICT", name:"Information Technology", code:"ICT101", classIds:["C10A","C10B","C11A","C11B"] },
      { id:"SUB-SCI", name:"Integrated Science", code:"SCI101", classIds:["C10A","C10B"] }
    ],
    classes: [
      { id:"C10A", name:"Grade 10A", level:"Grade 10" },
      { id:"C10B", name:"Grade 10B", level:"Grade 10" },
      { id:"C11A", name:"Grade 11A", level:"Grade 11" },
      { id:"C11B", name:"Grade 11B", level:"Grade 11" }
    ],
    grades: [
      { id:"GR001", studentId:"MBHS-2026-001", subjectId:"SUB-ENG", classId:"C10A", assessment:"Term 1 Test", score:82, maxScore:100, date:"2026-10-20" },
      { id:"GR002", studentId:"MBHS-2026-001", subjectId:"SUB-MAT", classId:"C10A", assessment:"Term 1 Test", score:76, maxScore:100, date:"2026-10-21" },
      { id:"GR003", studentId:"MBHS-2026-002", subjectId:"SUB-ENG", classId:"C10A", assessment:"Term 1 Test", score:68, maxScore:100, date:"2026-10-20" },
      { id:"GR004", studentId:"MBHS-2026-002", subjectId:"SUB-MAT", classId:"C10A", assessment:"Term 1 Test", score:91, maxScore:100, date:"2026-10-21" },
      { id:"GR005", studentId:"MBHS-2026-003", subjectId:"SUB-ENG", classId:"C10B", assessment:"Term 1 Test", score:88, maxScore:100, date:"2026-10-20" },
      { id:"GR006", studentId:"MBHS-2026-004", subjectId:"SUB-ICT", classId:"C11A", assessment:"Practical 1", score:94, maxScore:100, date:"2026-10-22" }
    ],
    fees: [
      { id:"FEE001", studentId:"MBHS-2026-001", tuition:45000, otherFees:3500, discount:0, dueDate:"2026-12-15" },
      { id:"FEE002", studentId:"MBHS-2026-002", tuition:45000, otherFees:2500, discount:2000, dueDate:"2026-12-15" },
      { id:"FEE003", studentId:"MBHS-2026-003", tuition:45000, otherFees:3500, discount:0, dueDate:"2026-12-15" },
      { id:"FEE004", studentId:"MBHS-2026-004", tuition:48000, otherFees:4000, discount:0, dueDate:"2026-12-15" },
      { id:"FEE005", studentId:"MBHS-2026-005", tuition:48000, otherFees:2500, discount:2500, dueDate:"2026-12-15" },
      { id:"FEE006", studentId:"MBHS-2026-006", tuition:48000, otherFees:4000, discount:0, dueDate:"2026-12-15" }
    ],
    payments: [
      { id:"PAY001", studentId:"MBHS-2026-001", amount:48500, method:"Bank transfer", reference:"DEMO-1001", date:"2026-09-10", note:"Term payment" },
      { id:"PAY002", studentId:"MBHS-2026-002", amount:20000, method:"School office", reference:"DEMO-1002", date:"2026-09-12", note:"Part payment" },
      { id:"PAY003", studentId:"MBHS-2026-003", amount:15000, method:"Bank transfer", reference:"DEMO-1003", date:"2026-09-15", note:"Part payment" },
      { id:"PAY004", studentId:"MBHS-2026-004", amount:52000, method:"School office", reference:"DEMO-1004", date:"2026-09-18", note:"Term payment" }
    ]
  };

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function readArray(key, fallback) {
    try {
      const saved = localStorage.getItem(key);
      if (saved === null) return clone(fallback);
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : clone(fallback);
    } catch (error) {
      console.warn("Portal storage read failed:", key, error);
      return clone(fallback);
    }
  }
  function saveArray(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (error) { console.error("Portal storage save failed:", key, error); return false; }
  }
  function initialise() {
    Object.keys(STORAGE_KEYS).forEach(name => {
      if (localStorage.getItem(STORAGE_KEYS[name]) === null) saveArray(STORAGE_KEYS[name], DEMO_DATA[name]);
    });
  }
  function get(name) {
    return STORAGE_KEYS[name] ? readArray(STORAGE_KEYS[name], DEMO_DATA[name]) : [];
  }
  function set(name, records) {
    return Boolean(STORAGE_KEYS[name] && Array.isArray(records) && saveArray(STORAGE_KEYS[name], records));
  }
  function reset() {
    Object.keys(STORAGE_KEYS).forEach(name => saveArray(STORAGE_KEYS[name], DEMO_DATA[name]));
  }
  function studentName(studentId) {
    const student = get("students").find(item => item.id === studentId || item.studentId === studentId);
    return student ? (student.fullName || `${student.firstName} ${student.lastName}`) : "Unknown student";
  }
  function money(value) {
    return new Intl.NumberFormat("en-JM", { style:"currency", currency:"JMD", maximumFractionDigits:0 }).format(Number(value) || 0);
  }
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
  }
  initialise();
  return { get, set, reset, studentName, money, escapeHTML, STORAGE_KEYS };
})();
