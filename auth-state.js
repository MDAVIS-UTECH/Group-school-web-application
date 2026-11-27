/*
  Morant Bay High School — Shared Authentication and Route Guard
  Student 2: Dominic Cox. Vanilla JavaScript demonstration only.
*/
"use strict";

const AuthState = (() => {
  const USER_KEY = "sc_portal_users";
  const SESSION_KEY = "sc_portal_session_token";
  const ROLE_ROUTES = {
    admin: "admin/admin.html",
    teacher: "portal/instructor.html",
    finance: "portal/finance.html"
  };
  const DEMO_USERS = [
    { id:"USR-001", username:"admin01", password:"Admin@2026", role:"admin", fullName:"System Administrator", department:"Administration" },
    { id:"USR-002", username:"teacher01", password:"Teach@2026", role:"teacher", fullName:"Mrs. Davis", department:"Technology", assignedSubjectId:"SUB-ICT" },
    { id:"USR-003", username:"finance01", password:"Finance@2026", role:"finance", fullName:"Finance Account", department:"Accounts" }
  ];
  function initialise(forceReset) {
    try {
      if (forceReset || localStorage.getItem(USER_KEY) === null) {
        localStorage.setItem(USER_KEY, JSON.stringify(DEMO_USERS));
      }
      return true;
    } catch (error) {
      console.error("Could not initialize portal accounts:", error);
      return false;
    }
  }
  function getUsers() {
    try {
      const users = JSON.parse(localStorage.getItem(USER_KEY) || "null");
      return Array.isArray(users) ? users : DEMO_USERS.slice();
    } catch (error) { return DEMO_USERS.slice(); }
  }
  function getSession() {
    try {
      const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      if (!session || !session.role || Date.now() > session.expiresAt) {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      return session;
    } catch (error) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
  }
  function signIn(username, password, role) {
    const user = getUsers().find(item =>
      item.username === username && item.password === password && item.role === role
    );
    if (!user) return null;
    const now = Date.now();
    const session = {
      userId:user.id, username:user.username, fullName:user.fullName,
      role:user.role, department:user.department,
      assignedSubjectId:user.assignedSubjectId || null,
      expiresAt:now + 60 * 60 * 1000
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }
  function signOut(redirect) {
    sessionStorage.removeItem(SESSION_KEY);
    if (redirect !== false) window.location.href = "/login.html";
  }
  function requireRole(role) {
    const session = getSession();
    if (!session) {
      window.location.href = "../login.html";
      return null;
    }
    if (session.role !== role) {
      window.location.href = "../" + (ROLE_ROUTES[session.role] || "login.html");
      return null;
    }
    return session;
  }
  return { ROLE_ROUTES, initialise, getUsers, getSession, signIn, signOut, requireRole, SESSION_KEY };
})();

document.addEventListener("DOMContentLoaded", function () {
  AuthState.initialise(false);

  const loginForm = document.getElementById("portalLoginForm");
  if (loginForm) {
    const roleSelect = document.getElementById("userRole");
    const username = document.getElementById("loginUsername");
    const password = document.getElementById("loginPassword");
    const alertBox = document.getElementById("authAlert");
    // A protected-module link may pass ?role=admin, ?role=teacher, or ?role=finance.
    // Preselect that workspace on the login page; credentials are still required.
    const requestedRole = new URLSearchParams(window.location.search).get("role");
    if (requestedRole && Array.from(roleSelect.options).some(option => option.value === requestedRole)) {
      roleSelect.value = requestedRole;
    }
    function show(type, message) {
      alertBox.className = "auth-alert " + type;
      alertBox.textContent = message;
    }
    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!roleSelect.value || username.value.trim().length < 3 || password.value.length < 6) {
        show("error", "Select a role and enter a valid username and password.");
        return;
      }
      const session = AuthState.signIn(username.value.trim(), password.value, roleSelect.value);
      if (!session) {
        show("error", "The username, password, or role does not match our demonstration accounts.");
        return;
      }
      show("success", "Welcome, " + session.fullName + ". Opening your workspace...");
      window.location.href = AuthState.ROLE_ROUTES[session.role];
    });
    const reset = document.getElementById("resetPortalStateBtn");
    if (reset) reset.addEventListener("click", function () {
      AuthState.initialise(true);
      if (typeof PortalData !== "undefined") PortalData.reset();
      AuthState.signOut(false);
      show("success", "Demo accounts and shared sample records have been reset.");
    });
  }

  document.querySelectorAll("[data-logout]").forEach(link => {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      AuthState.signOut(false);
      window.location.href = link.getAttribute("href") || "../login.html";
    });
  });

  const requiredRole = document.body.getAttribute("data-required-role");
  if (requiredRole) {
    const session = AuthState.requireRole(requiredRole);
    const nameTarget = document.getElementById("adminName");
    if (session && nameTarget) nameTarget.textContent = session.fullName;
  }
});
