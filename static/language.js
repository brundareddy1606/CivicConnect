"use strict";

/* ==========================================================
   CIVICCONNECT — SIX LANGUAGE TRANSLATION SYSTEM
   English | Kannada | Hindi | Telugu | Tamil | Malayalam
   ========================================================== */

const CC_TRANSLATIONS = {
    en: {
        dashboard: "Dashboard",
        complaints: "Complaints",
        issueMap: "Issue Map",
        analytics: "Analytics",
        departments: "Departments",
        about: "About",
        contact: "Contact",
        settings: "Settings",
        logout: "Logout",

        welcome: "Welcome to CivicConnect",
        welcomeText: "Together, let's build a cleaner, safer and better community.",
        total: "Total Complaints",
        open: "Open Issues",
        progress: "In Progress",
        resolved: "Resolved Issues",
        recent: "Recent Complaints",
        latest: "Latest community issues reported",

        viewAll: "View All",
        communityComplaints: "Community Complaints",
        reportTrack: "Report, view and track community issues.",
        reportIssue: "Report an Issue",
        searchComplaints: "Search complaints...",

        allStatuses: "All Statuses",
        allCategories: "All Categories",
        issue: "Issue",
        reporter: "Reporter",
        category: "Category",
        priority: "Priority",
        location: "Location",
        status: "Status",
        date: "Date",
        actions: "Actions",

        loading: "Loading complaints...",
        noComplaints: "No complaints found.",
        noAvailable: "No complaints available.",

        title: "Issue Title",
        enterTitle: "Enter issue title",
        description: "Description",
        describe: "Describe the issue...",
        selectCategory: "Select Category",

        medium: "Medium",
        low: "Low",
        high: "High",
        urgent: "Urgent",

        submit: "Submit Complaint",
        reportCommunity: "Report a Community Issue",
        provideDetails: "Provide the details of the issue.",

        issueLocation: "Issue Location",
        searchLocation: "Search area, street or landmark...",
        search: "Search",
        currentLocation: "Use My Current Location",
        selectLocation: "Select your issue location on the map.",
        confirmLocation: "Confirm Map Location",

        camera: "Take or Upload Photo",
        cameraHint: "Use your camera or choose a photo.",
        removePhoto: "Remove Photo",
        voiceReport: "Voice Complaint Assistant",
        startVoice: "Start Voice Reporting",
        stopVoice: "Stop Voice Reporting",
        voiceHint: "Speak in your selected language.",
        listening: "Listening...",
        voiceUnavailable: "Voice recognition is unavailable in this browser.",
        voiceComplete: "Voice input completed.",

        notifications: "Notifications",
        updates: "Recent complaint updates.",
        noNotifications: "No notifications available.",

        welcomeBack: "Welcome Back",
        signInText: "Sign in to access your CivicConnect dashboard.",
        citizen: "Citizen",
        administrator: "Administrator",
        username: "Username",
        enterUsername: "Enter your username",
        password: "Admin Password",
        enterPassword: "Enter administrator password",
        signIn: "Sign In",

        roads: "Roads",
        water: "Water",
        electricity: "Electricity",
        sanitation: "Sanitation",
        waste: "Waste Management",
        streetLighting: "Street Lighting",
        drainage: "Drainage",
        other: "Other",

        selectFirst: "Please select a location on the map first.",
        confirmFirst: "Please confirm your map location before submitting.",
        completeFields: "Please complete all required fields.",
        submitting: "Submitting complaint...",
        submitted: "Complaint submitted successfully.",
        statusUpdated: "Complaint status updated.",
        departmentUpdated: "Department updated.",
        deleted: "Complaint deleted successfully.",
        deleteConfirm: "Are you sure you want to delete this complaint?",

        locationConfirmed: "Location confirmed successfully.",
        identifyLocation: "Please identify the selected location first.",
        enterLocation: "Enter a location to search.",
        searching: "Searching location...",
        notFound: "Location not found.",
        locationSelected: "Location selected. You can confirm this location.",
        gpsUnsupported: "GPS is not supported by this browser.",
        gettingLocation: "Getting your location...",
        locationFailed: "Unable to get your location. Allow location permission and try again.",

        mapSearch: "Explore reported issues across the community.",
        analyticsTitle: "Analytics and Reports",
        analyticsText: "Understand community issues through statistics.",
        export: "Export CSV",

        categoryChart: "Complaints by Category",
        statusChart: "Complaints by Status",
        monthlyChart: "Monthly Complaint Trends",
        departmentChart: "Department-wise Complaints",

        mainMenu: "MAIN MENU",
        management: "MANAGEMENT",
        information: "INFORMATION",

        signInProgress: "Signing in...",
        enterName: "Please enter your name.",
        loginFailed: "Login failed.",
        loggedOut: "Logged out successfully.",
        welcomeToast: "Welcome to CivicConnect!",

        delete: "Delete complaint",
        changeStatus: "Change complaint status",
        changeDepartment: "Change department"
    },

    kn: {
        dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
        complaints: "ದೂರುಗಳು",
        issueMap: "ದೂರುಗಳ ನಕ್ಷೆ",
        analytics: "ವಿಶ್ಲೇಷಣೆ",
        departments: "ವಿಭಾಗಗಳು",
        about: "ನಮ್ಮ ಬಗ್ಗೆ",
        contact: "ಸಂಪರ್ಕ",
        settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
        logout: "ಲಾಗ್ ಔಟ್",

        welcome: "CivicConnect ಗೆ ಸುಸ್ವಾಗತ",
        welcomeText: "ಒಟ್ಟಾಗಿ ಸ್ವಚ್ಛ, ಸುರಕ್ಷಿತ ಮತ್ತು ಉತ್ತಮ ಸಮುದಾಯವನ್ನು ನಿರ್ಮಿಸೋಣ.",
        total: "ಒಟ್ಟು ದೂರುಗಳು",
        open: "ತೆರೆದ ಸಮಸ್ಯೆಗಳು",
        progress: "ಪ್ರಗತಿಯಲ್ಲಿವೆ",
        resolved: "ಪರಿಹರಿಸಲಾದ ಸಮಸ್ಯೆಗಳು",
        recent: "ಇತ್ತೀಚಿನ ದೂರುಗಳು",
        latest: "ಇತ್ತೀಚೆಗೆ ವರದಿಯಾದ ಸಮುದಾಯ ಸಮಸ್ಯೆಗಳು",

        viewAll: "ಎಲ್ಲವನ್ನೂ ವೀಕ್ಷಿಸಿ",
        communityComplaints: "ಸಮುದಾಯದ ದೂರುಗಳು",
        reportTrack: "ಸಮುದಾಯದ ಸಮಸ್ಯೆಗಳನ್ನು ವರದಿ ಮಾಡಿ ಮತ್ತು ಅನುಸರಿಸಿ.",
        reportIssue: "ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ",
        searchComplaints: "ದೂರುಗಳನ್ನು ಹುಡುಕಿ...",

        allStatuses: "ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು",
        allCategories: "ಎಲ್ಲಾ ವರ್ಗಗಳು",
        issue: "ಸಮಸ್ಯೆ",
        reporter: "ವರದಿದಾರರು",
        category: "ವರ್ಗ",
        priority: "ಆದ್ಯತೆ",
        location: "ಸ್ಥಳ",
        status: "ಸ್ಥಿತಿ",
        date: "ದಿನಾಂಕ",
        actions: "ಕ್ರಿಯೆಗಳು",

        loading: "ದೂರುಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
        noComplaints: "ಯಾವುದೇ ದೂರುಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
        noAvailable: "ಯಾವುದೇ ದೂರುಗಳು ಲಭ್ಯವಿಲ್ಲ.",

        title: "ಸಮಸ್ಯೆಯ ಶೀರ್ಷಿಕೆ",
        enterTitle: "ಸಮಸ್ಯೆಯ ಶೀರ್ಷಿಕೆಯನ್ನು ನಮೂದಿಸಿ",
        description: "ವಿವರಣೆ",
        describe: "ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ...",
        selectCategory: "ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ",

        medium: "ಮಧ್ಯಮ",
        low: "ಕಡಿಮೆ",
        high: "ಹೆಚ್ಚು",
        urgent: "ತುರ್ತು",

        submit: "ದೂರು ಸಲ್ಲಿಸಿ",
        reportCommunity: "ಸಮುದಾಯದ ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ",
        provideDetails: "ಸಮಸ್ಯೆಯ ವಿವರಗಳನ್ನು ನೀಡಿ.",

        issueLocation: "ಸಮಸ್ಯೆಯ ಸ್ಥಳ",
        searchLocation: "ಪ್ರದೇಶ, ರಸ್ತೆ ಅಥವಾ ಸ್ಥಳವನ್ನು ಹುಡುಕಿ...",
        search: "ಹುಡುಕಿ",
        currentLocation: "ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ",
        selectLocation: "ನಕ್ಷೆಯಲ್ಲಿ ಸಮಸ್ಯೆಯ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
        confirmLocation: "ನಕ್ಷೆಯ ಸ್ಥಳವನ್ನು ದೃಢೀಕರಿಸಿ",

        camera: "ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
        cameraHint: "ಕ್ಯಾಮೆರಾ ಬಳಸಿ ಅಥವಾ ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ.",
        removePhoto: "ಫೋಟೋ ತೆಗೆದುಹಾಕಿ",
        voiceReport: "ಧ್ವನಿ ದೂರು ಸಹಾಯಕ",
        startVoice: "ಧ್ವನಿ ವರದಿ ಪ್ರಾರಂಭಿಸಿ",
        stopVoice: "ಧ್ವನಿ ವರದಿ ನಿಲ್ಲಿಸಿ",
        voiceHint: "ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ.",
        listening: "ಕೇಳಲಾಗುತ್ತಿದೆ...",
        voiceUnavailable: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ.",
        voiceComplete: "ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಪೂರ್ಣಗೊಂಡಿದೆ.",

        notifications: "ಅಧಿಸೂಚನೆಗಳು",
        updates: "ಇತ್ತೀಚಿನ ದೂರುಗಳ ನವೀಕರಣಗಳು.",
        noNotifications: "ಯಾವುದೇ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ.",

        welcomeBack: "ಮತ್ತೆ ಸ್ವಾಗತ",
        signInText: "ನಿಮ್ಮ CivicConnect ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಪ್ರವೇಶಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.",
        citizen: "ನಾಗರಿಕ",
        administrator: "ನಿರ್ವಾಹಕರು",
        username: "ಬಳಕೆದಾರ ಹೆಸರು",
        enterUsername: "ನಿಮ್ಮ ಬಳಕೆದಾರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ",
        password: "ನಿರ್ವಾಹಕರ ಗುಪ್ತಪದ",
        enterPassword: "ನಿರ್ವಾಹಕರ ಗುಪ್ತಪದ ನಮೂದಿಸಿ",
        signIn: "ಪ್ರವೇಶಿಸಿ",

        roads: "ರಸ್ತೆಗಳು",
        water: "ನೀರು",
        electricity: "ವಿದ್ಯುತ್",
        sanitation: "ನೈರ್ಮಲ್ಯ",
        waste: "ತ್ಯಾಜ್ಯ ನಿರ್ವಹಣೆ",
        streetLighting: "ಬೀದಿ ದೀಪಗಳು",
        drainage: "ಚರಂಡಿ",
        other: "ಇತರೆ",

        selectFirst: "ಮೊದಲು ನಕ್ಷೆಯಲ್ಲಿ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
        confirmFirst: "ದೂರು ಸಲ್ಲಿಸುವ ಮೊದಲು ಸ್ಥಳವನ್ನು ದೃಢೀಕರಿಸಿ.",
        completeFields: "ದಯವಿಟ್ಟು ಅಗತ್ಯವಿರುವ ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ.",
        submitting: "ದೂರು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...",
        submitted: "ದೂರು ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ.",
        statusUpdated: "ದೂರಿನ ಸ್ಥಿತಿ ನವೀಕರಿಸಲಾಗಿದೆ.",
        departmentUpdated: "ವಿಭಾಗವನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.",
        deleted: "ದೂರನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಅಳಿಸಲಾಗಿದೆ.",
        deleteConfirm: "ಈ ದೂರನ್ನು ಅಳಿಸಲು ನೀವು ಖಚಿತವಾಗಿದ್ದೀರಾ?",

        locationConfirmed: "ಸ್ಥಳವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ.",
        identifyLocation: "ದಯವಿಟ್ಟು ಆಯ್ಕೆಮಾಡಿದ ಸ್ಥಳವನ್ನು ಗುರುತಿಸಿ.",
        enterLocation: "ಹುಡುಕಲು ಸ್ಥಳವನ್ನು ನಮೂದಿಸಿ.",
        searching: "ಸ್ಥಳವನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ...",
        notFound: "ಸ್ಥಳ ಕಂಡುಬಂದಿಲ್ಲ.",
        locationSelected: "ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಲಾಗಿದೆ. ದೃಢೀಕರಿಸಿ.",
        gpsUnsupported: "ಈ ಬ್ರೌಸರ್ GPS ಅನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ.",
        gettingLocation: "ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ...",
        locationFailed: "ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಪಡೆಯಲಾಗಲಿಲ್ಲ. ಸ್ಥಳ ಅನುಮತಿಯನ್ನು ನೀಡಿ.",

        mapSearch: "ಸಮುದಾಯದ ವರದಿಯಾದ ಸಮಸ್ಯೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.",
        analyticsTitle: "ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ವರದಿಗಳು",
        analyticsText: "ಅಂಕಿಅಂಶಗಳ ಮೂಲಕ ಸಮುದಾಯದ ಸಮಸ್ಯೆಗಳನ್ನು ತಿಳಿಯಿರಿ.",
        export: "CSV ರಫ್ತು ಮಾಡಿ",

        categoryChart: "ವರ್ಗವಾರು ದೂರುಗಳು",
        statusChart: "ಸ್ಥಿತಿವಾರು ದೂರುಗಳು",
        monthlyChart: "ಮಾಸಿಕ ದೂರುಗಳ ಪ್ರವೃತ್ತಿ",
        departmentChart: "ವಿಭಾಗವಾರು ದೂರುಗಳು",

        mainMenu: "ಮುಖ್ಯ ಮೆನು",
        management: "ನಿರ್ವಹಣೆ",
        information: "ಮಾಹಿತಿ",

        signInProgress: "ಪ್ರವೇಶಿಸಲಾಗುತ್ತಿದೆ...",
        enterName: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.",
        loginFailed: "ಪ್ರವೇಶ ವಿಫಲವಾಗಿದೆ.",
        loggedOut: "ಯಶಸ್ವಿಯಾಗಿ ಲಾಗ್ ಔಟ್ ಆಗಿದ್ದೀರಿ.",
        welcomeToast: "CivicConnect ಗೆ ಸುಸ್ವಾಗತ!",

        delete: "ದೂರನ್ನು ಅಳಿಸಿ",
        changeStatus: "ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಬದಲಾಯಿಸಿ",
        changeDepartment: "ವಿಭಾಗವನ್ನು ಬದಲಾಯಿಸಿ"
    },

    hi: {
        dashboard: "डैशबोर्ड",
        complaints: "शिकायतें",
        issueMap: "समस्या मानचित्र",
        analytics: "विश्लेषण",
        departments: "विभाग",
        about: "हमारे बारे में",
        contact: "संपर्क",
        settings: "सेटिंग्स",
        logout: "लॉग आउट",

        welcome: "CivicConnect में आपका स्वागत है",
        welcomeText: "आइए मिलकर एक स्वच्छ, सुरक्षित और बेहतर समुदाय बनाएं।",
        total: "कुल शिकायतें",
        open: "खुली समस्याएं",
        progress: "प्रगति पर",
        resolved: "हल की गई समस्याएं",
        recent: "हाल की शिकायतें",
        latest: "हाल ही में दर्ज की गई सामुदायिक समस्याएं",

        viewAll: "सभी देखें",
        communityComplaints: "सामुदायिक शिकायतें",
        reportTrack: "सामुदायिक समस्याओं की रिपोर्ट करें और उनकी स्थिति देखें।",
        reportIssue: "समस्या दर्ज करें",
        searchComplaints: "शिकायतें खोजें...",

        allStatuses: "सभी स्थितियां",
        allCategories: "सभी श्रेणियां",
        issue: "समस्या",
        reporter: "शिकायतकर्ता",
        category: "श्रेणी",
        priority: "प्राथमिकता",
        location: "स्थान",
        status: "स्थिति",
        date: "तारीख",
        actions: "कार्रवाई",

        loading: "शिकायतें लोड हो रही हैं...",
        noComplaints: "कोई शिकायत नहीं मिली।",
        noAvailable: "कोई शिकायत उपलब्ध नहीं है।",

        title: "समस्या का शीर्षक",
        enterTitle: "समस्या का शीर्षक लिखें",
        description: "विवरण",
        describe: "समस्या का विवरण लिखें...",
        selectCategory: "श्रेणी चुनें",

        medium: "मध्यम",
        low: "कम",
        high: "उच्च",
        urgent: "अत्यावश्यक",

        submit: "शिकायत जमा करें",
        reportCommunity: "सामुदायिक समस्या दर्ज करें",
        provideDetails: "समस्या का विवरण दें।",

        issueLocation: "समस्या का स्थान",
        searchLocation: "क्षेत्र, सड़क या स्थान खोजें...",
        search: "खोजें",
        currentLocation: "मेरा वर्तमान स्थान उपयोग करें",
        selectLocation: "मानचित्र पर समस्या का स्थान चुनें।",
        confirmLocation: "मानचित्र का स्थान पक्का करें",

        camera: "फोटो लें या अपलोड करें",
        cameraHint: "कैमरे का उपयोग करें या फोटो चुनें।",
        removePhoto: "फोटो हटाएं",
        voiceReport: "आवाज़ शिकायत सहायक",
        startVoice: "आवाज़ से रिपोर्ट शुरू करें",
        stopVoice: "आवाज़ रिपोर्ट रोकें",
        voiceHint: "अपनी चुनी हुई भाषा में बोलें।",
        listening: "सुना जा रहा है...",
        voiceUnavailable: "इस ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है।",
        voiceComplete: "आवाज़ इनपुट पूरा हुआ।",

        notifications: "सूचनाएं",
        updates: "हाल की शिकायतों के अपडेट।",
        noNotifications: "कोई सूचना उपलब्ध नहीं है।",

        welcomeBack: "वापसी पर स्वागत है",
        signInText: "अपने CivicConnect डैशबोर्ड में प्रवेश करें।",
        citizen: "नागरिक",
        administrator: "प्रशासक",
        username: "उपयोगकर्ता नाम",
        enterUsername: "अपना उपयोगकर्ता नाम लिखें",
        password: "प्रशासक पासवर्ड",
        enterPassword: "प्रशासक पासवर्ड लिखें",
        signIn: "प्रवेश करें",

        roads: "सड़कें",
        water: "पानी",
        electricity: "बिजली",
        sanitation: "स्वच्छता",
        waste: "कचरा प्रबंधन",
        streetLighting: "सड़क की रोशनी",
        drainage: "जल निकासी",
        other: "अन्य",

        selectFirst: "पहले मानचित्र पर स्थान चुनें।",
        confirmFirst: "शिकायत जमा करने से पहले स्थान की पुष्टि करें।",
        completeFields: "कृपया सभी आवश्यक विवरण भरें।",
        submitting: "शिकायत जमा हो रही है...",
        submitted: "शिकायत सफलतापूर्वक जमा हुई।",
        statusUpdated: "शिकायत की स्थिति अपडेट हुई।",
        departmentUpdated: "विभाग अपडेट हुआ।",
        deleted: "शिकायत सफलतापूर्वक हटाई गई।",
        deleteConfirm: "क्या आप इस शिकायत को हटाना चाहते हैं?",

        locationConfirmed: "स्थान की पुष्टि हो गई।",
        identifyLocation: "कृपया चुने गए स्थान की पहचान करें।",
        enterLocation: "खोजने के लिए स्थान लिखें।",
        searching: "स्थान खोजा जा रहा है...",
        notFound: "स्थान नहीं मिला।",
        locationSelected: "स्थान चुना गया। कृपया पुष्टि करें।",
        gpsUnsupported: "यह ब्राउज़र GPS का समर्थन नहीं करता।",
        gettingLocation: "आपका स्थान प्राप्त किया जा रहा है...",
        locationFailed: "स्थान नहीं मिला। स्थान अनुमति दें और पुनः प्रयास करें।",

        mapSearch: "समुदाय में दर्ज समस्याओं को देखें।",
        analyticsTitle: "विश्लेषण और रिपोर्ट",
        analyticsText: "आंकड़ों से सामुदायिक समस्याओं को समझें।",
        export: "CSV निर्यात करें",

        categoryChart: "श्रेणी के अनुसार शिकायतें",
        statusChart: "स्थिति के अनुसार शिकायतें",
        monthlyChart: "मासिक शिकायत रुझान",
        departmentChart: "विभाग के अनुसार शिकायतें",

        mainMenu: "मुख्य मेनू",
        management: "प्रबंधन",
        information: "जानकारी",

        signInProgress: "प्रवेश हो रहा है...",
        enterName: "कृपया अपना नाम लिखें।",
        loginFailed: "लॉगिन विफल हुआ।",
        loggedOut: "सफलतापूर्वक लॉग आउट हुए।",
        welcomeToast: "CivicConnect में आपका स्वागत है!",

        delete: "शिकायत हटाएं",
        changeStatus: "शिकायत की स्थिति बदलें",
        changeDepartment: "विभाग बदलें"
    },

    te: {
        dashboard: "డ్యాష్‌బోర్డ్",
        complaints: "ఫిర్యాదులు",
        issueMap: "సమస్యల మ్యాప్",
        analytics: "విశ్లేషణ",
        departments: "విభాగాలు",
        about: "మా గురించి",
        contact: "సంప్రదించండి",
        settings: "సెట్టింగ్‌లు",
        logout: "లాగ్ అవుట్",

        welcome: "CivicConnect కు స్వాగతం",
        welcomeText: "కలిసి శుభ్రమైన, సురక్షితమైన, మెరుగైన సమాజాన్ని నిర్మిద్దాం.",
        total: "మొత్తం ఫిర్యాదులు",
        open: "పరిష్కారం కాని సమస్యలు",
        progress: "పురోగతిలో ఉన్నాయి",
        resolved: "పరిష్కరించిన సమస్యలు",
        recent: "ఇటీవలి ఫిర్యాదులు",
        latest: "ఇటీవల నివేదించిన సమాజ సమస్యలు",

        viewAll: "అన్నీ చూడండి",
        communityComplaints: "సమాజ ఫిర్యాదులు",
        reportTrack: "సమాజ సమస్యలను నివేదించి వాటి స్థితిని తెలుసుకోండి.",
        reportIssue: "సమస్యను నివేదించండి",
        searchComplaints: "ఫిర్యాదులను వెతకండి...",

        allStatuses: "అన్ని స్థితులు",
        allCategories: "అన్ని వర్గాలు",
        issue: "సమస్య",
        reporter: "నివేదించిన వ్యక్తి",
        category: "వర్గం",
        priority: "ప్రాధాన్యత",
        location: "ప్రదేశం",
        status: "స్థితి",
        date: "తేదీ",
        actions: "చర్యలు",

        loading: "ఫిర్యాదులు లోడ్ అవుతున్నాయి...",
        noComplaints: "ఫిర్యాదులు కనుగొనబడలేదు.",
        noAvailable: "ఫిర్యాదులు అందుబాటులో లేవు.",

        title: "సమస్య శీర్షిక",
        enterTitle: "సమస్య శీర్షికను నమోదు చేయండి",
        description: "వివరణ",
        describe: "సమస్యను వివరించండి...",
        selectCategory: "వర్గాన్ని ఎంచుకోండి",

        medium: "మధ్యస్థం",
        low: "తక్కువ",
        high: "ఎక్కువ",
        urgent: "అత్యవసరం",

        submit: "ఫిర్యాదు సమర్పించండి",
        reportCommunity: "సమాజ సమస్యను నివేదించండి",
        provideDetails: "సమస్య వివరాలను అందించండి.",

        issueLocation: "సమస్య స్థానం",
        searchLocation: "ప్రాంతం, రహదారి లేదా ప్రదేశాన్ని వెతకండి...",
        search: "వెతకండి",
        currentLocation: "నా ప్రస్తుత స్థానాన్ని ఉపయోగించండి",
        selectLocation: "మ్యాప్‌లో సమస్య స్థానాన్ని ఎంచుకోండి.",
        confirmLocation: "మ్యాప్ స్థానాన్ని నిర్ధారించండి",

        camera: "ఫోటో తీయండి లేదా అప్‌లోడ్ చేయండి",
        cameraHint: "కెమెరాను ఉపయోగించండి లేదా ఫోటో ఎంచుకోండి.",
        removePhoto: "ఫోటో తొలగించండి",
        voiceReport: "వాయిస్ ఫిర్యాదు సహాయకుడు",
        startVoice: "వాయిస్ నివేదిక ప్రారంభించండి",
        stopVoice: "వాయిస్ నివేదిక ఆపండి",
        voiceHint: "మీరు ఎంచుకున్న భాషలో మాట్లాడండి.",
        listening: "వింటోంది...",
        voiceUnavailable: "ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు.",
        voiceComplete: "వాయిస్ ఇన్‌పుట్ పూర్తయింది.",

        notifications: "నోటిఫికేషన్‌లు",
        updates: "ఇటీవలి ఫిర్యాదు నవీకరణలు.",
        noNotifications: "నోటిఫికేషన్‌లు లేవు.",

        welcomeBack: "మళ్లీ స్వాగతం",
        signInText: "మీ CivicConnect డ్యాష్‌బోర్డ్‌లోకి ప్రవేశించండి.",
        citizen: "పౌరుడు",
        administrator: "నిర్వాహకుడు",
        username: "వినియోగదారు పేరు",
        enterUsername: "మీ వినియోగదారు పేరును నమోదు చేయండి",
        password: "నిర్వాహక పాస్‌వర్డ్",
        enterPassword: "నిర్వాహక పాస్‌వర్డ్ నమోదు చేయండి",
        signIn: "ప్రవేశించండి",

        roads: "రోడ్లు",
        water: "నీరు",
        electricity: "విద్యుత్",
        sanitation: "పారిశుధ్యం",
        waste: "వ్యర్థాల నిర్వహణ",
        streetLighting: "వీధి దీపాలు",
        drainage: "మురుగు కాలువలు",
        other: "ఇతర",

        selectFirst: "ముందుగా మ్యాప్‌లో స్థానాన్ని ఎంచుకోండి.",
        confirmFirst: "ఫిర్యాదు సమర్పించే ముందు స్థానాన్ని నిర్ధారించండి.",
        completeFields: "దయచేసి అవసరమైన అన్ని వివరాలను పూరించండి.",
        submitting: "ఫిర్యాదు సమర్పించబడుతోంది...",
        submitted: "ఫిర్యాదు విజయవంతంగా సమర్పించబడింది.",
        statusUpdated: "ఫిర్యాదు స్థితి నవీకరించబడింది.",
        departmentUpdated: "విభాగం నవీకరించబడింది.",
        deleted: "ఫిర్యాదు విజయవంతంగా తొలగించబడింది.",
        deleteConfirm: "ఈ ఫిర్యాదును తొలగించాలనుకుంటున్నారా?",

        locationConfirmed: "స్థానం విజయవంతంగా నిర్ధారించబడింది.",
        identifyLocation: "దయచేసి ఎంచుకున్న స్థానాన్ని గుర్తించండి.",
        enterLocation: "వెతకడానికి స్థానాన్ని నమోదు చేయండి.",
        searching: "స్థానం వెతుకుతోంది...",
        notFound: "స్థానం కనుగొనబడలేదు.",
        locationSelected: "స్థానం ఎంచుకోబడింది. నిర్ధారించండి.",
        gpsUnsupported: "ఈ బ్రౌజర్ GPSకు మద్దతు ఇవ్వదు.",
        gettingLocation: "మీ స్థానాన్ని పొందుతోంది...",
        locationFailed: "స్థానాన్ని పొందలేకపోయింది. అనుమతిని ఇచ్చి మళ్లీ ప్రయత్నించండి.",

        mapSearch: "సమాజంలో నివేదించిన సమస్యలను చూడండి.",
        analyticsTitle: "విశ్లేషణ మరియు నివేదికలు",
        analyticsText: "గణాంకాల ద్వారా సమాజ సమస్యలను అర్థం చేసుకోండి.",
        export: "CSV ఎగుమతి",

        categoryChart: "వర్గాల వారీగా ఫిర్యాదులు",
        statusChart: "స్థితి వారీగా ఫిర్యాదులు",
        monthlyChart: "నెలవారీ ఫిర్యాదుల ధోరణి",
        departmentChart: "విభాగాల వారీగా ఫిర్యాదులు",

        mainMenu: "ప్రధాన మెనూ",
        management: "నిర్వహణ",
        information: "సమాచారం",

        signInProgress: "ప్రవేశిస్తోంది...",
        enterName: "దయచేసి మీ పేరును నమోదు చేయండి.",
        loginFailed: "ప్రవేశం విఫలమైంది.",
        loggedOut: "విజయవంతంగా లాగ్ అవుట్ అయ్యారు.",
        welcomeToast: "CivicConnect కు స్వాగతం!",

        delete: "ఫిర్యాదును తొలగించండి",
        changeStatus: "ఫిర్యాదు స్థితిని మార్చండి",
        changeDepartment: "విభాగాన్ని మార్చండి"
    },

    ta: {
        dashboard: "டாஷ்போர்டு",
        complaints: "புகார்கள்",
        issueMap: "பிரச்சனை வரைபடம்",
        analytics: "பகுப்பாய்வு",
        departments: "துறைகள்",
        about: "எங்களைப் பற்றி",
        contact: "தொடர்பு",
        settings: "அமைப்புகள்",
        logout: "வெளியேறு",

        welcome: "CivicConnect-க்கு வரவேற்கிறோம்",
        welcomeText: "ஒன்றிணைந்து தூய்மையான, பாதுகாப்பான, சிறந்த சமூகத்தை உருவாக்குவோம்.",
        total: "மொத்த புகார்கள்",
        open: "திறந்த பிரச்சனைகள்",
        progress: "நடைபெறுகிறது",
        resolved: "தீர்க்கப்பட்ட பிரச்சனைகள்",
        recent: "சமீபத்திய புகார்கள்",
        latest: "சமீபத்தில் தெரிவிக்கப்பட்ட சமூகப் பிரச்சனைகள்",

        viewAll: "அனைத்தையும் காண்க",
        communityComplaints: "சமூக புகார்கள்",
        reportTrack: "சமூகப் பிரச்சனைகளைப் பதிவு செய்து கண்காணிக்கவும்.",
        reportIssue: "பிரச்சனையைப் பதிவு செய்க",
        searchComplaints: "புகார்களைத் தேடுக...",

        allStatuses: "அனைத்து நிலைகள்",
        allCategories: "அனைத்து வகைகள்",
        issue: "பிரச்சனை",
        reporter: "புகாரளித்தவர்",
        category: "வகை",
        priority: "முன்னுரிமை",
        location: "இடம்",
        status: "நிலை",
        date: "தேதி",
        actions: "செயல்கள்",

        loading: "புகார்கள் ஏற்றப்படுகின்றன...",
        noComplaints: "புகார்கள் எதுவும் கிடைக்கவில்லை.",
        noAvailable: "புகார்கள் எதுவும் இல்லை.",

        title: "பிரச்சனையின் தலைப்பு",
        enterTitle: "பிரச்சனையின் தலைப்பை உள்ளிடுக",
        description: "விளக்கம்",
        describe: "பிரச்சனையை விவரிக்கவும்...",
        selectCategory: "வகையைத் தேர்ந்தெடுக்கவும்",

        medium: "நடுத்தரம்",
        low: "குறைவு",
        high: "அதிகம்",
        urgent: "அவசரம்",

        submit: "புகாரைச் சமர்ப்பிக்கவும்",
        reportCommunity: "சமூகப் பிரச்சனையைப் பதிவு செய்க",
        provideDetails: "பிரச்சனையின் விவரங்களை வழங்கவும்.",

        issueLocation: "பிரச்சனை இடம்",
        searchLocation: "பகுதி, சாலை அல்லது இடத்தைத் தேடுக...",
        search: "தேடுக",
        currentLocation: "எனது தற்போதைய இடத்தைப் பயன்படுத்து",
        selectLocation: "வரைபடத்தில் பிரச்சனை இடத்தைத் தேர்ந்தெடுக்கவும்.",
        confirmLocation: "வரைபட இடத்தை உறுதிப்படுத்துக",

        camera: "புகைப்படம் எடுக்கவும் அல்லது பதிவேற்றவும்",
        cameraHint: "கேமராவைப் பயன்படுத்தவும் அல்லது புகைப்படத்தைத் தேர்ந்தெடுக்கவும்.",
        removePhoto: "புகைப்படத்தை அகற்றவும்",
        voiceReport: "குரல் புகார் உதவியாளர்",
        startVoice: "குரல் பதிவு தொடங்கவும்",
        stopVoice: "குரல் பதிவை நிறுத்தவும்",
        voiceHint: "நீங்கள் தேர்ந்தெடுத்த மொழியில் பேசவும்.",
        listening: "கேட்கிறது...",
        voiceUnavailable: "இந்த உலாவியில் குரல் அடையாளம் காணுதல் கிடைக்கவில்லை.",
        voiceComplete: "குரல் உள்ளீடு முடிந்தது.",

        notifications: "அறிவிப்புகள்",
        updates: "சமீபத்திய புகார் புதுப்பிப்புகள்.",
        noNotifications: "அறிவிப்புகள் எதுவும் இல்லை.",

        welcomeBack: "மீண்டும் வரவேற்கிறோம்",
        signInText: "உங்கள் CivicConnect டாஷ்போர்டில் நுழையவும்.",
        citizen: "குடிமகன்",
        administrator: "நிர்வாகி",
        username: "பயனர் பெயர்",
        enterUsername: "உங்கள் பயனர் பெயரை உள்ளிடுக",
        password: "நிர்வாகி கடவுச்சொல்",
        enterPassword: "நிர்வாகி கடவுச்சொல்லை உள்ளிடுக",
        signIn: "உள்நுழைக",

        roads: "சாலைகள்",
        water: "நீர்",
        electricity: "மின்சாரம்",
        sanitation: "சுகாதாரம்",
        waste: "கழிவு மேலாண்மை",
        streetLighting: "தெரு விளக்குகள்",
        drainage: "வடிகால்",
        other: "மற்றவை",

        selectFirst: "முதலில் வரைபடத்தில் இடத்தைத் தேர்ந்தெடுக்கவும்.",
        confirmFirst: "புகாரைச் சமர்ப்பிக்கும் முன் இடத்தை உறுதிப்படுத்தவும்.",
        completeFields: "தேவையான அனைத்து விவரங்களையும் நிரப்பவும்.",
        submitting: "புகார் சமர்ப்பிக்கப்படுகிறது...",
        submitted: "புகார் வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது.",
        statusUpdated: "புகார் நிலை புதுப்பிக்கப்பட்டது.",
        departmentUpdated: "துறை புதுப்பிக்கப்பட்டது.",
        deleted: "புகார் வெற்றிகரமாக நீக்கப்பட்டது.",
        deleteConfirm: "இந்த புகாரை நீக்க விரும்புகிறீர்களா?",

        locationConfirmed: "இடம் உறுதிப்படுத்தப்பட்டது.",
        identifyLocation: "தேர்ந்தெடுத்த இடத்தை அடையாளம் காணவும்.",
        enterLocation: "தேடுவதற்கு இடத்தை உள்ளிடுக.",
        searching: "இடம் தேடப்படுகிறது...",
        notFound: "இடம் கிடைக்கவில்லை.",
        locationSelected: "இடம் தேர்ந்தெடுக்கப்பட்டது. உறுதிப்படுத்தவும்.",
        gpsUnsupported: "இந்த உலாவி GPS-ஐ ஆதரிக்கவில்லை.",
        gettingLocation: "உங்கள் இடம் பெறப்படுகிறது...",
        locationFailed: "இடத்தைப் பெற முடியவில்லை. அனுமதி வழங்கி மீண்டும் முயற்சிக்கவும்.",

        mapSearch: "சமூகத்தில் தெரிவிக்கப்பட்ட பிரச்சனைகளைக் காண்க.",
        analyticsTitle: "பகுப்பாய்வு மற்றும் அறிக்கைகள்",
        analyticsText: "புள்ளிவிவரங்கள் மூலம் சமூகப் பிரச்சனைகளை அறியவும்.",
        export: "CSV ஏற்றுமதி",

        categoryChart: "வகை வாரியான புகார்கள்",
        statusChart: "நிலை வாரியான புகார்கள்",
        monthlyChart: "மாதாந்திர புகார் போக்குகள்",
        departmentChart: "துறை வாரியான புகார்கள்",

        mainMenu: "முதன்மை மெனு",
        management: "மேலாண்மை",
        information: "தகவல்",

        signInProgress: "உள்நுழைகிறது...",
        enterName: "உங்கள் பெயரை உள்ளிடவும்.",
        loginFailed: "உள்நுழைவு தோல்வியடைந்தது.",
        loggedOut: "வெற்றிகரமாக வெளியேறிவிட்டீர்கள்.",
        welcomeToast: "CivicConnect-க்கு வரவேற்கிறோம்!",

        delete: "புகாரை நீக்குக",
        changeStatus: "புகார் நிலையை மாற்றுக",
        changeDepartment: "துறையை மாற்றுக"
    },

    ml: {
        dashboard: "ഡാഷ്ബോർഡ്",
        complaints: "പരാതികൾ",
        issueMap: "പ്രശ്നങ്ങളുടെ മാപ്പ്",
        analytics: "വിശകലനം",
        departments: "വകുപ്പുകൾ",
        about: "ഞങ്ങളെക്കുറിച്ച്",
        contact: "ബന്ധപ്പെടുക",
        settings: "ക്രമീകരണങ്ങൾ",
        logout: "ലോഗ് ഔട്ട്",

        welcome: "CivicConnect-ലേക്ക് സ്വാഗതം",
        welcomeText: "ഒരുമിച്ച് വൃത്തിയുള്ളതും സുരക്ഷിതവും മികച്ചതുമായ സമൂഹം നിർമ്മിക്കാം.",
        total: "ആകെ പരാതികൾ",
        open: "തുറന്ന പ്രശ്നങ്ങൾ",
        progress: "പുരോഗതിയിൽ",
        resolved: "പരിഹരിച്ച പ്രശ്നങ്ങൾ",
        recent: "സമീപകാല പരാതികൾ",
        latest: "സമീപകാലത്ത് റിപ്പോർട്ട് ചെയ്ത പ്രശ്നങ്ങൾ",

        viewAll: "എല്ലാം കാണുക",
        communityComplaints: "സമൂഹ പരാതികൾ",
        reportTrack: "സമൂഹത്തിലെ പ്രശ്നങ്ങൾ റിപ്പോർട്ട് ചെയ്യുകയും പിന്തുടരുകയും ചെയ്യുക.",
        reportIssue: "പ്രശ്നം റിപ്പോർട്ട് ചെയ്യുക",
        searchComplaints: "പരാതികൾ തിരയുക...",

        allStatuses: "എല്ലാ നിലകളും",
        allCategories: "എല്ലാ വിഭാഗങ്ങളും",
        issue: "പ്രശ്നം",
        reporter: "റിപ്പോർട്ട് ചെയ്തയാൾ",
        category: "വിഭാഗം",
        priority: "മുൻഗണന",
        location: "സ്ഥലം",
        status: "നില",
        date: "തീയതി",
        actions: "പ്രവർത്തനങ്ങൾ",

        loading: "പരാതികൾ ലോഡ് ചെയ്യുന്നു...",
        noComplaints: "പരാതികളൊന്നും കണ്ടെത്തിയില്ല.",
        noAvailable: "പരാതികൾ ലഭ്യമല്ല.",

        title: "പ്രശ്നത്തിന്റെ തലക്കെട്ട്",
        enterTitle: "പ്രശ്നത്തിന്റെ തലക്കെട്ട് നൽകുക",
        description: "വിവരണം",
        describe: "പ്രശ്നം വിശദീകരിക്കുക...",
        selectCategory: "വിഭാഗം തിരഞ്ഞെടുക്കുക",

        medium: "ഇടത്തരം",
        low: "കുറവ്",
        high: "ഉയർന്നത്",
        urgent: "അടിയന്തിരം",

        submit: "പരാതി സമർപ്പിക്കുക",
        reportCommunity: "സമൂഹത്തിലെ പ്രശ്നം റിപ്പോർട്ട് ചെയ്യുക",
        provideDetails: "പ്രശ്നത്തിന്റെ വിവരങ്ങൾ നൽകുക.",

        issueLocation: "പ്രശ്നത്തിന്റെ സ്ഥലം",
        searchLocation: "പ്രദേശം, റോഡ് അല്ലെങ്കിൽ സ്ഥലം തിരയുക...",
        search: "തിരയുക",
        currentLocation: "എന്റെ നിലവിലെ സ്ഥലം ഉപയോഗിക്കുക",
        selectLocation: "മാപ്പിൽ പ്രശ്നത്തിന്റെ സ്ഥലം തിരഞ്ഞെടുക്കുക.",
        confirmLocation: "മാപ്പിലെ സ്ഥലം സ്ഥിരീകരിക്കുക",

        camera: "ഫോട്ടോ എടുക്കുക അല്ലെങ്കിൽ അപ്‌ലോഡ് ചെയ്യുക",
        cameraHint: "ക്യാമറ ഉപയോഗിക്കുക അല്ലെങ്കിൽ ഫോട്ടോ തിരഞ്ഞെടുക്കുക.",
        removePhoto: "ഫോട്ടോ നീക്കം ചെയ്യുക",
        voiceReport: "ശബ്ദ പരാതി സഹായി",
        startVoice: "ശബ്ദ റിപ്പോർട്ട് ആരംഭിക്കുക",
        stopVoice: "ശബ്ദ റിപ്പോർട്ട് നിർത്തുക",
        voiceHint: "നിങ്ങൾ തിരഞ്ഞെടുത്ത ഭാഷയിൽ സംസാരിക്കുക.",
        listening: "കേൾക്കുന്നു...",
        voiceUnavailable: "ഈ ബ്രൗസറിൽ ശബ്ദ തിരിച്ചറിയൽ ലഭ്യമല്ല.",
        voiceComplete: "ശബ്ദ ഇൻപുട്ട് പൂർത്തിയായി.",

        notifications: "അറിയിപ്പുകൾ",
        updates: "സമീപകാല പരാതി പുതുക്കലുകൾ.",
        noNotifications: "അറിയിപ്പുകളൊന്നുമില്ല.",

        welcomeBack: "വീണ്ടും സ്വാഗതം",
        signInText: "നിങ്ങളുടെ CivicConnect ഡാഷ്ബോർഡിലേക്ക് പ്രവേശിക്കുക.",
        citizen: "പൗരൻ",
        administrator: "അഡ്മിനിസ്ട്രേറ്റർ",
        username: "ഉപയോക്തൃനാമം",
        enterUsername: "നിങ്ങളുടെ ഉപയോക്തൃനാമം നൽകുക",
        password: "അഡ്മിൻ പാസ്‌വേഡ്",
        enterPassword: "അഡ്മിൻ പാസ്‌വേഡ് നൽകുക",
        signIn: "പ്രവേശിക്കുക",

        roads: "റോഡുകൾ",
        water: "വെള്ളം",
        electricity: "വൈദ്യുതി",
        sanitation: "ശുചിത്വം",
        waste: "മാലിന്യ നിയന്ത്രണം",
        streetLighting: "തെരുവ് വിളക്കുകൾ",
        drainage: "ഡ്രെയിനേജ്",
        other: "മറ്റുള്ളവ",

        selectFirst: "ആദ്യം മാപ്പിൽ സ്ഥലം തിരഞ്ഞെടുക്കുക.",
        confirmFirst: "പരാതി സമർപ്പിക്കുന്നതിന് മുമ്പ് സ്ഥലം സ്ഥിരീകരിക്കുക.",
        completeFields: "ആവശ്യമായ എല്ലാ വിവരങ്ങളും പൂരിപ്പിക്കുക.",
        submitting: "പരാതി സമർപ്പിക്കുന്നു...",
        submitted: "പരാതി വിജയകരമായി സമർപ്പിച്ചു.",
        statusUpdated: "പരാതിയുടെ നില പുതുക്കി.",
        departmentUpdated: "വകുപ്പ് പുതുക്കി.",
        deleted: "പരാതി വിജയകരമായി ഇല്ലാതാക്കി.",
        deleteConfirm: "ഈ പരാതി ഇല്ലാതാക്കണോ?",

        locationConfirmed: "സ്ഥലം വിജയകരമായി സ്ഥിരീകരിച്ചു.",
        identifyLocation: "തിരഞ്ഞെടുത്ത സ്ഥലം തിരിച്ചറിയുക.",
        enterLocation: "തിരയാൻ സ്ഥലം നൽകുക.",
        searching: "സ്ഥലം തിരയുന്നു...",
        notFound: "സ്ഥലം കണ്ടെത്തിയില്ല.",
        locationSelected: "സ്ഥലം തിരഞ്ഞെടുത്തു. സ്ഥിരീകരിക്കുക.",
        gpsUnsupported: "ഈ ബ്രൗസർ GPS പിന്തുണയ്ക്കുന്നില്ല.",
        gettingLocation: "നിങ്ങളുടെ സ്ഥലം കണ്ടെത്തുന്നു...",
        locationFailed: "സ്ഥലം കണ്ടെത്താനായില്ല. അനുമതി നൽകി വീണ്ടും ശ്രമിക്കുക.",

        mapSearch: "സമൂഹത്തിൽ റിപ്പോർട്ട് ചെയ്ത പ്രശ്നങ്ങൾ കാണുക.",
        analyticsTitle: "വിശകലനവും റിപ്പോർട്ടുകളും",
        analyticsText: "സ്ഥിതിവിവരക്കണക്കുകൾ വഴി പ്രശ്നങ്ങൾ മനസ്സിലാക്കുക.",
        export: "CSV കയറ്റുമതി",

        categoryChart: "വിഭാഗം അനുസരിച്ചുള്ള പരാതികൾ",
        statusChart: "നില അനുസരിച്ചുള്ള പരാതികൾ",
        monthlyChart: "പ്രതിമാസ പരാതി പ്രവണത",
        departmentChart: "വകുപ്പ് അനുസരിച്ചുള്ള പരാതികൾ",

        mainMenu: "പ്രധാന മെനു",
        management: "നിർവഹണം",
        information: "വിവരങ്ങൾ",

        signInProgress: "പ്രവേശിക്കുന്നു...",
        enterName: "ദയവായി നിങ്ങളുടെ പേര് നൽകുക.",
        loginFailed: "പ്രവേശനം പരാജയപ്പെട്ടു.",
        loggedOut: "വിജയകരമായി പുറത്തുകടന്നു.",
        welcomeToast: "CivicConnect-ലേക്ക് സ്വാഗതം!",

        delete: "പരാതി ഇല്ലാതാക്കുക",
        changeStatus: "പരാതിയുടെ നില മാറ്റുക",
        changeDepartment: "വകുപ്പ് മാറ്റുക"
    }
};

/* -------------------- LANGUAGE STATE -------------------- */

let ccCurrentLanguage = "en";

function ccT(key) {
    return (
        CC_TRANSLATIONS[ccCurrentLanguage]?.[key] ??
        CC_TRANSLATIONS.en[key] ??
        key
    );
}

/* -------------------- TRANSLATION HELPERS -------------------- */

function ccSetText(selector, value) {
    const element = document.querySelector(selector);

    if (element && value) {
        element.textContent = value;
    }
}

function ccSetPlaceholder(id, value) {
    const element = document.getElementById(id);

    if (element && value) {
        element.placeholder = value;
    }
}

/* -------------------- STATIC TRANSLATIONS -------------------- */

function ccTranslateStatic() {
    const t = CC_TRANSLATIONS[ccCurrentLanguage];

    if (!t) return;

    const nav = {
        overview: t.dashboard,
        complaints: t.complaints,
        mapPage: t.issueMap,
        analytics: t.analytics,
        departments: t.departments,
        about: t.about,
        contact: t.contact,
        settings: t.settings
    };

    ccSetText("#pageTitle", t.dashboard);
    ccSetText("#welcomeHeading", t.welcome);
    ccSetText("#sidebarUserRole", t.citizen);
    ccSetText("#logoutButton", t.logout);

    document.querySelectorAll(".nav-link").forEach(button => {
        const span = button.querySelector("span");
        const page = button.dataset.page;

        if (span && nav[page]) {
            span.textContent = nav[page];
        }
    });

    const menuHeadings = [
        t.mainMenu,
        t.management,
        t.information
    ];

    document.querySelectorAll(".nav-heading").forEach((element, index) => {
        if (menuHeadings[index]) {
            element.textContent = menuHeadings[index];
        }
    });

    const statLabels = [
        t.total,
        t.open,
        t.progress,
        t.resolved
    ];

    document.querySelectorAll(".stats-grid .stat-card span").forEach((element, index) => {
        if (statLabels[index]) {
            element.textContent = statLabels[index];
        }
    });

    ccSetPlaceholder("complaintSearch", t.searchComplaints);
    ccSetPlaceholder("issueTitle", t.enterTitle);
    ccSetPlaceholder("issueDescription", t.describe);
    ccSetPlaceholder("locationSearchInput", t.searchLocation);
    ccSetPlaceholder("mapSearchInput", t.searchLocation);
    ccSetPlaceholder("helpBotInput", t.describe);

    ccSetText("#addComplaintButton", t.reportIssue);
    ccSetText("#newIssueButton", t.reportIssue);

    const modalTitle = document.querySelector("#complaintModal .modal-header h2");

    if (modalTitle) {
        modalTitle.textContent = t.reportCommunity;
    }

    const modalSubtitle = document.querySelector("#complaintModal .modal-header p");

    if (modalSubtitle) {
        modalSubtitle.textContent = t.provideDetails;
    }

    const submitButton = document.querySelector("#complaintForm button[type='submit']");

    if (submitButton) {
        const icon = submitButton.querySelector("i");

        submitButton.textContent = t.submit;

        if (icon) {
            submitButton.prepend(icon);
        }
    }

    const confirmButton = document.getElementById("confirmLocationButton");

    if (confirmButton) {
        const icon = confirmButton.querySelector("i");

        confirmButton.textContent = t.confirmLocation;

        if (icon) {
            confirmButton.prepend(icon);
        }
    }

    const searchButton = document.getElementById("locationSearchButton");

    if (searchButton) {
        searchButton.textContent = t.search;
    }

    const gpsButton = document.getElementById("currentLocationButton");

    if (gpsButton) {
        gpsButton.textContent = t.currentLocation;
    }

    ccSetText("#voiceInputButton", t.startVoice);
    ccSetText("#removeBeforePhoto", t.removePhoto);

    ccSetText("#notificationModal h2", t.notifications);
    ccSetText("#notificationModal .modal-header p", t.updates);

    const notificationEmpty = document.querySelector("#notificationList .empty-state");

    if (notificationEmpty) {
        notificationEmpty.textContent = t.noNotifications;
    }

    ccSetText("#overview .section-heading h2", t.recent);
    ccSetText("#overview .section-heading p", t.latest);
    ccSetText("#complaints .section-heading h2", t.communityComplaints);
    ccSetText("#complaints .section-heading p", t.reportTrack);
    ccSetText("#analytics .section-heading h2", t.analyticsTitle);
    ccSetText("#analytics .section-heading p", t.analyticsText);
    ccSetText("#exportCSVButton", t.export);
    ccSetText("#exportCsvButton", t.export);

    /* Status dropdown */

    const status = document.getElementById("statusFilter");

    if (status) {
        const statusLabels = [
            t.allStatuses,
            t.open,
            t.progress,
            t.resolved
        ];

        statusLabels.forEach((label, index) => {
            if (status.options[index]) {
                status.options[index].textContent = label;
            }
        });
    }

    /* Category dropdown */

    const categoryKeys = [
        "roads",
        "water",
        "electricity",
        "sanitation",
        "waste",
        "streetLighting",
        "drainage",
        "other"
    ];

    ["categoryFilter", "issueCategory"].forEach(id => {
        const select = document.getElementById(id);

        if (!select) return;

        const startIndex = id === "categoryFilter" ? 1 : 1;

        if (select.options[0]) {
            select.options[0].textContent =
                id === "categoryFilter" ? t.allCategories : t.selectCategory;
        }

        categoryKeys.forEach((key, index) => {
            const option = select.options[index + startIndex];

            if (option) {
                option.textContent = t[key];
            }
        });
    });

    /* Priority dropdown */

    const priority = document.getElementById("issuePriority");

    if (priority) {
        const priorityKeys = ["medium", "low", "high", "urgent"];

        priorityKeys.forEach((key, index) => {
            if (priority.options[index]) {
                priority.options[index].textContent = t[key];
            }
        });
    }

    /* Table headings */

    document.querySelectorAll("#overview table thead th").forEach((th, index) => {
        const headers = [
            "ID",
            t.issue,
            t.category,
            t.location,
            t.status,
            t.date
        ];

        if (headers[index]) {
            th.textContent = headers[index];
        }
    });

    document.querySelectorAll("#complaints table thead th").forEach((th, index) => {
        const headers = [
            "ID",
            t.issue,
            t.reporter,
            t.category,
            t.priority,
            t.location,
            t.status,
            t.date,
            t.actions
        ];

        if (headers[index]) {
            th.textContent = headers[index];
        }
    });

    /* Chart headings */

    const chartTitles = [
        t.categoryChart,
        t.statusChart,
        t.monthlyChart,
        t.departmentChart
    ];

    document.querySelectorAll(".chart-card h3").forEach((heading, index) => {
        if (chartTitles[index]) {
            heading.textContent = chartTitles[index];
        }
    });
}

/* -------------------- APPLY LANGUAGE -------------------- */

function ccApplyLanguage(language) {
    if (!CC_TRANSLATIONS[language]) {
        language = "en";
    }

    ccCurrentLanguage = language;

    try {
        localStorage.setItem("civicconnect_language", language);
    } catch (error) {
        console.warn("Language preference could not be saved.", error);
    }

    document.documentElement.lang = language;

    ccTranslateStatic();

    /*
       Re-render only the visible content that needs updated labels.
       Do not reload the page or reset the user's current form.
    */

    if (typeof renderComplaints === "function") {
        renderComplaints();
    }

    if (typeof renderOverview === "function") {
        renderOverview();
    }

    if (typeof loadNotifications === "function") {
        loadNotifications();
    }

    if (
        typeof loadStats === "function" &&
        typeof currentRole !== "undefined" &&
        currentRole === "admin"
    ) {
        loadStats();
    }
}

/* -------------------- LANGUAGE SELECTOR -------------------- */

document.addEventListener("DOMContentLoaded", () => {
    const selector = document.getElementById("languageSelect");

    let savedLanguage = "en";

    try {
        savedLanguage =
            localStorage.getItem("civicconnect_language") || "en";
    } catch (error) {
        console.warn("Could not read saved language.", error);
    }

    if (!CC_TRANSLATIONS[savedLanguage]) {
        savedLanguage = "en";
    }

    if (selector) {
        selector.value = savedLanguage;

        selector.addEventListener("change", () => {
            ccApplyLanguage(selector.value);
        });
    }

    ccApplyLanguage(savedLanguage);
});