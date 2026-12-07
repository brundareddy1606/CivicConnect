/* =========================================================
   CIVICCONNECT - COMPLETE FRONTEND JAVASCRIPT
   Matched to the uploaded HTML and Flask backend
   ========================================================= */

const API_URL = "/api/issues";

let currentRole = null;
let currentUser = null;
let issues = [];

let mainMap = null;
let locationMap = null;

let mainMarkers = [];
let locationMarker = null;

let selectedLatitude = null;
let selectedLongitude = null;
let confirmedLocation = false;

let statusChart = null;
let categoryChart = null;
let monthlyChart = null;
let departmentChart = null;

let selectedLoginRole = "user";

const DEFAULT_MAP_CENTER = [12.9716, 77.5946];

const DEPARTMENTS = [
    "Roads and Infrastructure",
    "Water Supply",
    "Electricity",
    "Sanitation",
    "Waste Management",
    "Public Safety",
    "Other"
];


/* =========================================================
   COMMON HELPERS
   ========================================================= */

function byId(id) {
    return document.getElementById(id);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function showToast(message) {
    const toast = byId("toast");

    if (!toast) {
        alert(message);
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function setMessage(id, message, isError = false) {
    const element = byId(id);

    if (!element) return;

    element.textContent = message;
    element.classList.remove("success", "error");

    if (message) {
        element.classList.add(isError ? "error" : "success");
    }
}

function formatDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString();
}

function statusBadge(status) {
    let className = "status-open";

    if (status === "Resolved") {
        className = "status-resolved";
    } else if (status === "In Progress") {
        className = "status-progress";
    }

    return `
        <span class="status-badge ${className}">
            ${escapeHTML(status)}
        </span>
    `;
}

function priorityBadge(priority) {
    const className = "priority-" +
        String(priority || "Medium").toLowerCase();

    return `
        <span class="priority-badge ${className}">
            ${escapeHTML(priority || "Medium")}
        </span>
    `;
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        credentials: "same-origin",
        ...options,
        headers: {
            ...(options.body
                ? { "Content-Type": "application/json" }
                : {}),
            ...(options.headers || {})
        }
    });

    let data = {};

    try {
        data = await response.json();
    } catch {
        data = {};
    }

    if (!response.ok) {
        throw new Error(
            data.message || `Request failed (${response.status})`
        );
    }

    return data;
}


/* =========================================================
   LOGIN
   ========================================================= */

function selectLoginRole(role) {
    selectedLoginRole = role;

    document.querySelectorAll(".login-tab").forEach(tab => {
        tab.classList.toggle(
            "active",
            tab.dataset.role === role
        );
    });

    const passwordGroup = byId("passwordGroup");
    const passwordInput = byId("loginPassword");
    const usernameLabel = byId("usernameLabel");
    const usernameInput = byId("loginUsername");

    if (role === "admin") {
        passwordGroup?.classList.remove("hidden");

        if (passwordInput) {
            passwordInput.required = true;
        }

        if (usernameLabel) {
            usernameLabel.textContent = "Admin Username";
        }

        if (usernameInput) {
            usernameInput.placeholder = "Enter admin username";
        }
    } else {
        passwordGroup?.classList.add("hidden");

        if (passwordInput) {
            passwordInput.required = false;
            passwordInput.value = "";
        }

        if (usernameLabel) {
            usernameLabel.textContent = "Your Name";
        }

        if (usernameInput) {
            usernameInput.placeholder = "Enter your name";
        }
    }

    setMessage("loginMessage", "");
}

async function login(event) {
    event.preventDefault();

    const username = byId("loginUsername").value.trim();
    const password = byId("loginPassword").value;

    setMessage("loginMessage", "");

    try {
        const data = await apiRequest("/api/login", {
            method: "POST",
            body: JSON.stringify({
                role: selectedLoginRole,
                username,
                password
            })
        });

        currentRole = data.role;
        currentUser = data.username;

        await openApplication();

        showToast("Welcome to CivicConnect!");
    } catch (error) {
        setMessage("loginMessage", error.message, true);
    }
}

async function checkLogin() {
    try {
        const data = await apiRequest("/api/me");

        if (data.logged_in) {
            currentRole = data.role;
            currentUser = data.username;

            await openApplication();
        } else {
            showLoginPage();
        }
    } catch {
        showLoginPage();
    }
}

function showLoginPage() {
    byId("loginPage")?.classList.remove("hidden");
    byId("appPage")?.classList.add("hidden");
}

async function logout() {
    try {
        await apiRequest("/api/logout", {
            method: "POST"
        });
    } catch (error) {
        console.error(error);
    }

    currentRole = null;
    currentUser = null;
    issues = [];

    destroyMaps();

    showLoginPage();

    byId("loginForm")?.reset();

    selectLoginRole("user");

    showToast("Logged out successfully.");
}


/* =========================================================
   OPEN APPLICATION
   ========================================================= */

async function openApplication() {
    byId("loginPage")?.classList.add("hidden");
    byId("appPage")?.classList.remove("hidden");

    const isAdmin = currentRole === "admin";

    document.querySelectorAll(".admin-only").forEach(element => {
        element.style.display = isAdmin ? "" : "none";
    });

    document.querySelectorAll(".user-only").forEach(element => {
        element.style.display = isAdmin ? "none" : "";
    });

    if (byId("sidebarUsername")) {
        byId("sidebarUsername").textContent = currentUser || "";
    }

    if (byId("topbarUsername")) {
        byId("topbarUsername").textContent = currentUser || "";
    }

    if (byId("sidebarRole")) {
        byId("sidebarRole").textContent =
            isAdmin ? "Administrator" : "User Account";
    }

    if (byId("welcomeHeading")) {
        byId("welcomeHeading").textContent =
            isAdmin
                ? "Welcome, Administrator!"
                : `Welcome, ${currentUser}!`;
    }

    if (byId("settingsUsername")) {
        byId("settingsUsername").textContent = currentUser || "admin";
    }

    if (byId("complaintPageHeading")) {
        byId("complaintPageHeading").textContent =
            isAdmin ? "All Complaints" : "My Complaints";
    }

    if (byId("complaintsNavLabel")) {
        byId("complaintsNavLabel").textContent =
            isAdmin ? "All Complaints" : "My Complaints";
    }

    applyComplaintUserNameMode();

    showPage("overview");

    await refreshComplaints();

    if (isAdmin) {
        await loadStats();
    }

    await loadNotifications();
}


/* =========================================================
   PAGE NAVIGATION
   ========================================================= */

function showPage(pageName) {
    const page = byId(pageName);

    if (!page) return;

    const adminPages = [
        "analytics",
        "departments",
        "settings"
    ];

    if (
        currentRole !== "admin" &&
        adminPages.includes(pageName)
    ) {
        return;
    }

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    page.classList.add("active");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === pageName
        );
    });

    const headings = {
        overview: "Overview",
        complaints: "Complaints",
        mapPage: "Issue Map",
        analytics: "Analytics",
        departments: "Departments",
        settings: "Settings",
        about: "About",
        contact: "Contact"
    };

    if (byId("pageTitle")) {
        byId("pageTitle").textContent =
            headings[pageName] || "CivicConnect";
    }

    if (byId("pageSubtitle")) {
        byId("pageSubtitle").textContent =
            pageName === "overview"
                ? "Welcome to CivicConnect"
                : "CivicConnect Community Portal";
    }

    if (pageName === "mapPage") {
        setTimeout(() => {
            initializeMainMap();
            mainMap?.invalidateSize();
            refreshMapMarkers();
        }, 250);
    }

    if (pageName === "analytics" && currentRole === "admin") {
        loadStats();
    }

    byId("sidebar")?.classList.remove("open");
}


/* =========================================================
   USER NAME FIELD
   ========================================================= */

function applyComplaintUserNameMode() {
    const titleInput = byId("issueTitle");

    if (!titleInput) return;

    const label = titleInput.previousElementSibling;

    if (currentRole === "user") {
        if (label && label.tagName === "LABEL") {
            label.textContent = "User Name";
        }

        titleInput.value = currentUser || "";
        titleInput.readOnly = true;
        titleInput.placeholder = "Your name";
    } else {
        if (label && label.tagName === "LABEL") {
            label.textContent = "Complaint Title";
        }

        titleInput.readOnly = false;
        titleInput.placeholder = "Enter complaint title";
    }
}


/* =========================================================
   COMPLAINT MODAL
   ========================================================= */

function openComplaintModal() {
    const modal = byId("complaintModal");

    if (!modal) return;

    modal.classList.remove("hidden");

    byId("complaintForm")?.reset();

    selectedLatitude = null;
    selectedLongitude = null;
    confirmedLocation = false;

    if (byId("selectedLocation")) {
        byId("selectedLocation").value = "";
    }

    setMessage("complaintFeedback", "");
    setMessage("locationMessage", "Search for a location or move the map marker.");

    applyComplaintUserNameMode();

    setTimeout(() => {
        initializeLocationMap();
        locationMap?.invalidateSize();
    }, 300);
}

function closeComplaintModal() {
    byId("complaintModal")?.classList.add("hidden");
}


/* =========================================================
   COMPLAINT DATA
   ========================================================= */

async function refreshComplaints() {
    try {
        const data = await apiRequest(API_URL);

        issues = Array.isArray(data)
            ? data
            : (data.issues || []);

        renderComplaints();
        renderOverview();

        refreshMapMarkers();

    } catch (error) {
        console.error("Complaint loading error:", error);
        showToast(error.message);
    }
}

function renderOverview() {
    const total = issues.length;

    const open = issues.filter(
        issue => issue.status === "Open"
    ).length;

    const progress = issues.filter(
        issue => issue.status === "In Progress"
    ).length;

    const resolved = issues.filter(
        issue => issue.status === "Resolved"
    ).length;

    if (byId("totalComplaints")) {
        byId("totalComplaints").textContent = total;
    }

    if (byId("openComplaints")) {
        byId("openComplaints").textContent = open;
    }

    if (byId("progressComplaints")) {
        byId("progressComplaints").textContent = progress;
    }

    if (byId("resolvedComplaints")) {
        byId("resolvedComplaints").textContent = resolved;
    }

    const recent = issues.slice(0, 5);

    if (byId("recentComplaintsBody")) {
        byId("recentComplaintsBody").innerHTML = recent.length
            ? recent.map(issue => `
                <tr>
                    <td>${escapeHTML(issue.complaint_id || issue.id)}</td>
                    <td>${escapeHTML(issue.title)}</td>
                    <td>${escapeHTML(issue.category)}</td>
                    <td>${statusBadge(issue.status)}</td>
                    <td>${escapeHTML(formatDate(issue.created_at))}</td>
                </tr>
            `).join("")
            : `
                <tr>
                    <td colspan="5" class="empty-state">
                        No complaints available.
                    </td>
                </tr>
            `;
    }
}


/* =========================================================
   COMPLAINT TABLE
   ========================================================= */

function renderComplaints() {
    const tbody = byId("complaintsTableBody");

    if (!tbody) return;

    const search = (
        byId("complaintSearch")?.value || ""
    ).toLowerCase();

    const status = byId("statusFilter")?.value || "";
    const category = byId("categoryFilter")?.value || "";

    const filtered = issues.filter(issue => {
        const searchable = [
            issue.complaint_id,
            issue.title,
            issue.reporter_name,
            issue.category,
            issue.location,
            issue.description
        ].join(" ").toLowerCase();

        return (
            searchable.includes(search) &&
            (!status || issue.status === status) &&
            (!category || issue.category === category)
        );
    });

    if (!filtered.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-state">
                    No complaints found.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(issue => {
        const actions = currentRole === "admin"
            ? `
                <select
                    class="action-btn"
                    onchange="updateComplaint(${Number(issue.id)}, this.value)"
                    aria-label="Update complaint status"
                >
                    <option value="">Update Status</option>
                    <option value="Open" ${issue.status === "Open" ? "selected" : ""}>Open</option>
                    <option value="In Progress" ${issue.status === "In Progress" ? "selected" : ""}>In Progress</option>
                    <option value="Resolved" ${issue.status === "Resolved" ? "selected" : ""}>Resolved</option>
                </select>

                <button
                    class="action-btn delete-btn"
                    onclick="deleteComplaint(${Number(issue.id)})"
                    type="button"
                >
                    <i class="fa-solid fa-trash"></i>
                </button>
            `
            : "";

        return `
            <tr>
                <td>${escapeHTML(issue.complaint_id || issue.id)}</td>
                <td>${escapeHTML(issue.title)}</td>
                <td>${escapeHTML(issue.reporter_name)}</td>
                <td>${escapeHTML(issue.category)}</td>
                <td>${priorityBadge(issue.priority)}</td>
                <td>${escapeHTML(issue.department || "Other")}</td>
                <td>${statusBadge(issue.status)}</td>
                <td>${escapeHTML(formatDate(issue.created_at))}</td>
                <td class="admin-only">${actions}</td>
            </tr>
        `;
    }).join("");
}


/* =========================================================
   SUBMIT COMPLAINT
   ========================================================= */

async function submitComplaint(event) {
    event.preventDefault();

    const category = byId("issueCategory").value;
    const priority = byId("issuePriority").value;
    const location = byId("selectedLocation").value.trim();
    const description = byId("issueDescription").value.trim();

    let title = byId("issueTitle").value.trim();

    if (currentRole === "user") {
        title = currentUser || "";
    }

    if (!title || !category || !location || !description) {
        setMessage(
            "complaintFeedback",
            "Please complete all required fields and confirm your location.",
            true
        );
        return;
    }

    if (
        selectedLatitude === null ||
        selectedLongitude === null ||
        !confirmedLocation
    ) {
        setMessage(
            "complaintFeedback",
            "Please confirm your location on the map first.",
            true
        );
        return;
    }

    const payload = {
        title,
        category,
        priority,
        location,
        latitude: selectedLatitude,
        longitude: selectedLongitude,
        description
    };

    try {
        const result = await apiRequest(API_URL, {
            method: "POST",
            body: JSON.stringify(payload)
        });

        setMessage(
            "complaintFeedback",
            result.message || "Complaint submitted successfully."
        );

        showToast(
            result.complaint_id
                ? `Complaint submitted: ${result.complaint_id}`
                : "Complaint submitted successfully."
        );

        closeComplaintModal();

        await refreshComplaints();
        await loadNotifications();

    } catch (error) {
        setMessage("complaintFeedback", error.message, true);
    }
}


/* =========================================================
   ADMIN: UPDATE COMPLAINT
   ========================================================= */

async function updateComplaint(id, status) {
    if (!status) return;

    if (currentRole !== "admin") {
        showToast("Only administrators can update complaints.");
        return;
    }

    try {
        await apiRequest(`${API_URL}/${id}`, {
            method: "PUT",
            body: JSON.stringify({ status })
        });

        showToast("Complaint status updated.");

        await refreshComplaints();
        await loadStats();

    } catch (error) {
        showToast(error.message);
    }
}


/* =========================================================
   ADMIN: DELETE COMPLAINT
   ========================================================= */

async function deleteComplaint(id) {
    if (currentRole !== "admin") {
        showToast("Only administrators can delete complaints.");
        return;
    }

    if (!confirm("Are you sure you want to delete this complaint?")) {
        return;
    }

    try {
        await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        showToast("Complaint deleted successfully.");

        await refreshComplaints();
        await loadStats();

    } catch (error) {
        showToast(error.message);
    }
}


/* =========================================================
   LOCATION SEARCH
   USER COMPLAINT FORM
   ========================================================= */

async function searchComplaintLocation() {
    const input = byId("locationSearchInput");
    const query = input?.value.trim();

    if (!query) {
        setMessage("locationMessage", "Please enter an area or location.", true);
        return;
    }

    setMessage("locationMessage", "Searching for your location...");

    try {
        const searchQuery = query + ", India";

        const results = await apiRequest(
            `/api/geocode?q=${encodeURIComponent(searchQuery)}`
        );

        if (!Array.isArray(results) || results.length === 0) {
            setMessage(
                "locationMessage",
                "Location not found. Try adding your area, city or PIN code.",
                true
            );
            return;
        }

        const result = results[0];

        const lat = Number(result.lat);
        const lon = Number(result.lon);

        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
            throw new Error("The location result is invalid.");
        }

        selectedLatitude = lat;
        selectedLongitude = lon;
        confirmedLocation = false;

        const position = [lat, lon];

        if (!locationMap) {
            initializeLocationMap();
        }

        locationMap.setView(position, 16);

        if (locationMarker) {
            locationMarker.setLatLng(position);
        } else {
            createLocationMarker(position);
        }

        byId("selectedLocation").value = "";

        setMessage(
            "locationMessage",
            "Location found. Check the marker and click Confirm Map Location."
        );

    } catch (error) {
        setMessage("locationMessage", error.message, true);
    }
}


/* =========================================================
   LOCATION MAP
   ========================================================= */

function initializeLocationMap() {
    const mapElement = byId("locationMap");

    if (!mapElement || typeof L === "undefined") return;

    if (locationMap) {
        locationMap.invalidateSize();
        return;
    }

    locationMap = L.map("locationMap").setView(
        DEFAULT_MAP_CENTER,
        12
    );

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19
    }).addTo(locationMap);

    locationMap.on("click", event => {
        const position = event.latlng;

        selectedLatitude = position.lat;
        selectedLongitude = position.lng;
        confirmedLocation = false;

        if (locationMarker) {
            locationMarker.setLatLng(position);
        } else {
            createLocationMarker(position);
        }

        byId("selectedLocation").value = "";

        setMessage(
            "locationMessage",
            "Marker moved. Click Confirm Map Location to use this place."
        );
    });

    locationMap.whenReady(() => {
        locationMap.invalidateSize();
    });
}

function createLocationMarker(position) {
    locationMarker = L.marker(position, {
        draggable: true
    }).addTo(locationMap);

    locationMarker.on("dragend", event => {
        const position = event.target.getLatLng();

        selectedLatitude = position.lat;
        selectedLongitude = position.lng;
        confirmedLocation = false;

        byId("selectedLocation").value = "";

        setMessage(
            "locationMessage",
            "Marker moved. Confirm the new location."
        );
    });
}


/* =========================================================
   CONFIRM LOCATION
   ========================================================= */

async function confirmComplaintLocation() {
    if (
        selectedLatitude === null ||
        selectedLongitude === null
    ) {
        setMessage(
            "locationMessage",
            "Search for a location or select a place on the map first.",
            true
        );
        return;
    }

    setMessage("locationMessage", "Identifying selected location...");

    try {
        const result = await apiRequest(
            `/api/reverse-geocode?lat=${encodeURIComponent(selectedLatitude)}&lon=${encodeURIComponent(selectedLongitude)}`
        );

        const address = result.display_name ||
            `${selectedLatitude.toFixed(5)}, ${selectedLongitude.toFixed(5)}`;

        byId("selectedLocation").value = address;

        confirmedLocation = true;

        setMessage(
            "locationMessage",
            "Location confirmed successfully."
        );

    } catch (error) {
        setMessage("locationMessage", error.message, true);
    }
}


/* =========================================================
   GPS LOCATION
   ========================================================= */

function useGPSForComplaint() {
    if (!navigator.geolocation) {
        setMessage(
            "locationMessage",
            "GPS is not supported by this browser.",
            true
        );
        return;
    }

    setMessage("locationMessage", "Getting your current location...");

    navigator.geolocation.getCurrentPosition(
        position => {
            selectedLatitude = position.coords.latitude;
            selectedLongitude = position.coords.longitude;
            confirmedLocation = false;

            const coordinates = [
                selectedLatitude,
                selectedLongitude
            ];

            if (!locationMap) {
                initializeLocationMap();
            }

            locationMap.setView(coordinates, 17);

            if (locationMarker) {
                locationMarker.setLatLng(coordinates);
            } else {
                createLocationMarker(coordinates);
            }

            byId("selectedLocation").value = "";

            setMessage(
                "locationMessage",
                "GPS location found. Click Confirm Map Location."
            );
        },
        error => {
            setMessage(
                "locationMessage",
                "Unable to get GPS location. Please search for your area instead.",
                true
            );
        },
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }
    );
}


/* =========================================================
   MAIN ISSUE MAP
   ========================================================= */

function initializeMainMap() {
    if (!byId("mainMap") || typeof L === "undefined") return;

    if (mainMap) {
        mainMap.invalidateSize();
        return;
    }

    mainMap = L.map("mainMap").setView(
        DEFAULT_MAP_CENTER,
        12
    );

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19
    }).addTo(mainMap);

    mainMap.whenReady(() => {
        mainMap.invalidateSize();
        refreshMapMarkers();
    });
}

function refreshMapMarkers() {
    if (!mainMap) return;

    mainMarkers.forEach(marker => {
        mainMap.removeLayer(marker);
    });

    mainMarkers = [];

    issues.forEach(issue => {
        const lat = Number(issue.latitude);
        const lon = Number(issue.longitude);

        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
            return;
        }

        const marker = L.marker([lat, lon]).addTo(mainMap);

        marker.bindPopup(`
            <strong>${escapeHTML(issue.title)}</strong><br>
            ${escapeHTML(issue.category)}<br>
            ${escapeHTML(issue.location)}<br>
            ${escapeHTML(issue.status)}
        `);

        mainMarkers.push(marker);
    });
}

async function searchMainMapLocation() {
    const query = byId("mapSearchInput")?.value.trim();

    if (!query) {
        setMessage("mapMessage", "Enter a location to search.", true);
        return;
    }

    setMessage("mapMessage", "Searching map location...");

    try {
        const results = await apiRequest(
            `/api/geocode?q=${encodeURIComponent(query)}`
        );

        if (!Array.isArray(results) || results.length === 0) {
            setMessage("mapMessage", "Location not found.", true);
            return;
        }

        const result = results[0];

        const lat = Number(result.lat);
        const lon = Number(result.lon);

        mainMap.setView([lat, lon], 15);

        setMessage(
            "mapMessage",
            result.display_name || "Location found."
        );

    } catch (error) {
        setMessage("mapMessage", error.message, true);
    }
}

function useGPSForMainMap() {
    if (!navigator.geolocation) {
        setMessage("mapMessage", "GPS is not supported.", true);
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const coordinates = [
                position.coords.latitude,
                position.coords.longitude
            ];

            mainMap.setView(coordinates, 16);

            setMessage("mapMessage", "Showing your current location.");
        },
        () => {
            setMessage(
                "mapMessage",
                "Unable to get your current location.",
                true
            );
        }
    );
}

function destroyMaps() {
    if (mainMap) {
        mainMap.remove();
        mainMap = null;
    }

    if (locationMap) {
        locationMap.remove();
        locationMap = null;
    }

    mainMarkers = [];
    locationMarker = null;
}


/* =========================================================
   ADMIN STATISTICS AND ANALYTICS
   ========================================================= */

async function loadStats() {
    if (currentRole !== "admin") return;

    try {
        const data = await apiRequest("/api/stats");

        if (byId("totalComplaints")) {
            byId("totalComplaints").textContent = data.total ?? 0;
        }

        if (byId("openComplaints")) {
            byId("openComplaints").textContent = data.open ?? 0;
        }

        if (byId("progressComplaints")) {
            byId("progressComplaints").textContent =
                data.in_progress ?? 0;
        }

        if (byId("resolvedComplaints")) {
            byId("resolvedComplaints").textContent =
                data.resolved ?? 0;
        }

        if (byId("resolutionRate")) {
            byId("resolutionRate").textContent =
                `${data.resolution_percentage ?? 0}%`;
        }

        if (byId("analyticsResolved")) {
            byId("analyticsResolved").textContent =
                data.resolved ?? 0;
        }

        renderCharts(data);

    } catch (error) {
        console.error("Statistics error:", error);
    }
}


/* =========================================================
   CHARTS
   ========================================================= */

function renderCharts(data) {
    if (typeof Chart === "undefined") return;

    const categories = data.categories || [];
    const departments = data.departments || [];
    const monthly = data.monthly || [];

    const statusData = [
        data.open || 0,
        data.in_progress || 0,
        data.resolved || 0
    ];

    createChart("categoryChart", categoryChart, "bar",
        categories.map(item => item.category),
        [{
            label: "Complaints",
            data: categories.map(item => item.count)
        }],
        chart => categoryChart = chart
    );

    createChart("statusChart", statusChart, "doughnut",
        ["Open", "In Progress", "Resolved"],
        [{
            label: "Status",
            data: statusData
        }],
        chart => statusChart = chart
    );

    createChart("monthlyChart", monthlyChart, "line",
        monthly.map(item => item.month),
        [{
            label: "Monthly Complaints",
            data: monthly.map(item => item.count),
            tension: 0.3
        }],
        chart => monthlyChart = chart
    );

    createChart("departmentChart", departmentChart, "bar",
        departments.map(item => item.department),
        [{
            label: "Complaints",
            data: departments.map(item => item.count)
        }],
        chart => departmentChart = chart
    );
}

function createChart(id, oldChart, type, labels, datasets, saveChart) {
    const canvas = byId(id);

    if (!canvas) return;

    if (oldChart) {
        oldChart.destroy();
    }

    const chart = new Chart(canvas, {
        type,
        data: {
            labels,
            datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: type === "doughnut"
                }
            },
            scales: type === "doughnut"
                ? {}
                : {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
        }
    });

    saveChart(chart);
}


/* =========================================================
   NOTIFICATIONS
   ========================================================= */

async function loadNotifications() {
    try {
        const notifications = await apiRequest("/api/notifications");

        const container = byId("notificationList");

        if (!container) return;

        if (!Array.isArray(notifications) || !notifications.length) {
            container.innerHTML = `
                <p class="empty-state">
                    No notifications available.
                </p>
            `;
            return;
        }

        container.innerHTML = notifications.map(item => `
            <div class="notification-item">
                <strong>${escapeHTML(item.title)}</strong>
                <p>
                    Complaint: ${escapeHTML(item.complaint_id || "-")}
                </p>
                <p>
                    Status: ${escapeHTML(item.status)}
                </p>
                <p>
                    ${escapeHTML(formatDate(item.updated_at))}
                </p>
            </div>
        `).join("");

    } catch (error) {
        console.error("Notification error:", error);
    }
}

function openNotifications() {
    byId("notificationModal")?.classList.remove("hidden");
    loadNotifications();
}

function closeNotifications() {
    byId("notificationModal")?.classList.add("hidden");
}


/* =========================================================
   CONTACT FORM
   ========================================================= */

async function submitContact(event) {
    event.preventDefault();

    const name = byId("contactName").value.trim();
    const email = byId("contactEmail").value.trim();
    const message = byId("contactMessage").value.trim();

    try {
        const result = await apiRequest("/api/contact", {
            method: "POST",
            body: JSON.stringify({
                name,
                email,
                message
            })
        });

        setMessage(
            "contactFeedback",
            result.message || "Message sent successfully."
        );

        byId("contactForm").reset();

    } catch (error) {
        setMessage("contactFeedback", error.message, true);
    }
}


/* =========================================================
   EXPORT CSV
   ========================================================= */

function exportComplaints() {
    if (currentRole !== "admin") {
        showToast("Only administrators can export complaints.");
        return;
    }

    window.location.href = "/api/export/csv";
}


/* =========================================================
   EVENT LISTENERS
   ========================================================= */

function setupEventListeners() {

    byId("loginForm")?.addEventListener("submit", login);

    document.querySelectorAll(".login-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            selectLoginRole(tab.dataset.role);
        });
    });

    byId("logoutButton")?.addEventListener("click", logout);

    byId("settingsLogoutButton")?.addEventListener("click", logout);

    document.querySelectorAll("[data-page]").forEach(button => {
        button.addEventListener("click", () => {
            showPage(button.dataset.page);
        });
    });

    byId("sidebarToggle")?.addEventListener("click", () => {
        byId("sidebar")?.classList.toggle("open");
    });

    byId("addComplaintButton")?.addEventListener(
        "click",
        openComplaintModal
    );

    byId("closeModalButton")?.addEventListener(
        "click",
        closeComplaintModal
    );

    byId("complaintForm")?.addEventListener(
        "submit",
        submitComplaint
    );

    byId("locationSearchButton")?.addEventListener(
        "click",
        searchComplaintLocation
    );

    byId("locationSearchInput")?.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            searchComplaintLocation();
        }
    });

    byId("modalGpsButton")?.addEventListener(
        "click",
        useGPSForComplaint
    );

    byId("confirmLocationButton")?.addEventListener(
        "click",
        confirmComplaintLocation
    );

    byId("mapSearchButton")?.addEventListener(
        "click",
        searchMainMapLocation
    );

    byId("mapSearchInput")?.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            searchMainMapLocation();
        }
    });

    byId("gpsButton")?.addEventListener(
        "click",
        useGPSForMainMap
    );

    byId("complaintSearch")?.addEventListener(
        "input",
        renderComplaints
    );

    byId("statusFilter")?.addEventListener(
        "change",
        renderComplaints
    );

    byId("categoryFilter")?.addEventListener(
        "change",
        renderComplaints
    );

    byId("notificationButton")?.addEventListener(
        "click",
        openNotifications
    );

    byId("closeNotificationButton")?.addEventListener(
        "click",
        closeNotifications
    );

    byId("exportButton")?.addEventListener(
        "click",
        exportComplaints
    );

    byId("contactForm")?.addEventListener(
        "submit",
        submitContact
    );

    byId("complaintModal")?.addEventListener("click", event => {
        if (event.target === byId("complaintModal")) {
            closeComplaintModal();
        }
    });

    byId("notificationModal")?.addEventListener("click", event => {
        if (event.target === byId("notificationModal")) {
            closeNotifications();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeComplaintModal();
            closeNotifications();
        }
    });
}


/* =========================================================
   START APPLICATION
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    setupEventListeners();

    selectLoginRole("user");

    checkLogin();
});