
"use strict";

/* ============================================================
   CIVICCONNECT — COMPLETE UPDATED FRONTEND
   Citizen/Admin | Complaints | Maps | GPS | Tracking
   Timeline | Duplicate Detection | Feedback | Notifications
   Chatbot | Six-Language Guided Voice | Drafts | Analytics
   CSV | Cross-device Refresh
   ============================================================ */

const API = "/api";

let currentUser = null;
let currentRole = "citizen";
let selectedLoginRole = "citizen";

let issues = [];
let notifications = [];

let mainMap = null;
let fullMap = null;
let locationMap = null;

let locationMarker = null;
let mainMarkers = [];
let fullMarkers = [];
let gpsMarkers = [];

let issueChart = null;
let categoryChart = null;
let monthlyChart = null;
let departmentChart = null;

let selectedLatitude = null;
let selectedLongitude = null;
let selectedLocation = "";
let confirmedLocation = false;

let voiceRecognition = null;
let voiceActive = false;
let voiceStep = 0;
let voiceAnswers = {};

let notificationTimer = null;
let complaintRefreshTimer = null;
let locationSuggestTimer = null;

let lastLocationSuggestions = [];
let locationSearchSequence = 0;
let speechSequence = 0;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const DEFAULT_MAP_CENTER = [12.9716, 77.5946];

const LANGUAGES = {
    en: { locale: "en-IN", name: "English" },
    kn: { locale: "kn-IN", name: "ಕನ್ನಡ" },
    hi: { locale: "hi-IN", name: "हिन्दी" },
    te: { locale: "te-IN", name: "తెలుగు" },
    ta: { locale: "ta-IN", name: "தமிழ்" },
    ml: { locale: "ml-IN", name: "മലയാളം" }
};

const VOICE_TEXT = {
    en: {
        start: "Let's report a community issue. I will ask you a few questions.",
        title: "First, tell me the complaint title.",
        category: "Choose the issue category. You can say Roads, Water Supply, Electricity, Sanitation, Waste Management, Public Safety, or Other.",
        priority: "What is the priority? Say Low, Medium, High, or Urgent.",
        description: "Please describe the problem.",
        location: "Tell me the area or location where the problem happened.",
        done: "Your answers have been added to the form. Please choose and confirm the map location, review everything, and submit the complaint yourself.",
        unsupported: "Voice recognition is not supported in this browser. You can enter the details manually.",
        denied: "Microphone access was denied. Please allow microphone access or enter the details manually.",
        listening: "Listening...",
        stopped: "Voice assistant stopped."
    },
    kn: {
        start: "ಸಮುದಾಯದ ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡೋಣ. ನಾನು ಕೆಲವು ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳುತ್ತೇನೆ.",
        title: "ಮೊದಲು, ದೂರಿನ ಶೀರ್ಷಿಕೆಯನ್ನು ಹೇಳಿ.",
        category: "ಸಮಸ್ಯೆಯ ವರ್ಗವನ್ನು ಹೇಳಿ. ರಸ್ತೆ, ನೀರು ಸರಬರಾಜು, ವಿದ್ಯುತ್, ಸ್ವಚ್ಛತೆ, ತ್ಯಾಜ್ಯ ನಿರ್ವಹಣೆ, ಸಾರ್ವಜನಿಕ ಸುರಕ್ಷತೆ ಅಥವಾ ಇತರೆ ಎಂದು ಹೇಳಬಹುದು.",
        priority: "ಆದ್ಯತೆಯನ್ನು ಹೇಳಿ. ಕಡಿಮೆ, ಮಧ್ಯಮ, ಹೆಚ್ಚು ಅಥವಾ ತುರ್ತು ಎಂದು ಹೇಳಿ.",
        description: "ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ.",
        location: "ಸಮಸ್ಯೆ ನಡೆದ ಪ್ರದೇಶ ಅಥವಾ ಸ್ಥಳವನ್ನು ಹೇಳಿ.",
        done: "ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಫಾರ್ಮ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ. ನಕ್ಷೆಯಲ್ಲಿ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ ದೃಢೀಕರಿಸಿ. ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ನೀವೇ ಸಲ್ಲಿಸಿ.",
        unsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ವಿವರಗಳನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ.",
        denied: "ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ವಿವರಗಳನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ.",
        listening: "ಕೇಳಲಾಗುತ್ತಿದೆ...",
        stopped: "ಧ್ವನಿ ಸಹಾಯಕವನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ."
    },
    hi: {
        start: "आइए सामुदायिक समस्या की रिपोर्ट करें। मैं आपसे कुछ सवाल पूछूँगा।",
        title: "सबसे पहले शिकायत का शीर्षक बताइए।",
        category: "समस्या की श्रेणी बताइए: सड़क, पानी की आपूर्ति, बिजली, स्वच्छता, कचरा प्रबंधन, सार्वजनिक सुरक्षा या अन्य।",
        priority: "प्राथमिकता बताइए: कम, मध्यम, उच्च या तत्काल।",
        description: "कृपया समस्या का वर्णन करें।",
        location: "समस्या वाले क्षेत्र या स्थान का नाम बताइए।",
        done: "आपके जवाब फ़ॉर्म में जोड़ दिए गए हैं। कृपया नक्शे पर स्थान चुनकर पुष्टि करें, विवरण जाँचें और स्वयं शिकायत जमा करें।",
        unsupported: "इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है। कृपया विवरण स्वयं भरें।",
        denied: "माइक्रोफ़ोन की अनुमति नहीं मिली। अनुमति दें या विवरण स्वयं भरें।",
        listening: "सुन रहा है...",
        stopped: "वॉइस सहायक बंद कर दिया गया है।"
    },
    te: {
        start: "మన సమాజ సమస్యను నివేదిద్దాం. నేను కొన్ని ప్రశ్నలు అడుగుతాను.",
        title: "మొదట ఫిర్యాదు శీర్షిక చెప్పండి.",
        category: "సమస్య వర్గాన్ని చెప్పండి: రోడ్లు, నీటి సరఫరా, విద్యుత్, పారిశుధ్యం, వ్యర్థాల నిర్వహణ, ప్రజా భద్రత లేదా ఇతర.",
        priority: "ప్రాధాన్యత చెప్పండి: తక్కువ, మధ్యస్థం, ఎక్కువ లేదా అత్యవసరం.",
        description: "సమస్యను వివరించండి.",
        location: "సమస్య జరిగిన ప్రాంతం లేదా ప్రదేశం చెప్పండి.",
        done: "మీ సమాధానాలు ఫారమ్‌లో చేర్చబడ్డాయి. మ్యాప్‌లో ప్రదేశాన్ని ఎంచుకుని నిర్ధారించండి. వివరాలను పరిశీలించి మీరే సమర్పించండి.",
        unsupported: "ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు. వివరాలను చేతితో నమోదు చేయండి.",
        denied: "మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. అనుమతి ఇవ్వండి లేదా వివరాలను చేతితో నమోదు చేయండి.",
        listening: "వింటున్నాను...",
        stopped: "వాయిస్ సహాయకం ఆపబడింది."
    },
    ta: {
        start: "சமூகப் பிரச்சினையைப் புகாரளிப்போம். நான் சில கேள்விகளைக் கேட்கிறேன்.",
        title: "முதலில் புகாரின் தலைப்பைக் கூறுங்கள்.",
        category: "பிரச்சினையின் வகையைக் கூறுங்கள்: சாலை, நீர் வழங்கல், மின்சாரம், சுகாதாரம், கழிவு மேலாண்மை, பொது பாதுகாப்பு அல்லது மற்றவை.",
        priority: "முன்னுரிமையைக் கூறுங்கள்: குறைவு, நடுத்தரம், அதிகம் அல்லது அவசரம்.",
        description: "பிரச்சினையை விவரிக்கவும்.",
        location: "பிரச்சினை ஏற்பட்ட பகுதி அல்லது இடத்தைக் கூறுங்கள்.",
        done: "உங்கள் பதில்கள் படிவத்தில் சேர்க்கப்பட்டுள்ளன. வரைபடத்தில் இடத்தைத் தேர்ந்தெடுத்து உறுதிப்படுத்தவும். விவரங்களைச் சரிபார்த்து நீங்களே சமர்ப்பிக்கவும்.",
        unsupported: "இந்த உலாவியில் குரல் அடையாளம் காணுதல் இல்லை. விவரங்களை கைமுறையாக உள்ளிடவும்.",
        denied: "மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. அனுமதி வழங்கவும் அல்லது விவரங்களை கைமுறையாக உள்ளிடவும்.",
        listening: "கேட்கிறது...",
        stopped: "குரல் உதவியாளர் நிறுத்தப்பட்டது."
    },
    ml: {
        start: "നമുക്ക് ഒരു സാമൂഹിക പ്രശ്നം റിപ്പോർട്ട് ചെയ്യാം. ഞാൻ കുറച്ച് ചോദ്യങ്ങൾ ചോദിക്കും.",
        title: "ആദ്യം പരാതിയുടെ തലക്കെട്ട് പറയൂ.",
        category: "പ്രശ്നത്തിന്റെ വിഭാഗം പറയൂ: റോഡുകൾ, ജലവിതരണം, വൈദ്യുതി, ശുചിത്വം, മാലിന്യസംസ്കരണം, പൊതുസുരക്ഷ അല്ലെങ്കിൽ മറ്റുള്ളവ.",
        priority: "മുൻഗണന പറയൂ: കുറഞ്ഞത്, ഇടത്തരം, ഉയർന്നത് അല്ലെങ്കിൽ അടിയന്തിരം.",
        description: "പ്രശ്നം വിശദീകരിക്കൂ.",
        location: "പ്രശ്നം ഉണ്ടായ പ്രദേശമോ സ്ഥലമോ പറയൂ.",
        done: "നിങ്ങളുടെ മറുപടികൾ ഫോമിൽ ചേർത്തു. മാപ്പിൽ സ്ഥലം തിരഞ്ഞെടുത്ത് സ്ഥിരീകരിക്കുക. വിവരങ്ങൾ പരിശോധിച്ച് നിങ്ങൾ തന്നെ സമർപ്പിക്കുക.",
        unsupported: "ഈ ബ്രൗസറിൽ ശബ്ദ തിരിച്ചറിയൽ ലഭ്യമല്ല. വിവരങ്ങൾ കൈകൊണ്ട് നൽകുക.",
        denied: "മൈക്രോഫോൺ അനുമതി ലഭിച്ചില്ല. അനുമതി നൽകുക അല്ലെങ്കിൽ വിവരങ്ങൾ കൈകൊണ്ട് നൽകുക.",
        listening: "കേൾക്കുന്നു...",
        stopped: "ശബ്ദ സഹായി നിർത്തി."
    }
};

/* -------------------- GENERAL HELPERS -------------------- */

function currentLanguage() {
    const selected =
        $("#languageSelect")?.value ||
        localStorage.getItem("civicconnect-language") ||
        localStorage.getItem("civicconnect_language") ||
        "en";

    return LANGUAGES[selected] ? selected : "en";
}

function voiceMessage(key) {
    return VOICE_TEXT[currentLanguage()]?.[key] || VOICE_TEXT.en[key];
}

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
        ? String(value)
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

    return `<span class="status-badge status-${escapeHTML(css)}">
        ${escapeHTML(value)}
    </span>`;
}

function priorityBadge(priority) {
    const value = priority || "Medium";
    const css = String(value).toLowerCase();

    return `<span class="priority-badge priority-${escapeHTML(css)}">
        ${escapeHTML(value)}
    </span>`;
}

function jsonBody(data) {
    return JSON.stringify(data);
}

function getIssueId(issue) {
    return issue?.id ?? issue?.issue_id ?? "";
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
    username = String(username || "").trim();

    if (!username) {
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
                username,
                password,
                role
            })
        });

        currentUser = result.username || username;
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
    stopVoiceInput();

    try {
        await apiRequest("/logout", { method: "POST" });
    } catch (error) {
        console.error("Logout:", error);
    }

    currentUser = null;
    currentRole = "citizen";
    issues = [];
    notifications = [];

    clearInterval(notificationTimer);
    clearInterval(complaintRefreshTimer);

    notificationTimer = null;
    complaintRefreshTimer = null;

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

    if (page === "analytics" && isAdmin()) {
        loadAnalytics();
    }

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
    bindComplaintRefresh();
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

async function refreshIssuesQuietly() {
    if (!currentUser || document.hidden) return;

    try {
        const result = await apiRequest("/issues");

        issues = getArray(result);

        updateComplaintCounts();
        renderIssues();
        renderRecentIssues();
        refreshMapMarkers();
        renderDepartmentSummary();
    } catch (error) {
        console.warn("Background complaint refresh failed:", error);

        if (error.status === 401 || error.status === 403) {
            clearInterval(complaintRefreshTimer);
            complaintRefreshTimer = null;
        }
    }
}

function bindComplaintRefresh() {
    clearInterval(complaintRefreshTimer);

    complaintRefreshTimer = setInterval(
        refreshIssuesQuietly,
        20000
    );

    document.removeEventListener(
        "visibilitychange",
        handleComplaintVisibility
    );

    window.removeEventListener(
        "focus",
        refreshIssuesQuietly
    );

    document.addEventListener(
        "visibilitychange",
        handleComplaintVisibility
    );

    window.addEventListener(
        "focus",
        refreshIssuesQuietly
    );
}

function handleComplaintVisibility() {
    if (!document.hidden) refreshIssuesQuietly();
}

/* -------------------- COMPLAINT FILTERING -------------------- */

function getFilteredIssues() {
    const search =
        ($("#complaintSearch")?.value || "").toLowerCase().trim();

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
        body.innerHTML =
            `<tr><td colspan="9">No complaints found.</td></tr>`;
        return;
    }

    body.innerHTML = filtered.map(issue => {
        const id = getIssueId(issue);

        return `
            <tr>
                <td>${escapeHTML(issue.complaint_id || id)}</td>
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
                        data-action="view" data-id="${escapeHTML(id)}">View</button>

                    ${isAdmin() ? `
                        <button class="btn-small"
                            data-action="status" data-id="${escapeHTML(id)}">Update</button>
                        <button class="btn-small btn-danger"
                            data-action="delete" data-id="${escapeHTML(id)}">Delete</button>
                    ` : `
                        <button class="btn-small"
                            data-action="timeline" data-id="${escapeHTML(id)}">Timeline</button>
                    `}
                </td>
            </tr>
        `;
    }).join("");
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

    body.innerHTML = recent.map(issue => {
        const id = getIssueId(issue);

        return `
            <tr>
                <td>${escapeHTML(issue.complaint_id || id)}</td>
                <td>${escapeHTML(issue.title)}</td>
                <td>${escapeHTML(issue.category)}</td>
                <td>${priorityBadge(issue.priority)}</td>
                <td>${statusBadge(issue.status)}</td>
                <td>${formatDate(issue.created_at)}</td>
                <td>
                    <button class="btn-small"
                        data-action="view" data-id="${escapeHTML(id)}">View</button>
                </td>
            </tr>
        `;
    }).join("");
}

/* -------------------- VIEW COMPLAINT -------------------- */

async function viewIssue(id) {
    const issue = issues.find(
        item => String(getIssueId(item)) === String(id)
    );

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
        <p><strong>Reporter:</strong> ${escapeHTML(issue.reporter_name || "—")}</p>
        <p><strong>Category:</strong> ${escapeHTML(issue.category || "—")}</p>
        <p><strong>Priority:</strong> ${escapeHTML(issue.priority || "—")}</p>
        <p><strong>Location:</strong> ${escapeHTML(issue.location || "—")}</p>
        <p><strong>Status:</strong> ${statusBadge(issue.status)}</p>
        <p><strong>Department:</strong> ${escapeHTML(issue.department || "—")}</p>
        <p><strong>Description:</strong> ${escapeHTML(issue.description || "—")}</p>
        <p><strong>Submitted:</strong> ${formatDate(issue.created_at)}</p>
    `;

    modal.classList.add("active");
    setVisible(modal, true);
}

async function loadTimeline(id) {
    try {
        const result = await apiRequest(`/issues/${encodeURIComponent(id)}/timeline`);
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
        await apiRequest(`/issues/${encodeURIComponent(id)}`, {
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

    if (!confirm("Are you sure you want to delete this complaint?")) {
        return;
    }

    try {
        await apiRequest(`/issues/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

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

    const title = $("#issueTitle")?.value.trim() || "";
    const category = $("#issueCategory")?.value || "";
    const priority = $("#issuePriority")?.value || "";
    const description = $("#issueDescription")?.value.trim() || "";

    const location = selectedLocation ||
        $("#selectedLocation")?.value.trim() || "";

    if (!title || !category || !priority || !description || !location) {
        showMessage(
            "Please complete all fields and confirm the map location.",
            "error"
        );
        return;
    }

    if (
        selectedLatitude === null ||
        selectedLongitude === null ||
        !confirmedLocation
    ) {
        showMessage(
            "Please confirm your location on the map first.",
            "error"
        );
        return;
    }

    const payload = {
        title,
        category,
        priority,
        description,
        location,
        latitude: selectedLatitude,
        longitude: selectedLongitude
    };

    try {
        const result = await apiRequest("/issues", {
            method: "POST",
            body: jsonBody(payload)
        });

        showMessage(result.message || "Complaint submitted.", "success");

        form.reset();
        resetSelectedLocation();
        stopVoiceInput();
        closeComplaintModal();

        await loadIssues();
        await loadCitizenDashboard();

        navigateTo("complaints");
    } catch (error) {
        if (error.status === 409 && error.data?.duplicate) {
            const existing = error.data.existing_complaint || {};

            const confirmed = confirm(
                `${error.data.message}\n\n` +
                `Existing complaint: ${existing.complaint_id || existing.id || "Unknown"}\n` +
                "Do you still want to submit?"
            );

            if (!confirmed) return;

            try {
                const retry = await apiRequest("/issues", {
                    method: "POST",
                    body: jsonBody({
                        ...payload,
                        confirm_duplicate: true
                    })
                });

                showMessage(
                    retry.message || "Complaint submitted.",
                    "success"
                );

                form.reset();
                resetSelectedLocation();
                closeComplaintModal();

                await loadIssues();
                await loadCitizenDashboard();

                navigateTo("complaints");
            } catch (retryError) {
                showMessage(retryError.message, "error");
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

    $("#complaintForm")?.reset();
    resetSelectedLocation();

    setTimeout(() => {
        initializeLocationMap();
        locationMap?.invalidateSize();
    }, 250);
}

function closeComplaintModal() {
    setVisible($("#complaintModal"), false);
    $("#complaintModal")?.classList.remove("active");
    stopVoiceInput();
}

function resetSelectedLocation() {
    selectedLatitude = null;
    selectedLongitude = null;
    selectedLocation = "";
    confirmedLocation = false;

    setValue("#selectedLocation", "");
    setValue("#locationSearchInput", "");

    setText(
        "#locationMessage",
        "Search for a location or select a point on the map."
    );

    if (locationMarker && locationMap) {
        locationMap.removeLayer(locationMarker);
        locationMarker = null;
    }

    const suggestions = $("#locationSuggestions");

    if (suggestions) {
        suggestions.innerHTML = "";
        suggestions.style.display = "none";
    }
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

    if (!canvas || typeof Chart === "undefined") {
        return previous;
    }

    if (previous) {
        previous.destroy();
    }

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

/* -------------------- MAP INITIALIZATION -------------------- */

function createMap(elementId, view = DEFAULT_MAP_CENTER, zoom = 12) {
    const element = document.getElementById(elementId);

    if (!element || typeof L === "undefined") return null;

    if (element._leaflet_id) {
        return null;
    }

    const map = L.map(element).setView(view, zoom);

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors",
            maxZoom: 19
        }
    ).addTo(map);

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
        locationMap?.invalidateSize();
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

    setTimeout(() => locationMap?.invalidateSize(), 250);
}

/* -------------------- COMPLAINT MAP MARKERS -------------------- */

function clearIssueMarkers(map, markerArray) {
    if (!map) return;

    markerArray.forEach(marker => {
        if (map.hasLayer(marker)) {
            map.removeLayer(marker);
        }
    });

    markerArray.length = 0;
}

function getStatusColor(status) {
    const value = String(status || "").toLowerCase();

    if (value === "resolved") return "#16a34a";
    if (value === "in progress") return "#f59e0b";

    return "#dc2626";
}

function createIssueMarker(map, issue, markerArray) {
    const latitude = Number(issue.latitude);
    const longitude = Number(issue.longitude);

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
    ) {
        return;
    }

    const marker = L.circleMarker(
        [latitude, longitude],
        {
            radius: 8,
            color: getStatusColor(issue.status),
            fillColor: getStatusColor(issue.status),
            fillOpacity: 0.85,
            weight: 2
        }
    );

    marker.bindPopup(`
        <div>
            <strong>${escapeHTML(issue.title || "Community issue")}</strong>
            <p>${escapeHTML(issue.category || "")}</p>
            <p>${escapeHTML(issue.location || "")}</p>
            <p>Status: ${escapeHTML(issue.status || "Open")}</p>
            <p>Tracking ID: ${escapeHTML(issue.complaint_id || issue.id || "")}</p>
        </div>
    `);

    marker.addTo(map);
    markerArray.push(marker);
}

function refreshMapMarkers() {
    if (typeof L === "undefined") return;

    if (mainMap) {
        clearIssueMarkers(mainMap, mainMarkers);

        issues.forEach(issue => {
            createIssueMarker(mainMap, issue, mainMarkers);
        });
    }

    if (fullMap) {
        clearIssueMarkers(fullMap, fullMarkers);

        issues.forEach(issue => {
            createIssueMarker(fullMap, issue, fullMarkers);
        });
    }
}

/* -------------------- LOCATION SELECTION -------------------- */

function selectLocation(latitude, longitude) {
    latitude = Number(latitude);
    longitude = Number(longitude);

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
    ) {
        showMessage("Invalid map coordinates.", "error");
        return;
    }

    selectedLatitude = latitude;
    selectedLongitude = longitude;
    confirmedLocation = false;

    if (locationMarker) {
        locationMarker.setLatLng([latitude, longitude]);
    } else if (locationMap) {
        locationMarker = L.marker(
            [latitude, longitude],
            { draggable: true }
        ).addTo(locationMap);

        locationMarker.on("dragend", event => {
            const position = event.target.getLatLng();

            selectLocation(
                position.lat,
                position.lng
            );
        });
    }

    locationMarker
        ?.bindPopup("Selected complaint location")
        .openPopup();

    locationMap?.setView([latitude, longitude], 16);

    reverseGeocode(latitude, longitude);
}

async function reverseGeocode(latitude, longitude) {
    try {
        const result = await apiRequest(
            `/reverse-geocode?lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}`
        );

        selectedLocation = result.display_name ||
            `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

        setValue("#locationSearchInput", selectedLocation);

        setText(
            "#locationMessage",
            "Location selected. Click Confirm Map Location."
        );
    } catch (error) {
        selectedLocation =
            `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

        setValue("#locationSearchInput", selectedLocation);

        setText(
            "#locationMessage",
            "Map point selected. Please confirm this location."
        );
    }
}

function confirmMapLocation() {
    if (
        selectedLatitude === null ||
        selectedLongitude === null ||
        !selectedLocation
    ) {
        showMessage(
            "Select a location on the map or search first.",
            "error"
        );
        return;
    }

    confirmedLocation = true;

    setValue("#selectedLocation", selectedLocation);

    setText(
        "#locationMessage",
        "Location confirmed successfully."
    );

    showMessage("Map location confirmed.", "success");
}

/* -------------------- GPS -------------------- */

function getCurrentLocation(targetMap = "location") {
    if (!navigator.geolocation) {
        showMessage(
            "Geolocation is not supported by this browser.",
            "error"
        );
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            if (targetMap === "location") {
                initializeLocationMap();

                locationMap?.setView(
                    [latitude, longitude],
                    16
                );

                selectLocation(latitude, longitude);
            } else {
                initializeMaps();

                const map = targetMap === "main"
                    ? mainMap
                    : fullMap;

                map?.setView(
                    [latitude, longitude],
                    16
                );

                if (map) {
                    gpsMarkers.forEach(marker => {
                        if (map.hasLayer(marker)) {
                            map.removeLayer(marker);
                        }
                    });

                    gpsMarkers = [];

                    const marker = L.marker(
                        [latitude, longitude]
                    ).addTo(map);

                    marker.bindPopup("Your current location").openPopup();
                    gpsMarkers.push(marker);
                }
            }

            showMessage("Current location selected.", "success");
        },
        error => {
            const message = error.code === 1
                ? "Location permission denied. Allow location access in your browser."
                : error.code === 2
                    ? "Your current location is unavailable."
                    : "Location request timed out. Please try again.";

            showMessage(message, "error");
        },
        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 10000
        }
    );
}

/* -------------------- LOCATION AUTOCOMPLETE -------------------- */

function setupLocationAutocomplete() {
    const input = $("#locationSearchInput");

    if (!input || input.dataset.autocompleteBound === "true") {
        return;
    }

    input.dataset.autocompleteBound = "true";

    let panel = $("#locationSuggestions");

    if (!panel) {
        panel = document.createElement("div");
        panel.id = "locationSuggestions";
        panel.setAttribute("role", "listbox");

        panel.style.cssText = `
            display:none;
            width:100%;
            max-height:230px;
            overflow-y:auto;
            margin-top:5px;
            background:#fff;
            border:1px solid #dce2ed;
            border-radius:10px;
            box-shadow:0 8px 24px rgba(16,27,53,.12);
            position:relative;
            z-index:10050;
        `;

        input.insertAdjacentElement("afterend", panel);
    }

    input.addEventListener("input", () => {
        clearTimeout(locationSuggestTimer);

        const query = input.value.trim();

        if (query.length < 3) {
            panel.innerHTML = "";
            panel.style.display = "none";
            return;
        }

        locationSuggestTimer = setTimeout(() => {
            fetchLocationSuggestions(query);
        }, 500);
    });

    input.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            panel.style.display = "none";
        }

        if (event.key === "Enter") {
            event.preventDefault();
            panel.style.display = "none";

            searchMapLocation(
                input.value,
                "location"
            );
        }
    });

    document.addEventListener("click", event => {
        if (
            event.target !== input &&
            !panel.contains(event.target)
        ) {
            panel.style.display = "none";
        }
    });
}

async function fetchLocationSuggestions(query) {
    const panel = $("#locationSuggestions");
    if (!panel) return;

    query = String(query || "").trim();

    if (query.length < 3) {
        panel.style.display = "none";
        return;
    }

    const sequence = ++locationSearchSequence;

    panel.innerHTML = "<div style='padding:12px'>Searching...</div>";
    panel.style.display = "block";

    try {
        const results = await apiRequest(
            `/geocode?q=${encodeURIComponent(query)}`
        );

        if (sequence !== locationSearchSequence) return;

        lastLocationSuggestions = Array.isArray(results)
            ? results
            : (results.results || []);

        panel.innerHTML = "";

        if (!lastLocationSuggestions.length) {
            panel.innerHTML =
                "<div style='padding:12px'>No locations found.</div>";
            return;
        }

        lastLocationSuggestions.forEach((place, index) => {
            const item = document.createElement("button");

            item.type = "button";
            item.textContent =
                place.display_name || place.name || "Unknown location";

            item.style.cssText = `
                display:block;
                width:100%;
                padding:12px;
                border:0;
                border-bottom:1px solid #eee;
                background:#fff;
                color:#17233c;
                text-align:left;
                cursor:pointer;
            `;

            item.addEventListener("click", () => {
                chooseLocationResult(
                    lastLocationSuggestions[index]
                );

                panel.style.display = "none";
            });

            panel.appendChild(item);
        });
    } catch (error) {
        if (sequence !== locationSearchSequence) return;

        console.error("Location search error:", error);

        panel.innerHTML =
            "<div style='padding:12px'>Unable to search. Try again.</div>";
    }
}

function chooseLocationResult(result) {
    if (!result) return;

    const latitude = Number(result.lat);
    const longitude = Number(result.lon);

    if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude)
    ) {
        showMessage(
            "The selected location has invalid coordinates.",
            "error"
        );
        return;
    }

    selectedLatitude = latitude;
    selectedLongitude = longitude;

    selectedLocation =
        result.display_name || result.name || "";

    confirmedLocation = false;

    setValue("#locationSearchInput", selectedLocation);
    setValue("#selectedLocation", "");

    setText(
        "#locationMessage",
        "Location found. Review the marker and confirm it."
    );

    initializeLocationMap();

    if (!locationMap) return;

    locationMap.setView(
        [latitude, longitude],
        16
    );

    if (locationMarker) {
        locationMarker.setLatLng([latitude, longitude]);
    } else {
        locationMarker = L.marker(
            [latitude, longitude],
            { draggable: true }
        ).addTo(locationMap);

        locationMarker.on("dragend", event => {
            const position = event.target.getLatLng();

            selectLocation(
                position.lat,
                position.lng
            );
        });
    }

    locationMarker
        .bindPopup("Selected complaint location")
        .openPopup();
}

/* -------------------- MAP SEARCH -------------------- */

async function searchMapLocation(query, targetMap = "location") {
    const search = String(query || "").trim();

    if (search.length < 3) {
        showMessage(
            "Enter at least 3 characters to search.",
            "error"
        );
        return;
    }

    try {
        const results = await apiRequest(
            `/geocode?q=${encodeURIComponent(search)}`
        );

        const places = Array.isArray(results)
            ? results
            : (results.results || []);

        if (!places.length) {
            showMessage("No matching location found.", "error");
            return;
        }

        const place = places[0];
        const latitude = Number(place.lat);
        const longitude = Number(place.lon);

        if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude)
        ) {
            showMessage(
                "The selected location has invalid coordinates.",
                "error"
            );
            return;
        }

        if (targetMap === "location") {
            chooseLocationResult(place);

            setValue(
                "#locationSearchInput",
                place.display_name || place.name || search
            );
        } else {
            initializeMaps();

            const map = targetMap === "main"
                ? mainMap
                : fullMap;

            if (!map) {
                showMessage("Map is not available.", "error");
                return;
            }

            map.setView(
                [latitude, longitude],
                16
            );

            gpsMarkers.forEach(marker => {
                if (map.hasLayer(marker)) {
                    map.removeLayer(marker);
                }
            });

            gpsMarkers = [];

            const marker = L.marker(
                [latitude, longitude]
            ).addTo(map);

            marker.bindPopup(
                escapeHTML(
                    place.display_name || place.name || search
                )
            ).openPopup();

            gpsMarkers.push(marker);
        }
    } catch (error) {
        showMessage(
            "Location search failed: " + error.message,
            "error"
        );
    }
}

/* -------------------- PUBLIC TRACKING -------------------- */

async function trackComplaint(id) {
    id = String(id || "").trim();

    if (!id) {
        showMessage("Enter a tracking ID.", "error");
        return;
    }

    try {
        const result = await apiRequest(
            `/track/${encodeURIComponent(id)}`
        );

        const issue = result.issue;
        const container = $("#trackingResult");

        if (!issue || !container) {
            showMessage("Tracking information was not found.", "error");
            return;
        }

        container.innerHTML = `
            <div class="tracking-card">
                <h3>${escapeHTML(issue.title)}</h3>
                <p><strong>Tracking ID:</strong> ${escapeHTML(issue.complaint_id || id)}</p>
                <p><strong>Category:</strong> ${escapeHTML(issue.category)}</p>
                <p><strong>Location:</strong> ${escapeHTML(issue.location)}</p>
                <p><strong>Status:</strong> ${statusBadge(issue.status)}</p>
                <p><strong>Department:</strong> ${escapeHTML(issue.department || "—")}</p>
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
        const result = await apiRequest(
            `/issues/${encodeURIComponent(id)}/escalate`,
            {
                method: "POST",
                body: jsonBody({ note })
            }
        );

        showMessage(
            result.message || "Complaint escalated.",
            "success"
        );

        await loadIssues();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

async function reopenIssue(id) {
    const note = prompt("Why should this complaint be reopened?");

    if (note === null) return;

    try {
        const result = await apiRequest(
            `/issues/${encodeURIComponent(id)}/reopen`,
            {
                method: "POST",
                body: jsonBody({ note })
            }
        );

        showMessage(
            result.message || "Complaint reopened.",
            "success"
        );

        await loadIssues();
    } catch (error) {
        showMessage(error.message, "error");
    }
}

/* -------------------- FEEDBACK -------------------- */

async function submitFeedback(id, rating, comment) {
    try {
        const result = await apiRequest(
            `/issues/${encodeURIComponent(id)}/feedback`,
            {
                method: "POST",
                body: jsonBody({
                    rating,
                    comment
                })
            }
        );

        showMessage(
            result.message || "Feedback submitted.",
            "success"
        );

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

        if (dot) {
            setVisible(dot, count > 0);
        }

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
                    data-id="${escapeHTML(item.id)}">Mark as read</button>
            ` : ""}
        </div>
    `).join("");
}

async function markNotificationRead(id) {
    try {
        await apiRequest(
            `/notifications/${encodeURIComponent(id)}/read`,
            { method: "POST" }
        );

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

        showMessage(
            "All notifications marked as read.",
            "success"
        );
    } catch (error) {
        showMessage(error.message, "error");
    }
}

function bindNotificationPolling() {
    clearInterval(notificationTimer);

    notificationTimer = setInterval(() => {
        if (currentUser && !document.hidden) {
            loadNotifications();
        }
    }, 30000);
}

/* -------------------- DRAFTS -------------------- */

async function saveDraft() {
    const form = $("#complaintForm");
    if (!form) return;

    const draft = Object.fromEntries(
        new FormData(form).entries()
    );

    delete draft.before_photo;
    delete draft.after_photo;
    delete draft.photo;

    draft.selected_location = selectedLocation;
    draft.latitude = selectedLatitude;
    draft.longitude = selectedLongitude;
    draft.location_confirmed = confirmedLocation;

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

        if (
            !Number.isInteger(choice) ||
            choice < 1 ||
            choice > drafts.length
        ) {
            return;
        }

        const selectedDraft = drafts[choice - 1].draft || {};
        const form = $("#complaintForm");

        openComplaintModal();

        Object.entries(selectedDraft).forEach(([key, value]) => {
            if ([
                "before_photo",
                "after_photo",
                "photo",
                "selected_location",
                "latitude",
                "longitude",
                "location_confirmed"
            ].includes(key)) {
                return;
            }

            const field = form?.elements.namedItem(key);

            if (field && "value" in field) {
                field.value = value;
            }
        });

        selectedLocation = selectedDraft.selected_location || "";
        selectedLatitude = selectedDraft.latitude !== undefined &&
            selectedDraft.latitude !== null &&
            selectedDraft.latitude !== ""
            ? Number(selectedDraft.latitude)
            : null;

        selectedLongitude = selectedDraft.longitude !== undefined &&
            selectedDraft.longitude !== null &&
            selectedDraft.longitude !== ""
            ? Number(selectedDraft.longitude)
            : null;

        confirmedLocation = false;

        if (
            selectedLatitude !== null &&
            selectedLongitude !== null
        ) {
            initializeLocationMap();

            locationMap?.setView(
                [selectedLatitude, selectedLongitude],
                16
            );

            if (locationMap) {
                if (locationMarker) {
                    locationMarker.setLatLng([
                        selectedLatitude,
                        selectedLongitude
                    ]);
                } else {
                    locationMarker = L.marker(
                        [selectedLatitude, selectedLongitude],
                        { draggable: true }
                    ).addTo(locationMap);

                    locationMarker.on("dragend", event => {
                        const position = event.target.getLatLng();

                        selectLocation(
                            position.lat,
                            position.lng
                        );
                    });
                }
            }

            setValue("#locationSearchInput", selectedLocation);
            setText(
                "#locationMessage",
                "Draft location restored. Please confirm it before submitting."
            );
        }

        setValue("#selectedLocation", "");

        showMessage(
            "Draft loaded. Confirm the map location before submitting.",
            "success"
        );
    } catch (error) {
        showMessage(error.message, "error");
    }
}

async function deleteDraft(id) {
    try {
        await apiRequest(
            `/drafts/${encodeURIComponent(id)}`,
            { method: "DELETE" }
        );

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
            let message = "CSV export failed.";

            try {
                const data = await response.json();
                message = data.message || message;
            } catch (error) {
                // Keep default error message.
            }

            throw new Error(message);
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download = "CivicConnect_Complaints.csv";

        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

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

    bubble.className =
        sender === "user" ? "user-message" : "bot-message";

    bubble.textContent = message;

    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
}

async function sendChatMessage(message) {
    message = String(message || "").trim();

    if (!message) return;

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
        addChatMessage(
            "Assistant temporarily unavailable.",
            "bot"
        );
    }
}

/* -------------------- MULTILINGUAL VOICE -------------------- */

function getSpeechRecognition() {
    return window.SpeechRecognition ||
        window.webkitSpeechRecognition ||
        null;
}

function speakVoice(text) {
    if (!("speechSynthesis" in window)) {
        showMessage(text);
        return Promise.resolve();
    }

    window.speechSynthesis.cancel();

    const sequence = ++speechSequence;

    return new Promise(resolve => {
        const utterance = new SpeechSynthesisUtterance(text);

        utterance.lang = LANGUAGES[currentLanguage()].locale;
        utterance.rate = 0.9;

        const voices = window.speechSynthesis.getVoices();

        const matchingVoice = voices.find(voice =>
            voice.lang.toLowerCase() ===
            utterance.lang.toLowerCase()
        );

        if (matchingVoice) {
            utterance.voice = matchingVoice;
        }

        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();

        if (sequence !== speechSequence) {
            resolve();
            return;
        }

        window.speechSynthesis.speak(utterance);
    });
}

function setVoiceStatus(message) {
    const element = $("#voiceMessage");

    if (element) {
        element.textContent = message;
    }
}

async function startVoiceInput() {
    const Recognition = getSpeechRecognition();

    if (!Recognition) {
        setVoiceStatus(voiceMessage("unsupported"));
        showMessage(voiceMessage("unsupported"), "error");
        return;
    }

    stopVoiceInput();

    voiceAnswers = {
        title: "",
        category: "",
        priority: "",
        description: "",
        location: ""
    };

    voiceStep = 0;
    voiceActive = true;

    setVoiceStatus(voiceMessage("start"));

    await speakVoice(voiceMessage("start"));

    if (voiceActive) {
        askVoiceQuestion();
    }
}

async function askVoiceQuestion() {
    if (!voiceActive) return;

    const prompts = [
        "title",
        "category",
        "priority",
        "description",
        "location"
    ];

    if (voiceStep >= prompts.length) {
        finishVoiceAssistant();
        return;
    }

    const key = prompts[voiceStep];
    const promptText = voiceMessage(key);

    setVoiceStatus(promptText);

    await speakVoice(promptText);

    if (voiceActive) {
        listenForVoiceAnswer();
    }
}

function listenForVoiceAnswer() {
    if (!voiceActive) return;

    const Recognition = getSpeechRecognition();

    if (!Recognition) {
        stopVoiceInput();
        setVoiceStatus(voiceMessage("unsupported"));
        return;
    }

    try {
        voiceRecognition = new Recognition();

        voiceRecognition.lang = LANGUAGES[currentLanguage()].locale;
        voiceRecognition.continuous = false;
        voiceRecognition.interimResults = false;
        voiceRecognition.maxAlternatives = 1;

        setVoiceStatus(voiceMessage("listening"));

        voiceRecognition.onresult = event => {
            if (!voiceActive) return;

            const transcript =
                event.results?.[0]?.[0]?.transcript?.trim() || "";

            if (!transcript) {
                retryVoiceQuestion();
                return;
            }

            saveVoiceAnswer(transcript);
        };

        voiceRecognition.onerror = event => {
            if (!voiceActive) return;

            if (
                event.error === "not-allowed" ||
                event.error === "service-not-allowed"
            ) {
                stopVoiceInput();
                setVoiceStatus(voiceMessage("denied"));
                showMessage(voiceMessage("denied"), "error");
                return;
            }

            if (
                event.error === "no-speech" ||
                event.error === "audio-capture"
            ) {
                retryVoiceQuestion();
                return;
            }

            setVoiceStatus(
                "Voice recognition error. Please try again or type your answer."
            );

            showMessage(
                "Voice recognition error: " + event.error,
                "error"
            );
        };

        voiceRecognition.onend = () => {
            voiceRecognition = null;
        };

        voiceRecognition.start();
    } catch (error) {
        console.error("Voice recognition:", error);
        retryVoiceQuestion();
    }
}

function retryVoiceQuestion() {
    if (!voiceActive) return;

    setVoiceStatus(
        "I did not receive an answer. Please try again."
    );

    setTimeout(() => {
        if (voiceActive) {
            listenForVoiceAnswer();
        }
    }, 1000);
}

function normalizeVoiceText(value) {
    return String(value || "")
        .toLocaleLowerCase()
        .normalize("NFKC")
        .replace(/[.,!?।]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function recognizeCategory(transcript) {
    const value = normalizeVoiceText(transcript);

    const choices = [
        {
            value: "Roads",
            words: [
                "road", "roads", "pothole", "ರಸ್ತೆ", "ರಸ್ತೆಗಳು",
                "सड़क", "सड़क", "రోడ్డు", "சாலை", "റോഡ്"
            ]
        },
        {
            value: "Water Supply",
            words: [
                "water", "water supply", "leakage", "ನೀರು", "ನೀರಿನ",
                "पानी", "जल", "నీరు", "தண்ணீர்", "വെള്ളം"
            ]
        },
        {
            value: "Electricity",
            words: [
                "electricity", "power", "street light", "current",
                "ವಿದ್ಯುತ್", "बिजली", "కరెంట్", "மின்சாரம்", "വൈദ്യുതി"
            ]
        },
        {
            value: "Sanitation",
            words: [
                "sanitation", "drainage", "sewage", "ಸ್ವಚ್ಛತೆ",
                "ಸ್ವಚ್ಛ", "सफाई", "नाली", "పారిశుధ్యం",
                "சுகாதாரம்", "ശുചിത്വം"
            ]
        },
        {
            value: "Waste Management",
            words: [
                "waste", "garbage", "rubbish", "trash",
                "ತ್ಯಾಜ್ಯ", "ಕಸ", "कचरा", "వ్యర్థాలు",
                "கழிவு", "മാലിന്യം"
            ]
        },
        {
            value: "Public Safety",
            words: [
                "safety", "public safety", "danger",
                "ಸುರಕ್ಷತೆ", "ಸಾರ್ವಜನಿಕ ಸುರಕ್ಷತೆ",
                "सुरक्षा", "భద్రత", "பாதுகாப்பு", "സുരക്ഷ"
            ]
        }
    ];

    for (const choice of choices) {
        if (
            choice.words.some(word =>
                value.includes(normalizeVoiceText(word))
            )
        ) {
            return choice.value;
        }
    }

    const otherWords = [
        "other",
        "ಇತರೆ",
        "अन्य",
        "ఇతర",
        "மற்றவை",
        "മറ്റുള്ളവ"
    ];

    if (
        otherWords.some(word =>
            value.includes(normalizeVoiceText(word))
        )
    ) {
        return "Other";
    }

    return null;
}

function recognizePriority(transcript) {
    const value = normalizeVoiceText(transcript);

    const groups = [
        {
            value: "Urgent",
            words: [
                "urgent", "emergency", "ತುರ್ತು", "ತಕ್ಷಣ",
                "अत्यावश्यक", "तत्काल", "అత్యవసరం",
                "அவசரம்", "അടിയന്തിരം"
            ]
        },
        {
            value: "High",
            words: [
                "high", "ಹೆಚ್ಚು", "ಅಧಿಕ", "उच्च",
                "అధికం", "அதிகம்", "ഉയർന്നത്"
            ]
        },
        {
            value: "Medium",
            words: [
                "medium", "ಮಧ್ಯಮ", "मध्यम",
                "మధ్యస్థం", "நடுத்தரம்", "ഇടത്തരം"
            ]
        },
        {
            value: "Low",
            words: [
                "low", "ಕಡಿಮೆ", "कम", "తక్కువ",
                "குறைவு", "കുറഞ്ഞത്"
            ]
        }
    ];

    for (const group of groups) {
        if (
            group.words.some(word =>
                value.includes(normalizeVoiceText(word))
            )
        ) {
            return group.value;
        }
    }

    return null;
}

async function saveVoiceAnswer(transcript) {
    const keys = [
        "title",
        "category",
        "priority",
        "description",
        "location"
    ];

    const key = keys[voiceStep];
    let answer = transcript;

    if (key === "category") {
        answer = recognizeCategory(transcript);

        if (!answer) {
            setVoiceStatus(
                "I could not identify that category. Please say the category again."
            );

            await speakVoice(
                "Please repeat the category, or say Other."
            );

            if (voiceActive) listenForVoiceAnswer();
            return;
        }

        setValue("#issueCategory", answer);
    }

    if (key === "priority") {
        answer = recognizePriority(transcript);

        if (!answer) {
            setVoiceStatus(
                "I could not identify that priority. Please say Low, Medium, High, or Urgent."
            );

            await speakVoice("Please repeat the priority.");

            if (voiceActive) listenForVoiceAnswer();
            return;
        }

        setValue("#issuePriority", answer);
    }

    if (key === "title") {
        setValue("#issueTitle", answer);
    }

    if (key === "description") {
        setValue("#issueDescription", answer);
    }

    if (key === "location") {
        setValue("#locationSearchInput", answer);

        selectedLocation = "";
        confirmedLocation = false;

        selectedLatitude = null;
        selectedLongitude = null;

        setValue("#selectedLocation", "");
    }

    voiceAnswers[key] = answer;
    voiceStep += 1;

    if (key === "location") {
        finishVoiceAssistant();
        return;
    }

    setVoiceStatus("Answer recorded.");

    setTimeout(() => {
        if (voiceActive) askVoiceQuestion();
    }, 500);
}

async function finishVoiceAssistant() {
    voiceActive = false;

    try {
        voiceRecognition?.stop();
    } catch (error) {
        // Recognition may already have stopped.
    }

    voiceRecognition = null;

    const message = voiceMessage("done");

    setVoiceStatus(message);
    speakVoice(message);

    const location = voiceAnswers.location;

    if (location) {
        searchMapLocation(location, "location");
    }

    showMessage(
        "Voice details added. Please confirm the map location and review the form."
    );
}

function stopVoiceInput() {
    voiceActive = false;
    speechSequence++;

    if (voiceRecognition) {
        try {
            voiceRecognition.stop();
        } catch (error) {
            // Recognition may already have stopped.
        }
    }

    voiceRecognition = null;

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }

    setVoiceStatus(voiceMessage("stopped"));
}

/* -------------------- CONTACT -------------------- */

async function submitContact(event) {
    event.preventDefault();

    const form = $("#contactForm");
    if (!form) return;

    const data = Object.fromEntries(
        new FormData(form).entries()
    );

    data.name = $("#contactName")?.value || "";
    data.email = $("#contactEmail")?.value || "";
    data.subject = $("#contactSubject")?.value || "";
    data.message = $("#contactMessage")?.value || "";

    try {
        const result = await apiRequest("/contact", {
            method: "POST",
            body: jsonBody(data)
        });

        setText(
            "#contactFeedback",
            result.message || "Message sent."
        );

        form.reset();

        showMessage(
            "Message sent successfully.",
            "success"
        );
    } catch (error) {
        setText("#contactFeedback", error.message);
        showMessage(error.message, "error");
    }
}

/* -------------------- LANGUAGE -------------------- */

function applyLanguage(language) {
    if (!LANGUAGES[language]) {
        language = "en";
    }

    localStorage.setItem("civicconnect-language", language);
    localStorage.setItem("civicconnect_language", language);

    setValue("#languageSelect", language);
    setValue("#settingsLanguageSelect", language);

    document.documentElement.lang = language;

    if (typeof window.ccApplyLanguage === "function") {
        window.ccApplyLanguage(language);
    } else if (typeof window.ccTranslateStatic === "function") {
        window.ccTranslateStatic(language);
    }

    if (voiceActive) {
        stopVoiceInput();

        showMessage(
            "Language changed. Start voice reporting again."
        );
    }
}

function initializeLanguage() {
    const stored =
        localStorage.getItem("civicconnect-language") ||
        localStorage.getItem("civicconnect_language") ||
        "en";

    const language = LANGUAGES[stored] ? stored : "en";

    setValue("#languageSelect", language);
    setValue("#settingsLanguageSelect", language);

    document.documentElement.lang = language;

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
        .forEach(button => {
            button.addEventListener("click", logout);
        });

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

    $("#addComplaintButton")?.addEventListener(
        "click",
        openComplaintModal
    );

    $("#newIssueButton")?.addEventListener(
        "click",
        openComplaintModal
    );

    $("#closeComplaintModal")?.addEventListener(
        "click",
        closeComplaintModal
    );

    $("#closeModalButton")?.addEventListener(
        "click",
        closeComplaintModal
    );

    $("#complaintForm")?.addEventListener(
        "submit",
        submitComplaint
    );

    /* Complaint filters */

    $("#complaintSearch")?.addEventListener(
        "input",
        renderIssues
    );

    $("#statusFilter")?.addEventListener(
        "change",
        renderIssues
    );

    $("#categoryFilter")?.addEventListener(
        "change",
        renderIssues
    );

    /* Map searches */

    $("#mapSearchButton")?.addEventListener("click", () => {
        searchMapLocation(
            $("#mapSearchInput")?.value || "",
            "full"
        );
    });

    $("#mapSearchInput")?.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();

            searchMapLocation(
                event.target.value,
                "full"
            );
        }
    });

    $("#locationSearchButton")?.addEventListener("click", () => {
        searchMapLocation(
            $("#locationSearchInput")?.value || "",
            "location"
        );
    });

    $("#gpsButton")?.addEventListener("click", () => {
        getCurrentLocation("full");
    });

    $("#modalGpsButton")?.addEventListener("click", () => {
        getCurrentLocation("location");
    });

    $("#confirmLocationButton")?.addEventListener(
        "click",
        confirmMapLocation
    );

    setupLocationAutocomplete();

    /* Tracking */

    $("#trackingForm")?.addEventListener("submit", event => {
        event.preventDefault();

        trackComplaint(
            $("#trackingIdInput")?.value || ""
        );
    });

    /* Refresh */

    $("#refreshButton")?.addEventListener(
        "click",
        loadDashboard
    );

    /* Drafts */

    $("#saveDraftButton")?.addEventListener(
        "click",
        saveDraft
    );

    $("#loadDraftButton")?.addEventListener(
        "click",
        loadDrafts
    );

    /* CSV */

    $("#exportCSVButton")?.addEventListener(
        "click",
        exportCSV
    );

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

    $("#contactForm")?.addEventListener(
        "submit",
        submitContact
    );

    /* Guided voice reporting */

    $("#voiceInputButton")?.addEventListener(
        "click",
        startVoiceInput
    );

    $("#voiceStopButton")?.addEventListener(
        "click",
        stopVoiceInput
    );

    /* Chatbot */

    $("#helpBotToggle")?.addEventListener("click", () => {
        const panel = $("#helpBotPanel");
        if (!panel) return;

        panel.classList.toggle("active");

        const open = panel.classList.contains("active");

        panel.setAttribute("aria-hidden", String(!open));

        $("#helpBotToggle")?.setAttribute(
            "aria-expanded",
            String(open)
        );
    });

    $("#helpBotClose")?.addEventListener("click", () => {
        $("#helpBotPanel")?.classList.remove("active");

        $("#helpBotPanel")?.setAttribute(
            "aria-hidden",
            "true"
        );
    });

    $("#helpBotForm")?.addEventListener("submit", event => {
        event.preventDefault();

        sendChatMessage(
            $("#helpBotInput")?.value || ""
        );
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

            setValue(
                "#complaintSearch",
                event.target.value
            );

            renderIssues();
        }
    });

    /* Dynamic actions */

    document.addEventListener("click", event => {
        const button = event.target.closest("[data-action]");

        if (!button) return;

        const action = button.dataset.action;
        const id = button.dataset.id;

        if (action === "view") {
            viewIssue(id);
        }

        if (action === "timeline") {
            loadTimeline(id);
        }

        if (action === "delete") {
            deleteIssue(id);
        }

        if (action === "status") {
            if (!isAdmin()) return;

            const issue = issues.find(
                item => String(getIssueId(item)) === String(id)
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

        if (action === "escalate") {
            escalateIssue(id);
        }

        if (action === "reopen") {
            reopenIssue(id);
        }

        if (action === "read-notification") {
            markNotificationRead(id);
        }

        if (action === "delete-draft") {
            deleteDraft(id);
        }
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
    confirmMapLocation,
    escalateIssue,
    reopenIssue,
    submitFeedback,
    loadNotifications,
    saveDraft,
    loadDrafts,
    exportCSV,
    sendChatMessage,
    startVoiceInput,
    stopVoiceInput,
    applyLanguage,
    loadAnalytics,
    refreshMapMarkers
};
