// =====================================================
// VeriSight AI Dashboard
// dashboard.js
// Part 1 - Configuration, Authentication & API
// =====================================================

// -------------------------------
// Configuration
// -------------------------------

const API_URL = "https://verisight-api-8r6g.onrender.com";

// -------------------------------
// Authentication
// -------------------------------

const token = localStorage.getItem("token");

// Redirect if user is not logged in
if (!token) {
    window.location.href = "../auth/signin.html";
}

// -------------------------------
// Cached DOM Elements
// -------------------------------

const heroName = document.getElementById("heroName");
const topUserName = document.getElementById("topUserName");
const menuFullName = document.getElementById("menuFullName");
const menuEmail = document.getElementById("menuEmail");

const totalAnalyses = document.getElementById("totalAnalyses");
const aiImages = document.getElementById("aiImages");
const humanContent = document.getElementById("humanContent");
const accuracy = document.getElementById("accuracy");

const usageUsed = document.getElementById("usageUsed");
const usageLimit = document.getElementById("usageLimit");
const usagePercent = document.getElementById("usagePercent");
const usageFill = document.getElementById("usageFill");
const planName = document.getElementById("planName");

const activityList = document.getElementById("activityList");

// -------------------------------
// Initialize Dashboard
// -------------------------------

document.addEventListener("DOMContentLoaded", () => {

    initializeDashboard();

});

// -------------------------------
// Initialize Function
// -------------------------------

async function initializeDashboard() {

    try {

        showLoading();

        await loadDashboard();

        hideLoading();

    } catch (error) {

        hideLoading();

        console.error(error);

        showError("Failed to load dashboard.");

    }

}

// -------------------------------
// Load Dashboard Data
// -------------------------------

async function loadDashboard() {

    const response = await fetch(`${API_URL}/api/dashboard`, {

        method: "GET",

        headers: {

            "Content-Type": "application/json",

            Authorization: `Bearer ${token}`

        }

    });

    const data = await response.json();

    if (!response.ok || !data.success) {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "../auth/signin.html";

        return;

    }

    // Pass data to UI
    populateUserInfo(data.user);

    populateStatistics(data.stats);

    populateRecentActivity(data.recentActivity);

    updateUsageProgress(data.usage);

}

// =====================================================
// Populate User Information
// =====================================================

function populateUserInfo(user) {

    if (!user) return;

    if (heroName) {
        heroName.textContent = user.fullname || "User";
    }

    if (topUserName) {
        topUserName.textContent = user.fullname || "User";
    }

    if (menuFullName) {
        menuFullName.textContent = user.fullname || "User";
    }

    if (menuEmail) {
        menuEmail.textContent = user.email || "No Email";
    }

}

// =====================================================
// Populate Dashboard Statistics
// =====================================================

function populateStatistics(stats) {

    if (!stats) return;

    if (totalAnalyses) {
        totalAnalyses.textContent =
            formatNumber(stats.analyses ?? 0);
    }

    if (aiImages) {
        aiImages.textContent =
            formatNumber(stats.aiImages ?? 0);
    }

    if (humanContent) {
        humanContent.textContent =
            formatNumber(stats.humanContent ?? 0);
    }

    if (accuracy) {
        accuracy.textContent =
            `${stats.accuracy ?? 0}%`;
    }

}

// =====================================================
// Update Usage Progress
// =====================================================

function updateUsageProgress(usage) {

    if (!usage) return;

    const scansUsed = usage.scansUsed ?? 0;
    const scansLimit = usage.scansLimit ?? 100;

    let percent = 0;

    if (scansLimit > 0) {

        percent = Math.round(
            (scansUsed / scansLimit) * 100
        );

    }

    if (usageUsed) {
        usageUsed.textContent = scansUsed;
    }

    if (usageLimit) {
        usageLimit.textContent = scansLimit;
    }

    if (usagePercent) {
        usagePercent.textContent = `${percent}%`;
    }

    if (usageFill) {
        usageFill.style.width = `${percent}%`;
    }

    if (planName) {
        planName.textContent =
            usage.plan || "Free";
    }

}

// =====================================================
// Populate Recent Activity
// =====================================================

function populateRecentActivity(activities) {

    if (!activityList) return;

    activityList.innerHTML = "";

    if (!activities || activities.length === 0) {

        activityList.innerHTML = `
            <div class="activity-empty">
                <p>No recent activity found.</p>
            </div>
        `;

        return;

    }

    activities.forEach(activity => {

        const item = document.createElement("div");

        item.className = "activity-item";

        item.innerHTML = `
            <div class="activity-left">

                <h4>${activity.filename}</h4>

                <p>${activity.result}</p>

            </div>

            <div class="activity-right">

                <span>${activity.score}%</span>

            </div>
        `;

        activityList.appendChild(item);

    });

}

// =====================================================
// Utility Functions
// =====================================================

// Format Numbers
function formatNumber(number) {

    return Number(number).toLocaleString();

}

// Format Date
function formatDate(dateString) {

    if (!dateString) return "-";

    const date = new Date(dateString);

    return date.toLocaleDateString("en-US", {

        year: "numeric",
        month: "short",
        day: "numeric"

    });

}

// Show Loading
function showLoading() {

    const loader = document.getElementById("loader");

    if (loader) {

        loader.style.display = "flex";

    }

}

// Hide Loading
function hideLoading() {

    const loader = document.getElementById("loader");

    if (loader) {

        loader.style.display = "none";

    }

}

// Success Alert
function showSuccess(message) {

    console.log(message);

}

// Error Alert
function showError(message) {

    console.error(message);

    alert(message);

}

