
"use strict";

/* ============================================================
   CIVICCONNECT — COMPLETE FRONTEND
   Citizen/Admin | Complaints | Maps | GPS | Tracking
   Timeline | Duplicate Detection | Feedback | Notifications
   Chatbot | Voice Input | Drafts | Analytics | CSV | Languages
   ============================================================ */

const API = "/api";

/* -------------------- GLOBAL STATE -------------------- */

let currentUser = null;
let currentRole = "citizen";
let selectedLoginRole = "citizen";
let issues = [];
let notifications = [];

let mainMap = null;
let fullMap = null;
let locationMap = null;
let locationMarker = null;
let issueChart = null;
let categoryChart = null;
let monthlyChart = null;
let departmentChart = null;

let selectedLatitude = null;
let selectedLongitude = null;
let selectedLocation = "";
let voiceRecognition = null;
let notificationTimer = null;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/* -------------------- HELPERS -------------------- */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function isAdmin() {
    return String(currentRole).toLowerCase() === "admin";
}

function getArray(data, key = "issues") {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.[key])) return data[key];
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.results)) return data.results;
    return [];
}

function showMessage(message, type = "info") {
    const toast = $("#toast");
    const toastMessage = $("#toastMessage");

    if (toast && toastMessage) {
        toastMessage.textContent = message;
        toast.classList.add("show", "active");
        toast.dataset.type = type;

        clearTimeout(showMessage.timer);
        showMessage.timer = setTimeout(() => {
            toast.classList.remove("show", "active");
        }, 3500);

        return;
    }

    let container = $("#toastContainer");

    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.style.cssText =
            "position:fixed;right:20px;top:20px;z-index:99999;";
        document.body.appendChild(container);
    }

    const item = document.createElement("div");
    item.textContent = message;
    item.style.cssText =
        "background:#14213d;color:white;padding:12px 18px;" +
        "margin-bottom:8px;border-radius:8px;max-width:340px;";

    container.appendChild(item);
    setTimeout(() => item.remove(), 3500);
}

function setText(selector, value) {
    const element = $(selector);
    if (element) element.textContent = value ?? "";
}

function setValue(selector, value) {
    const element = $(selector);
    if (element) element.value = value ?? "";
}

function setVisible(element, visible) {
    if (!element) return;

    element.hidden = !visible;
    element.classList.toggle("hidden", !visible);
    element.style.display = visible ? "" : "none";
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? escapeHTML(value)
        : date.toLocaleString();
}

function formatDateOnly(value) {
    if (!value) return "Not set";

    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? "Not set"
        : date.toLocaleDateString();
}

function statusBadge(status) {
    const value = status || "Open";
    const css = String(value).toLowerCase().replace(/\s+/g, "-");

    return `<span class="status-badge status-${css}">
        ${escapeHTML(value)}
    </span>`;
}

function priorityBadge(priority) {
    const value = priority || "Medium";

    return `<span class="priority-badge priority-${String(value).toLowerCase()}">
        ${escapeHTML(value)}
    </span>`;
}

function jsonBody(data) {
    return JSON.stringify(data);
}

/* -------------------- API -------------------- */

async function apiRequest(path, options = {}) {
    const headers = new Headers(options.headers || {});

    if (
        options.body &&
        !(options.body instanceof FormData) &&
        !headers.has("Content-Type")
    ) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${API}${path}`, {
        ...options,
        headers,
        credentials: "same-origin"
    });

    if (options.rawResponse) return response;

    const type = response.headers.get("content-type") || "";
    const data = type.includes("application/json")
        ? await response.json()
        : { message: await response.text() };

    if (!response.ok) {
        const error = new Error(
            data.message || `Request failed (${response.status})`
        );

        error.status = response.status;
        error.data = data;
        throw error;
    }

    return data;
}

/* -------------------- LOGIN -------------------- */

function updateLoginRole(role) {
    selectedLoginRole = role === "admin" ? "admin" : "citizen";

    $$(".role-button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.role === selectedLoginRole
        );
    });

    const passwordGroup = $("#passwordGroup");
    const passwordInput = $("#loginPassword");

    if (passwordGroup) {
        passwordGroup.classList.toggle(
            "hidden",
            selectedLoginRole !== "admin"
        );
        passwordGroup.style.display =
            selectedLoginRole === "admin" ? "" : "none";
    }

    if (passwordInput) {
        passwordInput.required = selectedLoginRole === "admin";
        passwordInput.value = "";
    }

    setText(
        "#loginMessage",
        selectedLoginRole === "admin"
            ? "Enter administrator credentials."
            : "Enter your username to continue."
    );
}

async function login(username, password = "", role = "citizen") {
    if (!username.trim()) {
        showMessage("Please enter your username.", "error");
        return false;
    }

    if (role === "admin" && !password) {
        showMessage("Please enter the administrator password.", "error");
        return false;
    }

    try {
        const result = await apiRequest("/login", {
            method: "POST",
            body: jsonBody({
                username: username.trim(),
                password,
                role
            })
        });

        currentUser = result.username || username.trim();
        currentRole = String(result.role || role).toLowerCase();

        enterApplication();
        await loadApplication();

        showMessage(result.message || "Login successful.", "success");
        return true;
    } catch (error) {
        setText("#loginMessage", error.message);
        showMessage(error.message, "error");
        return false;
    }
}

function enterApplication() {
    setVisible($("#loginPage"), false);
    setVisible($("#appPage"), true);

    $$(".admin-only").forEach(element => {
        setVisible(element, isAdmin());
    });

    $$(".citizen-only").forEach(element => {
        setVisible(element, !isAdmin());
    });

    setText("#sidebarUsername", currentUser);
    setText("#topbarUsername", currentUser);
    setText("#welcomeUsername", currentUser);
    setText("#settingsUsername", currentUser);

    const roleName = isAdmin() ? "Administrator" : "Citizen";

    setText("#sidebarRole", roleName);
    setText("#settingsRole", roleName);
    setText("#currentRole", roleName);

    navigateTo("overview");
}

async function checkSession() {
    try {
        const result = await apiRequest("/me");

        if (!result.logged_in) {
            currentUser = null;
            currentRole = "citizen";

            setVisible($("#appPage"), false);
            setVisible($("#loginPage"), true);
            return false;
        }

        currentUser = result.username;
        currentRole = String(result.role || "citizen").toLowerCase();

        enterApplication();
        await loadApplication();

        return true;
    } catch (error) {
        console.error("Session error:", error);

        currentUser = null;
        currentRole = "citizen";

        setVisible($("#appPage"), false);
        setVisible($("#loginPage"), true);

        return false;
    }
}

async function logout() {
    try {
        await apiRequest("/logout", { method: "POST" });
    } catch (error) {
        console.error(error);
    }

    currentUser = null;
    currentRole = "citizen";
    issues = [];
    notifications = [];

    if (notificationTimer) {
        clearInterval(notificationTimer);
        notificationTimer = null;
    }

    setVisible($("#appPage"), false);
    setVisible($("#loginPage"), true);

    showMessage("Logged out successfully.", "success");
}

/* -------------------- NAVIGATION -------------------- */

function navigateTo(page) {
    if (page === "analytics" && !isAdmin()) {
        showMessage("Administrator access required.", "error");
        return;
    }

    const target = document.getElementById(page);
    if (!target) return;

    $$(".main-content > .page").forEach(section => {
        section.hidden = true;
        section.style.display = "none";
        section.classList.remove("active");
    });

    target.hidden = false;
    target.style.display = "block";
    target.classList.add("active");

    $$("[data-page]").forEach(link => {
        link.classList.toggle("active", link.dataset.page === page);
    });

    const titles = {
        overview: ["Dashboard", "Community issue overview"],
        complaints: ["Complaints", "View and manage community issues"],
        mapPage: ["Community Map", "Explore reported issues"],
        analytics: ["Analytics", "Complaint statistics and reports"],
        departments: ["Departments", "Community service departments"],
        about: ["About", "About CivicConnect"],
        contact: ["Contact", "Contact administration"],
        settings: ["Settings", "Account preferences"]
    };

    if (titles[page]) {
        setText("#pageTitle", titles[page][0]);
        setText("#pageSubtitle", titles[page][1]);
    }

    if (page === "overview") loadDashboard();
    if (page === "complaints") loadIssues();

    if (page === "mapPage") {
        setTimeout(() => {
            initializeMaps();
            fullMap?.invalidateSize();
            refreshMapMarkers();
        }, 200);
    }

    if (page === "analytics" && isAdmin()) loadAnalytics();

    $("#sidebar")?.classList.remove("open");
    $("#sidebarOverlay")?.classList.remove("active");
}

/* -------------------- APPLICATION LOADING -------------------- */

async function loadApplication() {
    await loadIssues();
    await loadPublicSummary();
    await loadNotifications();

    if (isAdmin()) {
        await loadAnalytics();
    } else {
        await loadCitizenDashboard();
    }

    initializeMaps();
    bindNotificationPolling();
}

/* -------------------- DASHBOARD COUNTS -------------------- */

function updateComplaintCounts() {
    const total = issues.length;

    const open = issues.filter(issue =>
        String(issue.status || "").toLowerCase() === "open"
    ).length;

    const progress = issues.filter(issue =>
        String(issue.status || "").toLowerCase() === "in progress"
    ).length;

    const resolved = issues.filter(issue =>
        String(issue.status || "").toLowerCase() === "resolved"
    ).length;

    setText("#totalIssues", total);
    setText("#openIssues", open);
    setText("#progressIssues", progress);
    setText("#resolvedIssues", resolved);

    setText("#adminTotal", total);
    setText("#adminOpen", open);
    setText("#adminProgress", progress);
    setText("#adminResolved", resolved);

    setText("#totalComplaints", total);
    setText("#openComplaints", open);
    setText("#resolvedComplaints", resolved);
}

/* -------------------- COMPLAINT LOADING -------------------- */

async function loadIssues() {
    try {
        const result = await apiRequest("/issues");

        issues = getArray(result);

        console.log(
            `CivicConnect: loaded ${issues.length} complaints for ${currentRole}`
        );

        updateComplaintCounts();
        renderIssues();
        renderRecentIssues();
        refreshMapMarkers();
        renderDepartmentSummary();

        return issues;
    } catch (error) {
        console.error("Unable to load complaints:", error);
        showMessage("Could not load complaints: " + error.message, "error");
        return [];
    }
}

/* -------------------- COMPLAINT FILTERING -------------------- */

function getFilteredIssues() {
    const search = ($("#complaintSearch")?.value || "").toLowerCase().trim();
    const status = $("#statusFilter")?.value || "";
    const category = $("#categoryFilter")?.value || "";

    return issues.filter(issue => {
        const searchable = [
            issue.complaint_id,
            issue.title,
            issue.reporter_name,
            issue.category,
            issue.location,
            issue.description,
            issue.department
        ].join(" ").toLowerCase();

        return (
            (!search || searchable.includes(search)) &&
            (!status || issue.status === status) &&
            (!category || issue.category === category)
        );
    });
}

/* -------------------- COMPLAINT TABLE -------------------- */

function renderIssues() {
    const body = $("#complaintsTableBody");
    if (!body) return;

    const filtered = getFilteredIssues();

    if (!filtered.length) {
        body.innerHTML = `
            <tr><td colspan="9">No complaints found.</td></tr>`;
        return;
    }

    body.innerHTML = filtered.map(issue => `
        <tr>
            <td>${escapeHTML(issue.complaint_id || issue.id)}</td>
            <td>
                <strong>${escapeHTML(issue.title)}</strong>
                <small>${escapeHTML(issue.description || "")}</small>
            </td>
            <td>${escapeHTML(issue.reporter_name || "—")}</td>
            <td>${escapeHTML(issue.category || "—")}</td>
            <td>${priorityBadge(issue.priority)}</td>
            <td>${statusBadge(issue.status)}</td>
            <td>${escapeHTML(issue.location || "—")}</td>
            <td>${formatDate(issue.created_at)}</td>
            <td>
                <button class="btn-small"
                    data-action="view" data-id="${issue.id}">View</button>

                ${isAdmin() ? `
                    <button class="btn-small"
                        data-action="status" data-id="${issue.id}">Update</button>
                    <button class="btn-small btn-danger"
                        data-action="delete" data-id="${issue.id}">Delete</button>
                ` : `
                    <button class="btn-small"
                        data-action="timeline" data-id="${issue.id}">Timeline</button>
                `}
            </td>
        </tr>
    `).join("");
}

function renderRecentIssues() {
    const body = $("#recentIssuesTableBody");
    if (!body) return;

    const recent = [...issues]
        .sort((a, b) =>
            new Date(b.created_at || 0) - new Date(a.created_at || 0)
        )
        .slice(0, 5);

    if (!recent.length) {
        body.innerHTML =
            `<tr><td colspan="7">No complaints submitted yet.</td></tr>`;
        return;
    }

    body.innerHTML = recent.map(issue => `
        <tr>
            <td>${escapeHTML(issue.complaint_id || issue.id)}</td>
            <td>${escapeHTML(issue.title)}</td>
            <td>${escapeHTML(issue.category)}</td>
            <td>${priorityBadge(issue.priority)}</td>
            <td>${statusBadge(issue.status)}</td>
            <td>${formatDate(issue.created_at)}</td>
            <td>
                <button class="btn-small"
                    data-action="view" data-id="${issue.id}">View</button>
            </td>
        </tr>
    `).join("");
}

/* -------------------- VIEW COMPLAINT -------------------- */

async function viewIssue(id) {
    const issue = issues.find(item => String(item.id) === String(id));

    if (!issue) {
        showMessage("Complaint not found.", "error");
        return;
    }

    const modal = $("#timelineModal");
    const content = $("#timelineContent");

    if (!modal || !content) {
        showMessage(
            `${issue.complaint_id || issue.id}: ${issue.title} — ${issue.status}`
        );
        return;
    }

    setText("#timelineTitle", issue.title);

    content.innerHTML = `
        <p><strong>Tracking ID:</strong> ${escapeHTML(issue.complaint_id || issue.id)}</p>
        <p><strong>Reporter:</strong> ${escapeHTML(issue.reporter_name)}</p>
        <p><strong>Category:</strong> ${escapeHTML(issue.category)}</p>
        <p><strong>Priority:</strong> ${escapeHTML(issue.priority)}</p>
        <p><strong>Location:</strong> ${escapeHTML(issue.location)}</p>
        <p><strong>Status:</strong> ${statusBadge(issue.status)}</p>
        <p><strong>Department:</strong> ${escapeHTML(issue.department)}</p>
        <p><strong>Description:</strong> ${escapeHTML(issue.description)}</p>
        <p><strong>Submitted:</strong> ${formatDate(issue.created_at)}</p>
    `;

    modal.classList.add("active");
    setVisible(modal, true);
}

async function loadTimeline(id) {
    try {
        const result = await apiRequest(`/issues/${id}/timeline`);
        const timeline = getArray(result, "timeline");
        const content = $("#timelineContent");

        if (!content) return;

        content.innerHTML = timeline.length
            ? timeline.map(item => `
                <div class="timeline-item">
                    <strong>${escapeHTML(item.new_status || "Update")}</strong>
                    <p>${escapeHTML(item.note || "")}</p>
                    <small>${formatDate(item.changed_at)}</small>
                </div>
            `).join("")
            : "<p>No timeline updates yet.</p>";

        setVisible($("#timelineModal"), true);
    } catch (error) {
        showMessage(error.message, "error");
    }
}

/* -------------------- ADMIN STATUS AND DELETE -------------------- */

async function updateIssueStatus(id, status) {
    if (!isAdmin()) return;

    try {
        await apiRequest(`/issues/${id}`, {
            method: "PUT",
            body: jsonBody({
                status,
                note: "Status updated by administrator."
            })
        });

        showMessage("Complaint status updated.", "success");
        await loadIssues();
        await loadAnalytics();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

async function deleteIssue(id) {
    if (!isAdmin()) return;
    if (!confirm("Are you sure you want to delete this complaint?")) return;

    try {
        await apiRequest(`/issues/${id}`, { method: "DELETE" });
        showMessage("Complaint deleted.", "success");
        await loadIssues();
        await loadAnalytics();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

/* -------------------- COMPLAINT SUBMISSION -------------------- */

async function submitComplaint(event) {
    event.preventDefault();

    const form = $("#complaintForm");
    if (!form) return;

    const formData = new FormData(form);

    if (selectedLatitude !== null && selectedLongitude !== null) {
        formData.set("latitude", selectedLatitude);
        formData.set("longitude", selectedLongitude);
    }

    if (selectedLocation) {
        formData.set("location", selectedLocation);
    }

    try {
        const result = await apiRequest("/issues", {
            method: "POST",
            body: formData
        });

        showMessage(result.message || "Complaint submitted.", "success");

        form.reset();
        selectedLatitude = null;
        selectedLongitude = null;
        selectedLocation = "";

        setVisible($("#complaintModal"), false);

        await loadIssues();
        await loadCitizenDashboard();

        navigateTo("complaints");
    } catch (error) {
        if (error.status === 409 && error.data?.duplicate) {
            const existing = error.data.existing_complaint;

            const confirmed = confirm(
                `${error.data.message}\n\n` +
                `Existing complaint: ${existing?.complaint_id || existing?.id}\n` +
                "Do you still want to submit?"
            );

            if (confirmed) {
                formData.set("confirm_duplicate", "true");

                try {
                    const retry = await apiRequest("/issues", {
                        method: "POST",
                        body: formData
                    });

                    showMessage(retry.message || "Complaint submitted.", "success");
                    form.reset();
                    setVisible($("#complaintModal"), false);
                    await loadIssues();
                    navigateTo("complaints");
                } catch (retryError) {
                    showMessage(retryError.message, "error");
                }
            }

            return;
        }

        showMessage(error.message, "error");
    }
}

/* -------------------- COMPLAINT MODAL -------------------- */

function openComplaintModal() {
    setVisible($("#complaintModal"), true);
    $("#complaintModal")?.classList.add("active");

    setTimeout(() => {
        initializeLocationMap();
    }, 250);
}

function closeComplaintModal() {
    setVisible($("#complaintModal"), false);
    $("#complaintModal")?.classList.remove("active");
}

/* -------------------- DASHBOARD -------------------- */

async function loadDashboard() {
    await loadIssues();

    if (isAdmin()) {
        await loadAnalytics();
    } else {
        await loadCitizenDashboard();
    }

    await loadPublicSummary();
}

async function loadCitizenDashboard() {
    try {
        const data = await apiRequest("/citizen/dashboard");

        setText("#citizenTotal", data.total ?? issues.length);
        setText("#citizenOpen", data.open ?? 0);
        setText("#citizenProgress", data.in_progress ?? 0);
        setText("#citizenResolved", data.resolved ?? 0);

        setText("#totalIssues", data.total ?? issues.length);
        setText("#openIssues", data.open ?? 0);
        setText("#progressIssues", data.in_progress ?? 0);
        setText("#resolvedIssues", data.resolved ?? 0);
    } catch (error) {
        console.error("Citizen dashboard:", error);
        updateComplaintCounts();
    }
}

/* -------------------- PUBLIC SUMMARY -------------------- */

async function loadPublicSummary() {
    try {
        const data = await apiRequest("/public/summary");

        setText("#publicTotal", data.total ?? 0);
        setText("#publicResolved", data.resolved ?? 0);
        setText("#publicPending", data.pending ?? data.open ?? 0);
    } catch (error) {
        console.error("Public summary:", error);
    }
}

/* -------------------- ANALYTICS -------------------- */

async function loadAnalytics() {
    if (!isAdmin()) return;

    try {
        const data = await apiRequest("/admin/statistics");

        setText("#adminTotal", data.total ?? issues.length);
        setText("#adminOpen", data.open ?? 0);
        setText("#adminProgress", data.in_progress ?? 0);
        setText("#adminResolved", data.resolved ?? 0);

        renderCharts(data);
        renderAdminDepartments(data.departments || []);
    } catch (error) {
        console.error("Analytics:", error);
    }
}

function makeChart(selector, previous, type, labels, label, values) {
    const canvas = $(selector);
    if (!canvas || typeof Chart === "undefined") return previous;

    if (previous) previous.destroy();

    return new Chart(canvas, {
        type,
        data: {
            labels,
            datasets: [{
                label,
                data: values,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: type === "bar" || type === "line"
                ? { y: { beginAtZero: true } }
                : undefined
        }
    });
}

function renderCharts(data) {
    issueChart = makeChart(
        "#statusChart",
        issueChart,
        "doughnut",
        ["Open", "In Progress", "Resolved"],
        "Complaints",
        [data.open || 0, data.in_progress || 0, data.resolved || 0]
    );

    const categories = data.categories || [];

    categoryChart = makeChart(
        "#categoryChart",
        categoryChart,
        "bar",
        categories.map(item => item.category),
        "Complaints",
        categories.map(item => item.count)
    );

    const months = data.monthly_trends || [];

    monthlyChart = makeChart(
        "#monthlyChart",
        monthlyChart,
        "line",
        months.map(item => item.month),
        "Monthly complaints",
        months.map(item => item.count)
    );

    const departments = data.departments || [];

    departmentChart = makeChart(
        "#departmentChart",
        departmentChart,
        "bar",
        departments.map(item => item.department),
        "Complaints",
        departments.map(item => item.count)
    );
}

function renderAdminDepartments(departments) {
    const body = $("#departmentTableBody");
    if (!body) return;

    body.innerHTML = departments.length
        ? departments.map(item => `
            <tr>
                <td>${escapeHTML(item.department || "Other")}</td>
                <td>${Number(item.count || 0)}</td>
            </tr>
        `).join("")
        : "<tr><td colspan='2'>No department data.</td></tr>";
}

function renderDepartmentSummary() {
    const container = $("#departmentSummary");
    if (!container) return;

    const counts = {};

    issues.forEach(issue => {
        const name = issue.department || "Other";
        counts[name] = (counts[name] || 0) + 1;
    });

    container.innerHTML = Object.entries(counts).map(([name, count]) => `
        <div class="department-summary-item">
            <span>${escapeHTML(name)}</span>
            <strong>${count}</strong>
        </div>
    `).join("") || "<p>No department data available.</p>";
}

/* -------------------- MAPS -------------------- */

function createMap(elementId, view = [12.9716, 77.5946], zoom = 12) {
    const element = document.getElementById(elementId);

    if (!element || typeof L === "undefined") return null;
    if (element._leaflet_id) return null;

    const map = L.map(element).setView(view, zoom);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    return map;
}

function initializeMaps() {
    if (typeof L === "undefined") return;

    if (!mainMap) {
        mainMap = createMap("mainMap");
    }

    if (!fullMap) {
        fullMap = createMap("fullMap");
    }

    setTimeout(() => {
        mainMap?.invalidateSize();
        fullMap?.invalidateSize();
    }, 250);

    refreshMapMarkers();
}

function initializeLocationMap() {
    if (typeof L === "undefined") return;

    const element = $("#locationMap");
    if (!element) return;

    if (!locationMap) {
        locationMap = createMap("locationMap");

        if (!locationMap) return;

        locationMap.on("click", event => {
            selectLocation(
                event.latlng.lat,
                event.latlng.lng
            );
        });
    }

    setTimeout(() => locationMap.invalidateSize(), 250);
}

function selectLocation(latitude, longitude) {
    selectedLatitude = Number(latitude);
    selectedLongitude = Number(longitude);

    if (locationMarker) {
        locationMarker.setLatLng([latitude, longitude]);
    } else if (locationMap) {
        locationMarker = L.marker([latitude, longitude], {
            draggable: true
        }).addTo(locationMap);

        locationMarker.on("dragend", event => {
            const position = event.target.getLatLng();
            selectLocation(position.lat, position.lng);
        });
    }

    locationMarker?.bindPopup("Selected complaint location").openPopup();

    reverseGeocode(latitude, longitude);
}

async function reverseGeocode(latitude, longitude) {
    try {
        const result = await apiRequest(
            `/reverse-geocode?lat=${latitude}&lon=${longitude}`
        );

        selectedLocation = result.display_name ||
            `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

        setValue("#selectedLocation", selectedLocation);
        setText("#locationMessage", selectedLocation);
    } catch (error) {
        selectedLocation =
            `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
    }
}

function getCurrentLocation(targetMap = null) {
    if (!navigator.geolocation) {
        showMessage("Geolocation is not supported.", "error");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            selectedLatitude = latitude;
            selectedLongitude = longitude;

            if (targetMap === "location") {
                initializeLocationMap();
                locationMap?.setView([latitude, longitude], 16);
                selectLocation(latitude, longitude);
            } else {
                initializeMaps();

                const map = targetMap === "full"
                    ? fullMap
                    : mainMap || fullMap;

                map?.setView([latitude, longitude], 16);
                if (map) {
                    L.marker([latitude, longitude]).addTo(map);
                }
            }

            showMessage("Current location selected.", "success");
        },
        error => {
            showMessage(
                error.code === 1
                    ? "Location permission denied."
                    : "Unable to get your location.",
                "error"
            );
        },
        { enableHighAccuracy: true, timeout: 15000 }
    );
}

async function searchMapLocation(query, target = "full") {
    if (!query.trim()) {
        showMessage("Enter a location to search.", "error");
        return;
    }

    try {
        const results = await apiRequest(
            `/geocode?q=${encodeURIComponent(query.trim())}`
        );

        if (!Array.isArray(results) || !results.length) {
            showMessage("Location not found.", "error");
            return;
        }

        const result = results[0];
        const latitude = Number(result.lat);
        const longitude = Number(result.lon);

        if (target === "location") {
            initializeLocationMap();
            locationMap?.setView([latitude, longitude], 16);
            selectLocation(latitude, longitude);
        } else {
            initializeMaps();

            const map = target === "main"
                ? mainMap
                : fullMap;

            map?.setView([latitude, longitude], 16);

            if (map) {
                L.marker([latitude, longitude]).addTo(map);
            }
        }

        selectedLocation = result.display_name || query;
        setValue("#selectedLocation", selectedLocation);

        showMessage("Location found.", "success");
    } catch (error) {
        showMessage(error.message, "error");
    }
}

function refreshMapMarkers() {
    if (typeof L === "undefined") return;

    [mainMap, fullMap].forEach(map => {
        if (!map) return;

        if (map._ccMarkers) {
            map._ccMarkers.forEach(marker => map.removeLayer(marker));
        }

        map._ccMarkers = [];

        issues.forEach(issue => {
            if (issue.latitude == null || issue.longitude == null) return;

            const marker = L.marker([
                Number(issue.latitude),
                Number(issue.longitude)
            ]).addTo(map);

            marker.bindPopup(`
                <strong>${escapeHTML(issue.title)}</strong><br>
                ${escapeHTML(issue.complaint_id || issue.id)}<br>
                ${escapeHTML(issue.status)}<br>
                ${escapeHTML(issue.location)}
            `);

            map._ccMarkers.push(marker);
        });
    });
}

/* -------------------- TRACKING -------------------- */

async function trackComplaint(id) {
    if (!id.trim()) {
        showMessage("Enter a tracking ID.", "error");
        return;
    }

    try {
        const result = await apiRequest(
            `/track/${encodeURIComponent(id.trim())}`
        );

        const issue = result.issue;
        const container = $("#trackingResult");

        if (!issue || !container) return;

        container.innerHTML = `
            <div class="tracking-card">
                <h3>${escapeHTML(issue.title)}</h3>
                <p><strong>Tracking ID:</strong> ${escapeHTML(issue.complaint_id)}</p>
                <p><strong>Category:</strong> ${escapeHTML(issue.category)}</p>
                <p><strong>Location:</strong> ${escapeHTML(issue.location)}</p>
                <p><strong>Status:</strong> ${statusBadge(issue.status)}</p>
                <p><strong>Department:</strong> ${escapeHTML(issue.department)}</p>
                <p><strong>Expected resolution:</strong>
                    ${formatDateOnly(issue.expected_resolution_at)}</p>
                ${(issue.timeline || []).map(item => `
                    <div class="timeline-item">
                        <strong>${escapeHTML(item.new_status || "Update")}</strong>
                        <p>${escapeHTML(item.note || "")}</p>
                        <small>${formatDate(item.changed_at)}</small>
                    </div>
                `).join("")}
            </div>
        `;
    } catch (error) {
        showMessage(error.message, "error");
    }
}

/* -------------------- ESCALATION / REOPENING -------------------- */

async function escalateIssue(id) {
    const note = prompt("Enter the reason for escalation:");
    if (note === null) return;

    try {
        const result = await apiRequest(`/issues/${id}/escalate`, {
            method: "POST",
            body: jsonBody({ note })
        });

        showMessage(result.message || "Complaint escalated.", "success");
        await loadIssues();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

async function reopenIssue(id) {
    const note = prompt("Why should this complaint be reopened?");
    if (note === null) return;

    try {
        const result = await apiRequest(`/issues/${id}/reopen`, {
            method: "POST",
            body: jsonBody({ note })
        });

        showMessage(result.message || "Complaint reopened.", "success");
        await loadIssues();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

/* -------------------- FEEDBACK -------------------- */

async function submitFeedback(id, rating, comment) {
    try {
        const result = await apiRequest(`/issues/${id}/feedback`, {
            method: "POST",
            body: jsonBody({ rating, comment })
        });

        showMessage(result.message || "Feedback submitted.", "success");
        setVisible($("#feedbackModal"), false);
    } catch (error) {
        showMessage(error.message, "error");
    }
}

/* -------------------- NOTIFICATIONS -------------------- */

async function loadNotifications() {
    try {
        const result = await apiRequest("/notifications");

        notifications = result.notifications || [];

        const count = Number(result.unread_count || 0);

        setText("#notificationCount", count);
        setText("#unreadNotificationCount", count);

        const dot = $(".notification-dot");
        if (dot) setVisible(dot, count > 0);

        renderNotifications();
    } catch (error) {
        console.error("Notifications:", error);
    }
}

function renderNotifications() {
    const container = $("#notificationList");
    if (!container) return;

    if (!notifications.length) {
        container.innerHTML = "<p>No notifications yet.</p>";
        return;
    }

    container.innerHTML = notifications.map(item => `
        <div class="notification-item ${item.is_read ? "" : "unread"}">
            <strong>${escapeHTML(item.title)}</strong>
            <p>${escapeHTML(item.message)}</p>
            <small>${formatDate(item.created_at)}</small>
            ${!item.is_read ? `
                <button class="btn-small"
                    data-action="read-notification"
                    data-id="${item.id}">Mark as read</button>
            ` : ""}
        </div>
    `).join("");
}

async function markNotificationRead(id) {
    try {
        await apiRequest(`/notifications/${id}/read`, {
            method: "POST"
        });

        await loadNotifications();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

async function markAllNotificationsRead() {
    try {
        await apiRequest("/notifications/read-all", {
            method: "POST"
        });

        await loadNotifications();
        showMessage("All notifications marked as read.", "success");
    } catch (error) {
        showMessage(error.message, "error");
    }
}

function bindNotificationPolling() {
    if (notificationTimer) clearInterval(notificationTimer);

    notificationTimer = setInterval(() => {
        if (currentUser) loadNotifications();
    }, 30000);
}

/* -------------------- DRAFTS -------------------- */

async function saveDraft() {
    const form = $("#complaintForm");
    if (!form) return;

    const draft = Object.fromEntries(new FormData(form).entries());

    try {
        await apiRequest("/drafts", {
            method: "POST",
            body: jsonBody({ draft })
        });

        showMessage("Draft saved.", "success");
    } catch (error) {
        showMessage(error.message, "error");
    }
}

async function loadDrafts() {
    try {
        const result = await apiRequest("/drafts");
        const drafts = getArray(result, "drafts");

        if (!drafts.length) {
            showMessage("No saved drafts.", "info");
            return;
        }

        const choices = drafts.map((item, index) =>
            `${index + 1}. ${item.draft?.title || "Untitled draft"}`
        ).join("\n");

        const choice = Number(prompt(
            `Select a draft number:\n${choices}`
        ));

        if (!Number.isInteger(choice) || choice < 1 || choice > drafts.length) {
            return;
        }

        const draft = drafts[choice - 1].draft || {};
        const form = $("#complaintForm");

        Object.entries(draft).forEach(([key, value]) => {
            if (form?.elements.namedItem(key)) {
                form.elements.namedItem(key).value = value;
            }
        });

        openComplaintModal();
        showMessage("Draft loaded.", "success");
    } catch (error) {
        showMessage(error.message, "error");
    }
}

async function deleteDraft(id) {
    try {
        await apiRequest(`/drafts/${id}`, { method: "DELETE" });
        showMessage("Draft deleted.", "success");
    } catch (error) {
        showMessage(error.message, "error");
    }
}

/* -------------------- CSV EXPORT -------------------- */

async function exportCSV() {
    if (!isAdmin()) return;

    try {
        const response = await fetch(`${API}/reports/csv`, {
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("CSV export failed.");
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download = "CivicConnect_Complaints.csv";

        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();

        URL.revokeObjectURL(url);

        showMessage("CSV downloaded.", "success");
    } catch (error) {
        showMessage(error.message, "error");
    }
}

/* -------------------- CHATBOT -------------------- */

function addChatMessage(message, sender = "bot") {
    const container = $("#helpBotMessages");
    if (!container) return;

    const bubble = document.createElement("div");
    bubble.className = sender === "user" ? "user-message" : "bot-message";
    bubble.textContent = message;

    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
}

async function sendChatMessage(message) {
    if (!message.trim()) return;

    addChatMessage(message, "user");
    setValue("#helpBotInput", "");

    try {
        const result = await apiRequest("/chatbot", {
            method: "POST",
            body: jsonBody({ message })
        });

        addChatMessage(
            result.reply || "I could not find an answer.",
            "bot"
        );
    } catch (error) {
        addChatMessage("Assistant temporarily unavailable.", "bot");
    }
}

/* -------------------- VOICE INPUT -------------------- */

function startVoiceInput(selector = "#issueDescription") {
    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        showMessage("Voice input is not supported.", "error");
        return;
    }

    voiceRecognition?.stop();

    voiceRecognition = new SpeechRecognition();
    voiceRecognition.lang = "en-IN";
    voiceRecognition.continuous = false;

    voiceRecognition.onresult = event => {
        const transcript = event.results[0][0].transcript;
        const field = $(selector);

        if (field) {
            field.value = `${field.value} ${transcript}`.trim();
        }

        showMessage("Voice input added.", "success");
    };

    voiceRecognition.onerror = () => {
        showMessage("Voice input could not be completed.", "error");
    };

    voiceRecognition.start();
}

/* -------------------- CONTACT -------------------- */

async function submitContact(event) {
    event.preventDefault();

    const form = $("#contactForm");
    if (!form) return;

    const data = Object.fromEntries(new FormData(form).entries());

    data.name = $("#contactName")?.value || "";
    data.email = $("#contactEmail")?.value || "";
    data.subject = $("#contactSubject")?.value || "";
    data.message = $("#contactMessage")?.value || "";

    try {
        const result = await apiRequest("/contact", {
            method: "POST",
            body: jsonBody(data)
        });

        setText("#contactFeedback", result.message || "Message sent.");
        form.reset();
        showMessage("Message sent successfully.", "success");
    } catch (error) {
        setText("#contactFeedback", error.message);
        showMessage(error.message, "error");
    }
}

/* -------------------- LANGUAGE -------------------- */

function applyLanguage(language) {
    localStorage.setItem("civicconnect-language", language);

    if (typeof window.ccApplyLanguage === "function") {
        window.ccApplyLanguage(language);
    } else if (typeof window.ccTranslateStatic === "function") {
        window.ccTranslateStatic(language);
    }

    setValue("#languageSelect", language);
    setValue("#settingsLanguageSelect", language);
}

function initializeLanguage() {
    const language =
        localStorage.getItem("civicconnect-language") || "en";

    setValue("#languageSelect", language);
    setValue("#settingsLanguageSelect", language);

    if (typeof window.ccApplyLanguage === "function") {
        window.ccApplyLanguage(language);
    } else if (typeof window.ccTranslateStatic === "function") {
        window.ccTranslateStatic(language);
    }
}

/* -------------------- EVENT BINDINGS -------------------- */

function bindEvents() {

    /* Login role selection */

    $$(".role-button").forEach(button => {
        button.addEventListener("click", () => {
            updateLoginRole(button.dataset.role);
        });
    });

    /* Login form */

    $("#loginForm")?.addEventListener("submit", event => {
        event.preventDefault();

        login(
            $("#loginUsername")?.value || "",
            $("#loginPassword")?.value || "",
            selectedLoginRole
        );
    });

    /* Logout */

    $$("#logoutButton, #settingsLogoutButton, #sidebarLogout, [data-logout]")
        .forEach(button => button.addEventListener("click", logout));

    /* Navigation */

    $$("[data-page]").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            navigateTo(link.dataset.page);
        });
    });

    $$("[data-open-page]").forEach(button => {
        button.addEventListener("click", () => {
            navigateTo(button.dataset.openPage);
        });
    });

    /* Sidebar */

    $("#menuToggle")?.addEventListener("click", () => {
        $("#sidebar")?.classList.add("open");
        $("#sidebarOverlay")?.classList.add("active");
    });

    $("#sidebarClose")?.addEventListener("click", () => {
        $("#sidebar")?.classList.remove("open");
        $("#sidebarOverlay")?.classList.remove("active");
    });

    $("#sidebarOverlay")?.addEventListener("click", () => {
        $("#sidebar")?.classList.remove("open");
        $("#sidebarOverlay")?.classList.remove("active");
    });

    /* Complaint modal */

    $("#addComplaintButton")?.addEventListener("click", openComplaintModal);
    $("#newIssueButton")?.addEventListener("click", openComplaintModal);
    $("#closeComplaintModal")?.addEventListener("click", closeComplaintModal);
    $("#closeModalButton")?.addEventListener("click", closeComplaintModal);

    $("#complaintForm")?.addEventListener("submit", submitComplaint);

    /* Photo preview */

    $("#beforePhoto")?.addEventListener("change", event => {
        const file = event.target.files?.[0];
        const preview = $("#beforePhotoPreview");

        if (!preview) return;

        preview.innerHTML = "";

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showMessage("Please select an image.", "error");
            event.target.value = "";
            return;
        }

        const image = document.createElement("img");
        image.src = URL.createObjectURL(file);
        image.alt = "Complaint preview";
        image.style.maxWidth = "180px";
        image.style.borderRadius = "8px";

        preview.appendChild(image);
    });

    /* Complaint filters */

    $("#complaintSearch")?.addEventListener("input", renderIssues);
    $("#statusFilter")?.addEventListener("change", renderIssues);
    $("#categoryFilter")?.addEventListener("change", renderIssues);

    /* Map searches */

    $("#mapSearchButton")?.addEventListener("click", () => {
        searchMapLocation($("#mapSearchInput")?.value || "", "full");
    });

    $("#mapSearchInput")?.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            searchMapLocation(event.target.value, "full");
        }
    });

    $("#locationSearchButton")?.addEventListener("click", () => {
        searchMapLocation(
            $("#locationSearchInput")?.value || "",
            "location"
        );
    });

    $("#locationSearchInput")?.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            searchMapLocation(event.target.value, "location");
        }
    });

    $("#gpsButton")?.addEventListener("click", () => {
        getCurrentLocation("full");
    });

    $("#modalGpsButton")?.addEventListener("click", () => {
        getCurrentLocation("location");
    });

    $("#confirmLocationButton")?.addEventListener("click", () => {
        if (selectedLatitude === null || selectedLongitude === null) {
            showMessage("Select a location on the map first.", "error");
            return;
        }

        setValue("#selectedLocation", selectedLocation);
        setText("#locationMessage", "Location confirmed.");
        showMessage("Map location confirmed.", "success");
    });

    /* Tracking */

    $("#trackingForm")?.addEventListener("submit", event => {
        event.preventDefault();
        trackComplaint($("#trackingIdInput")?.value || "");
    });

    /* Refresh */

    $("#refreshButton")?.addEventListener("click", loadDashboard);

    /* Drafts */

    $("#saveDraftButton")?.addEventListener("click", saveDraft);
    $("#loadDraftButton")?.addEventListener("click", loadDrafts);

    /* CSV */

    $("#exportCSVButton")?.addEventListener("click", exportCSV);

    /* Notifications */

    $("#notificationButton")?.addEventListener("click", () => {
        setVisible($("#notificationModal"), true);
        loadNotifications();
    });

    $("#closeNotificationButton")?.addEventListener("click", () => {
        setVisible($("#notificationModal"), false);
    });

    $("#markAllNotificationsRead")?.addEventListener(
        "click",
        markAllNotificationsRead
    );

    /* Feedback */

    $("#feedbackForm")?.addEventListener("submit", event => {
        event.preventDefault();

        submitFeedback(
            $("#feedbackIssueId")?.value,
            $("#feedbackRating")?.value,
            $("#feedbackComment")?.value || ""
        );
    });

    $("#closeFeedbackButton")?.addEventListener("click", () => {
        setVisible($("#feedbackModal"), false);
    });

    $("#closeFeedbackModalButton")?.addEventListener("click", () => {
        setVisible($("#feedbackModal"), false);
    });

    /* Timeline */

    $("#closeTimelineButton")?.addEventListener("click", () => {
        setVisible($("#timelineModal"), false);
    });

    /* Contact */

    $("#contactForm")?.addEventListener("submit", submitContact);

    /* Voice */

    $("#voiceInputButton")?.addEventListener("click", () => {
        startVoiceInput("#issueDescription");
    });

    /* Chatbot */

    $("#helpBotToggle")?.addEventListener("click", () => {
        const panel = $("#helpBotPanel");
        if (!panel) return;

        panel.classList.toggle("active");

        const open = panel.classList.contains("active");

        panel.setAttribute("aria-hidden", String(!open));
        $("#helpBotToggle")?.setAttribute("aria-expanded", String(open));
    });

    $("#helpBotClose")?.addEventListener("click", () => {
        $("#helpBotPanel")?.classList.remove("active");
        $("#helpBotPanel")?.setAttribute("aria-hidden", "true");
    });

    $("#helpBotForm")?.addEventListener("submit", event => {
        event.preventDefault();
        sendChatMessage($("#helpBotInput")?.value || "");
    });

    /* Languages */

    $("#languageSelect")?.addEventListener("change", event => {
        applyLanguage(event.target.value);
    });

    $("#settingsLanguageSelect")?.addEventListener("change", event => {
        applyLanguage(event.target.value);
    });

    /* Global search */

    $("#globalSearch")?.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            navigateTo("complaints");
            setValue("#complaintSearch", event.target.value);
            renderIssues();
        }
    });

    /* Dynamic actions */

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const action = button.dataset.action;
        const id = button.dataset.id;

        if (action === "view") viewIssue(id);

        if (action === "timeline") loadTimeline(id);

        if (action === "delete") deleteIssue(id);

        if (action === "status") {
            if (!isAdmin()) return;

            const issue = issues.find(
                item => String(item.id) === String(id)
            );

            if (!issue) return;

            const status = prompt(
                "Enter status: Open, In Progress, or Resolved",
                issue.status
            );

            if (
                status &&
                ["Open", "In Progress", "Resolved"].includes(status)
            ) {
                updateIssueStatus(id, status);
            } else if (status) {
                showMessage("Invalid status.", "error");
            }
        }

        if (action === "escalate") escalateIssue(id);
        if (action === "reopen") reopenIssue(id);
        if (action === "read-notification") markNotificationRead(id);
        if (action === "delete-draft") deleteDraft(id);
    });
}

/* -------------------- INITIALIZATION -------------------- */

document.addEventListener("DOMContentLoaded", async () => {
    bindEvents();
    initializeLanguage();

    updateLoginRole("citizen");

    setVisible($("#appPage"), false);
    setVisible($("#loginPage"), true);

    await loadPublicSummary();
    await checkSession();

    console.log("CivicConnect frontend initialized.");
});

/* -------------------- PUBLIC API -------------------- */

window.CivicConnect = {
    login,
    logout,
    loadIssues,
    renderIssues,
    navigateTo,
    submitComplaint,
    viewIssue,
    updateIssueStatus,
    deleteIssue,
    trackComplaint,
    getCurrentLocation,
    searchMapLocation,
    escalateIssue,
    reopenIssue,
    submitFeedback,
    loadNotifications,
    saveDraft,
    loadDrafts,
    exportCSV,
    sendChatMessage,
    startVoiceInput,
    applyLanguage,
    loadAnalytics
};
