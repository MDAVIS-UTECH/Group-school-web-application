/* CIT2011 Group Project — Student 4: Instructor Workflow Specialist | Michaelan Davis | Group Project
   Assignment references:
   - Section 3(B), page 1–2: Curriculum Filter Routing.
   - Section 3(B), page 2: Grade Form Injections.
   - Section 3(B), page 2: Report Card Generator Engine.
   - Section 6, page 3: Student 4 role matrix.
   Student 4: Michaelan Davis | ID: [2005026] | Lab: [Thursday@6pm]
*/
"use strict";

document.addEventListener("DOMContentLoaded", function () {
  const subjectFilter = document.getElementById("subjectFilter");
  const classFilter = document.getElementById("classFilter");
  const studentList = document.getElementById("studentList");
  const gradeEntryRows = document.getElementById("gradeEntryRows");
  const gradeForm = document.getElementById("gradeForm");
  const saveGradesButton = document.getElementById("saveGrades");
  const reportStudent = document.getElementById("reportStudent");
  const reportOutput = document.getElementById("reportOutput");
  const toast = document.getElementById("toast");
  let selectedStudents = [];

  // Helper: show brief feedback without interrupting the instructor's workflow.
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function getSubjectName(subjectId) {
    const subject = PortalData.get("subjects").find(item => item.id === subjectId);
    return subject ? subject.name : "Unknown subject";
  }

  function getClassName(classId) {
    const group = PortalData.get("classes").find(item => item.id === classId);
    return group ? group.name : classId;
  }

  // Section 6 / Section 3(B): populate the first step of the cascading subject filter.
  function populateSubjects() {
    const subjects = PortalData.get("subjects");
    subjectFilter.innerHTML = '<option value="">Choose a subject</option>';
    subjects.forEach(subject => {
      const option = document.createElement("option");
      option.value = subject.id;
      option.textContent = `${subject.name} (${subject.code})`;
      subjectFilter.appendChild(option);
    });
  }

  // Section 3(B)(1): only classes assigned to the chosen subject appear in step two.
  function populateClasses() {
    const subjectId = subjectFilter.value;
    const subject = PortalData.get("subjects").find(item => item.id === subjectId);
    classFilter.innerHTML = '<option value="">Choose a class</option>';
    classFilter.disabled = !subject;
    selectedStudents = [];
    studentList.innerHTML = '<tr><td colspan="4" class="empty-state">Choose a class to load students.</td></tr>';
    gradeEntryRows.innerHTML = '<tr><td colspan="4" class="empty-state">Choose a class to load grade inputs.</td></tr>';
    saveGradesButton.disabled = true;

    if (!subject) return;
    const classes = PortalData.get("classes").filter(group => subject.classIds.includes(group.id));
    classes.forEach(group => {
      const option = document.createElement("option");
      option.value = group.id;
      option.textContent = group.name;
      classFilter.appendChild(option);
    });
    document.getElementById("routingNotice").textContent =
      `${subject.name} selected. Choose one of the ${classes.length} assigned class groups.`;
  }

  // Section 3(B)(1): filter students using the selected class and subject assignment.
  function loadStudentList() {
    const subjectId = subjectFilter.value;
    const classId = classFilter.value;
    selectedStudents = PortalData.get("students").filter(student =>
      student.classId === classId && student.status === "Active"
    );
    const subject = PortalData.get("subjects").find(item => item.id === subjectId);

    if (!subject || !classId) {
      studentList.innerHTML = '<tr><td colspan="4" class="empty-state">No class selected.</td></tr>';
      gradeEntryRows.innerHTML = '<tr><td colspan="4" class="empty-state">No class selected.</td></tr>';
      saveGradesButton.disabled = true;
      return;
    }

    if (selectedStudents.length === 0) {
      studentList.innerHTML = '<tr><td colspan="4" class="empty-state">No active students are registered in this class.</td></tr>';
    } else {
      studentList.innerHTML = selectedStudents.map(student => `
        <tr><td>${PortalData.escapeHTML(student.id)}</td>
        <td>${PortalData.escapeHTML(student.firstName)} ${PortalData.escapeHTML(student.lastName)}</td>
        <td>${PortalData.escapeHTML(getClassName(student.classId))}</td>
        <td>${PortalData.escapeHTML(subject.name)}</td></tr>`).join("");
    }
    document.getElementById("routingNotice").textContent =
      `${selectedStudents.length} active student(s) loaded for ${subject.name} · ${getClassName(classId)}.`;
    buildGradeInputs();
  }

  // Section 3(B)(2): prepare a score input for every student in the routed class.
  function buildGradeInputs() {
    const subjectId = subjectFilter.value;
    const classId = classFilter.value;
    if (!selectedStudents.length) {
      gradeEntryRows.innerHTML = '<tr><td colspan="4" class="empty-state">No students available.</td></tr>';
      saveGradesButton.disabled = true;
      return;
    }
    const grades = PortalData.get("grades");
    gradeEntryRows.innerHTML = selectedStudents.map(student => {
      const previous = grades.filter(grade => grade.studentId === student.id && grade.subjectId === subjectId)
        .sort((a, b) => b.date.localeCompare(a.date))[0];
      return `<tr>
        <td>${PortalData.escapeHTML(student.firstName)} ${PortalData.escapeHTML(student.lastName)}</td>
        <td>${PortalData.escapeHTML(student.id)}</td>
        <td><input class="table-input score-input" type="number" min="0" step="0.01" data-student-id="${PortalData.escapeHTML(student.id)}" aria-label="Score for ${PortalData.escapeHTML(student.firstName)} ${PortalData.escapeHTML(student.lastName)}" required></td>
        <td>${previous ? `${previous.score}/${previous.maxScore}` : "No saved score"}</td>
      </tr>`;
    }).join("");
    saveGradesButton.disabled = false;
  }

  // Section 3(B)(2): validate the batch and save each grade as an object in the grades array.
  gradeForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const subjectId = subjectFilter.value;
    const classId = classFilter.value;
    const assessment = document.getElementById("assessmentName").value.trim();
    const maxScore = Number(document.getElementById("maxScore").value);
    const date = document.getElementById("assessmentDate").value;
    const inputs = Array.from(document.querySelectorAll(".score-input"));

    if (!subjectId || !classId || selectedStudents.length === 0) {
      showToast("Select a subject and class before saving grades.");
      return;
    }
    if (!assessment || !date || !Number.isFinite(maxScore) || maxScore <= 0) {
      showToast("Complete the assessment details with a valid maximum score.");
      return;
    }
    if (inputs.length !== selectedStudents.length || inputs.some(input =>
      input.value === "" || !Number.isFinite(Number(input.value)) ||
      Number(input.value) < 0 || Number(input.value) > maxScore
    )) {
      showToast(`Enter a score from 0 to ${maxScore} for every student.`);
      return;
    }

    const grades = PortalData.get("grades");
    inputs.forEach(input => {
      const studentId = input.dataset.studentId;
      const record = {
        id: `GR-${Date.now()}-${studentId}`,
        studentId, subjectId, classId, assessment,
        score: Number(input.value), maxScore, date
      };
      grades.push(record);
    });
    if (PortalData.set("grades", grades)) {
      showToast(`${inputs.length} grade record(s) saved successfully.`);
      updateSummary();
      buildGradeInputs();
    } else {
      showToast("The browser could not save the grades. Check storage availability.");
    }
  });

  document.getElementById("clearGradeInputs").addEventListener("click", function () {
    document.querySelectorAll(".score-input").forEach(input => input.value = "");
  });

  // Section 3(B)(3): report-card student list is built from the shared student array.
  function populateReportStudents() {
    const students = PortalData.get("students");
    reportStudent.innerHTML = '<option value="">Choose a student</option>';
    students.forEach(student => {
      const option = document.createElement("option");
      option.value = student.id;
      option.textContent = `${student.firstName} ${student.lastName} (${student.id})`;
      reportStudent.appendChild(option);
    });
  }

  // Section 3(B)(3): compute weighted percentage by subject and overall average.
  function generateReport() {
    const studentId = reportStudent.value;
    const student = PortalData.get("students").find(item => item.id === studentId);
    if (!student) {
      reportOutput.innerHTML = '<div class="empty-state">Select a student to generate a report.</div>';
      return;
    }
    const records = PortalData.get("grades").filter(grade => grade.studentId === studentId);
    if (!records.length) {
      reportOutput.innerHTML = '<div class="notice warning">No assessment grades have been recorded for this student yet.</div>';
      return;
    }

    const subjectIds = [...new Set(records.map(grade => grade.subjectId))];
    const subjectRows = subjectIds.map(subjectId => {
      const subjectGrades = records.filter(grade => grade.subjectId === subjectId);
      const earned = subjectGrades.reduce((sum, grade) => sum + Number(grade.score), 0);
      const possible = subjectGrades.reduce((sum, grade) => sum + Number(grade.maxScore), 0);
      const percentage = possible ? (earned / possible) * 100 : 0;
      return { subject: getSubjectName(subjectId), count: subjectGrades.length, earned, possible, percentage };
    });
    const totalEarned = subjectRows.reduce((sum, item) => sum + item.earned, 0);
    const totalPossible = subjectRows.reduce((sum, item) => sum + item.possible, 0);
    const overall = totalPossible ? (totalEarned / totalPossible) * 100 : 0;
    const band = overall >= 80 ? "Excellent" : overall >= 70 ? "Very good" :
      overall >= 60 ? "Good" : overall >= 50 ? "Satisfactory" : "Needs improvement";

    reportOutput.innerHTML = `
      <article class="report-card">
        <div class="report-head"><div><span class="eyebrow">Academic performance report</span><h2>Student report card</h2><p class="muted small-text">School Portal · Demonstration record</p></div><strong>${PortalData.escapeHTML(student.id)}</strong></div>
        <p><strong>${PortalData.escapeHTML(student.firstName)} ${PortalData.escapeHTML(student.lastName)}</strong></p>
        <p class="muted small-text">${PortalData.escapeHTML(getClassName(student.classId))} · ${records.length} assessment record(s)</p>
        <div class="report-metrics">
          <div class="report-metric"><small>Overall average</small><strong>${overall.toFixed(1)}%</strong></div>
          <div class="report-metric"><small>Performance band</small><strong>${band}</strong></div>
          <div class="report-metric"><small>Assessments</small><strong>${records.length}</strong></div>
        </div>
        <div class="table-wrap"><table><thead><tr><th>Subject</th><th>Assessments</th><th>Points</th><th>Average</th></tr></thead><tbody>
          ${subjectRows.map(row => `<tr><td>${PortalData.escapeHTML(row.subject)}</td><td>${row.count}</td><td>${row.earned}/${row.possible}</td><td><strong>${row.percentage.toFixed(1)}%</strong></td></tr>`).join("")}
        </tbody></table></div>
        <p class="footer-note">Calculation: total points earned ÷ total possible points × 100. This is a demonstration summary, not an official transcript.</p>
      </article>`;
  }

  document.getElementById("generateReport").addEventListener("click", generateReport);
  document.getElementById("printReport").addEventListener("click", function () {
    if (!reportStudent.value) {
      showToast("Generate a student report before printing.");
      return;
    }
    window.print();
  });

  function updateSummary() {
    document.getElementById("subjectCount").textContent = PortalData.get("subjects").length;
    document.getElementById("studentCount").textContent = PortalData.get("students").filter(item => item.status === "Active").length;
    document.getElementById("gradeCount").textContent = PortalData.get("grades").length;
    document.getElementById("classCount").textContent = PortalData.get("classes").length;
  }

  // Section 4: DOM events, localStorage-backed state and reusable functions.
  subjectFilter.addEventListener("change", populateClasses);
  classFilter.addEventListener("change", loadStudentList);
  document.getElementById("resetDemo").addEventListener("click", function () {
    if (window.confirm("Restore the original fictional sample records? This replaces this portal's saved demo data.")) {
      PortalData.reset();
      populateSubjects();
      populateClasses();
      populateReportStudents();
      updateSummary();
      reportOutput.innerHTML = '<div class="empty-state">Demo data restored. Select a student to generate a report.</div>';
      showToast("Demo data restored.");
    }
  });

  populateSubjects();
  populateReportStudents();
  updateSummary();
});
