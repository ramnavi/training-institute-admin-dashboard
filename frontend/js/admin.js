const API_URL = "http://127.0.0.1:8000";

const token = localStorage.getItem("adminToken");

// ========================================
// CHECK LOGIN
// ========================================

if (!token) {
    window.location.href = "admin-login.html";
}

// ========================================
// GET HTML ELEMENTS
// ========================================

const tableBody = document.getElementById("enquiryTableBody");

const enquiryCount = document.getElementById("enquiryCount");

const morningCount = document.getElementById("morningCount");

const eveningCount = document.getElementById("eveningCount");

const beginnerCount = document.getElementById("beginnerCount");

const someExperienceCount =
    document.getElementById("someExperienceCount");

const experiencedCount =
    document.getElementById("experiencedCount");

const searchInput =
    document.getElementById("searchInput");

const batchFilter =
    document.getElementById("batchFilter");

const experienceFilter =
    document.getElementById("experienceFilter");

const clearFilters =
    document.getElementById("clearFilters");

const statusFilter =
    document.getElementById("statusFilter");

// ========================================
// PAGINATION ELEMENTS
// ========================================

const previousPage =
    document.getElementById("previousPage");

const nextPage =
    document.getElementById("nextPage");

const pageInfo =
    document.getElementById("pageInfo");

// ========================================
// ENQUIRY MODAL ELEMENTS
// ========================================

const enquiryModal =
    document.getElementById("enquiryModal");

const closeModal =
    document.getElementById("closeModal");

const detailStudentName =
    document.getElementById("detailStudentName");

const detailAge =
    document.getElementById("detailAge");

const detailParentName =
    document.getElementById("detailParentName");

const detailPhone =
    document.getElementById("detailPhone");

const detailBatch =
    document.getElementById("detailBatch");

const detailExperience =
    document.getElementById("detailExperience");

const detailMessage =
    document.getElementById("detailMessage");

const detailDate =
    document.getElementById("detailDate");

// ========================================
// FOLLOW-UP ELEMENTS
// ========================================

const followUpDate =
    document.getElementById("followUpDate");

const adminNotes =
    document.getElementById("adminNotes");

const saveFollowUp =
    document.getElementById("saveFollowUp");

const followUpMessage =
    document.getElementById("followUpMessage");

// ========================================
// CURRENT ENQUIRY
// ========================================

let currentEnquiryId = null;

const newCount =
    document.getElementById("newCount");

const contactedCount =
    document.getElementById("contactedCount");

const convertedCount =
    document.getElementById("convertedCount");

const closedCount =
    document.getElementById("closedCount");

const conversionRate =
    document.getElementById("conversionRate");

// ========================================
// LOGOUT BUTTON
// ========================================

const logoutButton =
    document.getElementById("logoutButton");

// ========================================
// CHART ELEMENTS
// ========================================

const batchChartCanvas =
    document.getElementById("batchChart");

const experienceChartCanvas =
    document.getElementById("experienceChart");



// ========================================
// CHART INSTANCES
// ========================================

let batchChart = null;

let experienceChart = null;

let statusChart = null;

// ========================================
// STORE ENQUIRIES
// ========================================

let enquiries = [];

// ========================================
// PAGINATION VARIABLES
// ========================================

const itemsPerPage = 10;

let currentPage = 1;

let filteredEnquiries = [];

// ========================================
// NORMALIZE EXPERIENCE VALUE
// ========================================

function normalizeExperience(value) {

    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[-_]+/g, " ")
        .replace(/\s+/g, " ");

}

// ========================================
// NORMALIZE BATCH VALUE
// ========================================

function normalizeBatch(value) {

    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[-_]+/g, " ")
        .replace(/\s+/g, " ");

}

// ========================================
// NORMALIZE STATUS VALUE
// ========================================

function normalizeStatus(value) {

    return String(value || "")
        .toLowerCase()
        .trim()
        .replace(/[-_]+/g, " ")
        .replace(/\s+/g, " ");

}

// ========================================
// LOAD ENQUIRIES
// ========================================

async function loadEnquiries() {

    // ========================================
    // SHOW LOADING STATE
    // ========================================

    if (tableBody) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="11" class="table-loading">
                    Loading enquiries...
                </td>
            </tr>
        `;

    }

    try {

        const response = await fetch(
            `${API_URL}/api/enquiries`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        // ========================================
        // TOKEN EXPIRED / INVALID
        // ========================================

        if (response.status === 401) {

            localStorage.removeItem("adminToken");

            alert(
                "Session expired. Please login again."
            );

            window.location.href =
                "admin-login.html";

            return;
        }

        // ========================================
        // API ERROR
        // ========================================

        if (!response.ok) {

            let errorMessage =
                "Unable to load enquiries.";

            try {

                const errorData =
                    await response.json();

                errorMessage =
                    errorData.detail ||
                    errorData.message ||
                    errorMessage;

            } catch (error) {

                console.error(
                    "Error reading enquiry error response:",
                    error
                );

            }

            throw new Error(
                errorMessage
            );

        }

        // ========================================
        // GET DATA
        // ========================================

        enquiries = await response.json();

        console.log(
            "Enquiries received:",
            enquiries
        );

        // ========================================
        // UPDATE STATISTICS
        // ========================================

        updateStatistics(enquiries);

        // ========================================
        // UPDATE FOLLOW-UPS
        // ========================================

        updateUpcomingFollowUps(enquiries);

        // ========================================
        // UPDATE CHARTS
        // ========================================

        updateCharts(enquiries);

        // ========================================
        // INITIAL DATA
        // ========================================

        filteredEnquiries = enquiries;

        currentPage = 1;

        // ========================================
        // DISPLAY TABLE
        // ========================================

        displayEnquiries(enquiries);

    } catch (error) {

        console.error(
            "Error loading enquiries:",
            error
        );

        // ========================================
        // NETWORK / API ERROR STATE
        // ========================================

        if (tableBody) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="11" class="table-error">
                        Unable to load enquiries.
                        Please check your connection
                        and try again.
                    </td>
                </tr>
            `;

        }

        // ========================================
        // RESET PAGINATION
        // ========================================

        if (pageInfo) {

            pageInfo.textContent =
                "Page 0 of 0";

        }

        if (previousPage) {

            previousPage.disabled = true;

        }

        if (nextPage) {

            nextPage.disabled = true;

        }

    }

}

// ========================================
// UPDATE DASHBOARD STATISTICS
// ========================================

function updateStatistics(data) {

    // ========================================
    // TOTAL ENQUIRIES
    // ========================================
if (enquiryCount) {
    enquiryCount.textContent = data.length;
}


    // ========================================
    // MORNING
    // ========================================

if (morningCount) {
    morningCount.textContent =
        data.filter(function (enquiry) {
            return normalizeBatch(enquiry.batch) === "morning";
        }).length;
}
    // ========================================
    // EVENING
    // ========================================

if (eveningCount) {
    eveningCount.textContent =
        data.filter(function (enquiry) {
            return normalizeBatch(enquiry.batch) === "evening";
        }).length;
}

    // ========================================
    // BEGINNER
    // ========================================

if (beginnerCount) {
    beginnerCount.textContent =
        data.filter(function (enquiry) {
            return normalizeExperience(enquiry.experience) === "beginner";
        }).length;
}

    // ========================================
    // SOME EXPERIENCE
    // ========================================

if (someExperienceCount) {
    someExperienceCount.textContent =
        data.filter(function (enquiry) {
            return normalizeExperience(enquiry.experience) === "some experience";
        }).length;
}

    // ========================================
    // EXPERIENCED
    // ========================================

if (experiencedCount) {
    experiencedCount.textContent =
        data.filter(function (enquiry) {
            return normalizeExperience(enquiry.experience) === "experienced";
        }).length;
}

    // ========================================
    // STATUS COUNTS
    // ========================================

    const newEnquiries =
        data.filter(function (enquiry) {

            return normalizeStatus(
                enquiry.status || "New"
            ) === "new";

        }).length;

    const contactedEnquiries =
        data.filter(function (enquiry) {

            return normalizeStatus(
                enquiry.status || "New"
            ) === "contacted";

        }).length;

    const convertedEnquiries =
        data.filter(function (enquiry) {

            return normalizeStatus(
                enquiry.status || "New"
            ) === "converted";

        }).length;

    const closedEnquiries =
        data.filter(function (enquiry) {

            return normalizeStatus(
                enquiry.status || "New"
            ) === "closed";

        }).length;

    // ========================================
    // UPDATE STATUS CARDS
    // ========================================

    newCount.textContent =
        newEnquiries;

    contactedCount.textContent =
        contactedEnquiries;

    convertedCount.textContent =
        convertedEnquiries;

    closedCount.textContent =
        closedEnquiries;

    // ========================================
    // CONVERSION RATE
    // ========================================

    const total =
        data.length;

    const rate =
        total === 0
            ? 0
            : (convertedEnquiries / total) * 100;

    conversionRate.textContent =
        `${rate.toFixed(1)}%`;

    // ========================================
    // UPDATE STATUS CHART
    // ========================================

    updateStatusChart(
        newEnquiries,
        contactedEnquiries,
        convertedEnquiries,
        closedEnquiries
    );

}

// ========================================
// UPCOMING FOLLOW-UPS
// ========================================

function updateUpcomingFollowUps(data) {

    const container =
        document.getElementById(
            "upcomingFollowUps"
        );

    if (!container) {
        return;
    }

    container.innerHTML = "";

    // ========================================
    // GET FOLLOW-UPS
    // ========================================

    const now = new Date();

    const upcoming =
        data
            .filter(function (enquiry) {

                if (!enquiry.follow_up_date) {
                    return false;
                }

                const followUp =
                    new Date(
                        enquiry.follow_up_date
                    );

                return (
                    !isNaN(followUp.getTime()) &&
                    followUp >= now &&
                    normalizeStatus(
                        enquiry.status
                    ) !== "closed"
                );

            })
            .sort(function (a, b) {

                return (
                    new Date(a.follow_up_date) -
                    new Date(b.follow_up_date)
                );

            })
            .slice(0, 5);

    // ========================================
    // NO FOLLOW-UPS
    // ========================================

    if (upcoming.length === 0) {

        container.innerHTML = `
            <div class="no-follow-ups">
                <p>No upcoming follow-ups.</p>
            </div>
        `;

        return;
    }

    // ========================================
    // DISPLAY FOLLOW-UPS
    // ========================================

    upcoming.forEach(function (enquiry) {

        const card =
            document.createElement("div");

        card.className =
            "follow-up-card";

        card.innerHTML = `

            <div class="follow-up-info">

                <h4>
                    ${enquiry.student_name || ""}
                </h4>

                <p>
                    Parent:
                    ${enquiry.parent_name || ""}
                </p>

                <p>
                    Phone:
                    ${enquiry.phone || ""}
                </p>

            </div>

            <div class="follow-up-date">

                <strong>
                    ${formatDate(
                        enquiry.follow_up_date
                    )}
                </strong>

                <span>
                    ${enquiry.status || "New"}
                </span>

            </div>

            <button
                class="view-follow-up"
                data-id="${enquiry.id}"
            >
                View
            </button>

        `;

        container.appendChild(card);

    });

}

// ========================================
// UPDATE DASHBOARD CHARTS
// ========================================

function updateCharts(data) {

    // ========================================
    // CHECK CHART.JS
    // ========================================

    if (typeof Chart === "undefined") {

        console.error(
            "Chart.js is not loaded."
        );

        return;
    }

    // ========================================
    // CHECK CANVAS ELEMENTS
    // ========================================

    if (
        !batchChartCanvas ||
        !experienceChartCanvas
    ) {

        console.error(
            "Chart canvas elements not found."
        );

        return;
    }

    // ========================================
    // BATCH COUNTS
    // ========================================

    const morning =
        data.filter(function (enquiry) {

            return normalizeBatch(
                enquiry.batch
            ) === "morning";

        }).length;

    const evening =
        data.filter(function (enquiry) {

            return normalizeBatch(
                enquiry.batch
            ) === "evening";

        }).length;

    // ========================================
    // EXPERIENCE COUNTS
    // ========================================

    const beginner =
        data.filter(function (enquiry) {

            return normalizeExperience(
                enquiry.experience
            ) === "beginner";

        }).length;

    const someExperience =
        data.filter(function (enquiry) {

            return normalizeExperience(
                enquiry.experience
            ) === "some experience";

        }).length;

    const experienced =
        data.filter(function (enquiry) {

            return normalizeExperience(
                enquiry.experience
            ) === "experienced";

        }).length;

    // ========================================
    // DESTROY OLD BATCH CHART
    // ========================================

    if (batchChart) {

        batchChart.destroy();

        batchChart = null;

    }

    // ========================================
    // CREATE BATCH CHART
    // ========================================

    batchChart =
        new Chart(
            batchChartCanvas,
            {
                type: "doughnut",

                data: {

                    labels: [
                        "Morning",
                        "Evening"
                    ],

                    datasets: [
                        {
                            label:
                                "Batch Distribution",

                            data: [
                                morning,
                                evening
                            ]
                        }
                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {
                            position: "bottom"
                        }

                    }

                }

            }
        );

    // ========================================
    // DESTROY OLD EXPERIENCE CHART
    // ========================================

    if (experienceChart) {

        experienceChart.destroy();

        experienceChart = null;

    }

    // ========================================
    // CREATE EXPERIENCE CHART
    // ========================================

    experienceChart =
        new Chart(
            experienceChartCanvas,
            {
                type: "bar",

                data: {

                    labels: [
                        "Beginner",
                        "Some Experience",
                        "Experienced"
                    ],

                    datasets: [
                        {
                            label: "Students",

                            data: [
                                beginner,
                                someExperience,
                                experienced
                            ]
                        }
                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    scales: {

                        y: {

                            beginAtZero: true,

                            ticks: {
                                stepSize: 1
                            }

                        }

                    },

                    plugins: {

                        legend: {
                            display: false
                        }

                    }

                }

            }
        );

}

// ========================================
// DISPLAY ENQUIRIES WITH PAGINATION
// ========================================

function displayEnquiries(data) {

    tableBody.innerHTML = "";

    // ========================================
    // STORE CURRENT FILTERED DATA
    // ========================================

    filteredEnquiries = data;

    // ========================================
    // TOTAL PAGES
    // ========================================

    const totalPages =
        Math.ceil(
            data.length / itemsPerPage
        );

    // ========================================
    // NO DATA
    // ========================================

if (totalPages === 0) {

    tableBody.innerHTML = `
        <tr>
            <td colspan="11">
                <div class="empty-state">
                    <p>No enquiries found.</p>
                </div>
            </td>
        </tr>
    `;

    pageInfo.textContent =
        "Page 0 of 0";

    previousPage.disabled = true;

    nextPage.disabled = true;

    return;
}
    // ========================================
    // CHECK CURRENT PAGE
    // ========================================

    if (currentPage > totalPages) {

        currentPage = totalPages;

    }

    // ========================================
    // CALCULATE RANGE
    // ========================================

    const startIndex =
        (currentPage - 1) *
        itemsPerPage;

    const endIndex =
        startIndex +
        itemsPerPage;

    // ========================================
    // CURRENT PAGE DATA
    // ========================================

    const pageData =
        data.slice(
            startIndex,
            endIndex
        );

    // ========================================
    // DISPLAY ROWS
    // ========================================

    pageData.forEach(function (enquiry) {

        const row =
            document.createElement("tr");

        row.innerHTML = `

            <td>
                ${enquiry.id}
            </td>

            <td>
                ${enquiry.student_name || ""}
            </td>

            <td>
                ${enquiry.age || ""}
            </td>

            <td>
                ${enquiry.parent_name || ""}
            </td>

            <td>
                ${enquiry.phone || ""}
            </td>

            <td>
                ${enquiry.batch || ""}
            </td>

            <td>
                ${enquiry.experience || ""}
            </td>

            <td>

                <select
                    class="status-select"
                    data-id="${enquiry.id}"
                >

                    <option
                        value="New"
                        ${
                            normalizeStatus(
                                enquiry.status || "New"
                            ) === "new"
                                ? "selected"
                                : ""
                        }
                    >
                        New
                    </option>

                    <option
                        value="Contacted"
                        ${
                            normalizeStatus(
                                enquiry.status || "New"
                            ) === "contacted"
                                ? "selected"
                                : ""
                        }
                    >
                        Contacted
                    </option>

                    <option
                        value="Converted"
                        ${
                            normalizeStatus(
                                enquiry.status || "New"
                            ) === "converted"
                                ? "selected"
                                : ""
                        }
                    >
                        Converted
                    </option>

                    <option
                        value="Closed"
                        ${
                            normalizeStatus(
                                enquiry.status || "New"
                            ) === "closed"
                                ? "selected"
                                : ""
                        }
                    >
                        Closed
                    </option>

                </select>

            </td>

            <td>
                ${enquiry.message || ""}
            </td>

            <td>
                ${formatDate(
                    enquiry.created_at
                )}
            </td>

            <td>

                <button
                    class="view-enquiry"
                    data-id="${enquiry.id}"
                >
                    View
                </button>

                <button
                    class="delete-enquiry"
                    data-id="${enquiry.id}"
                >
                    Delete
                </button>

            </td>

        `;

        tableBody.appendChild(row);

    });

    // ========================================
    // PAGE INFORMATION
    // ========================================

    pageInfo.textContent =
        `Page ${currentPage} of ${totalPages}`;

    // ========================================
    // PREVIOUS BUTTON
    // ========================================

    previousPage.disabled =
        currentPage === 1;

    // ========================================
    // NEXT BUTTON
    // ========================================

    nextPage.disabled =
        currentPage === totalPages;

}

// ========================================
// FORMAT DATE
// ========================================

function formatDate(date) {

    if (!date) {
        return "";
    }

    return new Date(date).toLocaleString();

}

// ========================================
// APPLY SEARCH + FILTERS
// ========================================

function applyFilters() {

    // ========================================
    // RESET PAGE
    // ========================================

    currentPage = 1;

    // ========================================
    // SEARCH VALUE
    // ========================================

    const search =
        searchInput.value
            .toLowerCase()
            .trim();

    // ========================================
    // BATCH FILTER
    // ========================================

    const batch =
        normalizeBatch(
            batchFilter.value
        );

    // ========================================
    // EXPERIENCE FILTER
    // ========================================

    const experience =
        normalizeExperience(
            experienceFilter.value
        );

    // ========================================
    // STATUS FILTER
    // ========================================

    const status =
        normalizeStatus(
            statusFilter.value
        );

    // ========================================
    // FILTER DATA
    // ========================================

    const filtered =
        enquiries.filter(function (enquiry) {

            // ========================================
            // NORMALIZE DATA
            // ========================================

            const studentName =
                String(
                    enquiry.student_name || ""
                )
                    .toLowerCase()
                    .trim();

            const parentName =
                String(
                    enquiry.parent_name || ""
                )
                    .toLowerCase()
                    .trim();

            const phone =
                String(
                    enquiry.phone || ""
                )
                    .toLowerCase()
                    .trim();

            const enquiryBatch =
                normalizeBatch(
                    enquiry.batch
                );

            const enquiryExperience =
                normalizeExperience(
                    enquiry.experience
                );

            const enquiryStatus =
                normalizeStatus(
                    enquiry.status || "new"
                );

            // ========================================
            // SEARCH
            // ========================================

            const matchesSearch =
                studentName.includes(search) ||
                parentName.includes(search) ||
                phone.includes(search) ||
                enquiryBatch.includes(search) ||
                enquiryExperience.includes(search);

            // ========================================
            // BATCH FILTER
            // ========================================

            const matchesBatch =
                batch === "all" ||
                enquiryBatch === batch;

            // ========================================
            // EXPERIENCE FILTER
            // ========================================

            const matchesExperience =
                experience === "all" ||
                enquiryExperience === experience;

            // ========================================
            // STATUS FILTER
            // ========================================

            const matchesStatus =
                status === "all" ||
                enquiryStatus === status;

            // ========================================
            // FINAL RESULT
            // ========================================

            return (
                matchesSearch &&
                matchesBatch &&
                matchesExperience &&
                matchesStatus
            );

        });

    // ========================================
    // DISPLAY RESULTS
    // ========================================

    displayEnquiries(filtered);

}

// ========================================
// VIEW ENQUIRY DETAILS
// ========================================

function viewEnquiry(id) {

    const enquiry =
        enquiries.find(function (item) {

            return item.id === id;

        });

    if (!enquiry) {

        console.error(
            "Enquiry not found:",
            id
        );

        return;

    }

    // ========================================
    // STORE CURRENT ENQUIRY ID
    // ========================================

    currentEnquiryId = id;

    // ========================================
    // FILL ENQUIRY DETAILS
    // ========================================

    detailStudentName.textContent =
        enquiry.student_name || "";

    detailAge.textContent =
        enquiry.age || "";

    detailParentName.textContent =
        enquiry.parent_name || "";

    detailPhone.textContent =
        enquiry.phone || "";

    detailBatch.textContent =
        enquiry.batch || "";

    // Display user-friendly experience text
    const normalizedExperience =
        normalizeExperience(
            enquiry.experience
        );

    if (
        normalizedExperience ===
        "some experience"
    ) {

        detailExperience.textContent =
            "Some Experience";

    } else if (
        normalizedExperience ===
        "beginner"
    ) {

        detailExperience.textContent =
            "Beginner";

    } else if (
        normalizedExperience ===
        "experienced"
    ) {

        detailExperience.textContent =
            "Experienced";

    } else {

        detailExperience.textContent =
            enquiry.experience || "";

    }

    detailMessage.textContent =
        enquiry.message ||
        "No message provided";

    detailDate.textContent =
        formatDate(
            enquiry.created_at
        );

    // ========================================
    // FILL FOLLOW-UP DATA
    // ========================================

    if (enquiry.follow_up_date) {

        const date =
            new Date(
                enquiry.follow_up_date
            );

        if (!isNaN(date.getTime())) {

            const year =
                date.getFullYear();

            const month =
                String(
                    date.getMonth() + 1
                ).padStart(2, "0");

            const day =
                String(
                    date.getDate()
                ).padStart(2, "0");

            const hours =
                String(
                    date.getHours()
                ).padStart(2, "0");

            const minutes =
                String(
                    date.getMinutes()
                ).padStart(2, "0");

            followUpDate.value =
                `${year}-${month}-${day}T${hours}:${minutes}`;

        } else {

            followUpDate.value = "";

        }

    } else {

        followUpDate.value = "";

    }

    // ========================================
    // FILL ADMIN NOTES
    // ========================================

    adminNotes.value =
        enquiry.admin_notes || "";

    // ========================================
    // CLEAR PREVIOUS MESSAGE
    // ========================================

    followUpMessage.textContent = "";

    // ========================================
    // OPEN MODAL
    // ========================================

    enquiryModal.classList.add("show");

}

// ========================================
// SAVE FOLLOW-UP
// ========================================

async function saveEnquiryFollowUp() {

    // ========================================
    // CHECK CURRENT ENQUIRY
    // ========================================

    if (!currentEnquiryId) {

        alert(
            "No enquiry selected."
        );

        return;

    }

    // ========================================
    // GET FORM VALUES
    // ========================================

    const selectedDate =
        followUpDate.value;

    const notes =
        adminNotes.value.trim();

    // ========================================
    // PREPARE DATE
    // ========================================

    let followUpDateValue = null;

    if (selectedDate) {

        const date =
            new Date(selectedDate);

        if (isNaN(date.getTime())) {

            alert(
                "Please enter a valid follow-up date."
            );

            return;

        }

        followUpDateValue =
            date.toISOString();

    }

    // ========================================
    // DISABLE BUTTON
    // ========================================

    saveFollowUp.disabled = true;

    saveFollowUp.textContent =
        "Saving...";

    followUpMessage.textContent = "";

    try {

        // ========================================
        // SEND REQUEST
        // ========================================

        const response =
            await fetch(
                `${API_URL}/api/enquiries/${currentEnquiryId}/follow-up`,
                {
                    method: "PUT",

                    headers: {

                        "Authorization":
                            `Bearer ${token}`,

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        follow_up_date:
                            followUpDateValue,

                        admin_notes:
                            notes

                    })

                }
            );

        // ========================================
        // TOKEN EXPIRED
        // ========================================

        if (response.status === 401) {

            localStorage.removeItem(
                "adminToken"
            );

            alert(
                "Session expired. Please login again."
            );

            window.location.href =
                "admin-login.html";

            return;

        }

        // ========================================
        // OTHER ERRORS
        // ========================================

        if (!response.ok) {

            let errorMessage =
                "Failed to save follow-up.";

            try {

                const errorData =
                    await response.json();

                errorMessage =
                    errorData.detail ||
                    errorMessage;

            } catch (error) {

                console.error(
                    "Error reading server response:",
                    error
                );

            }

            throw new Error(
                errorMessage
            );

        }

        // ========================================
        // SERVER RESPONSE
        // ========================================

        const result =
            await response.json();

        console.log(
            "Follow-up saved:",
            result
        );

        // ========================================
        // UPDATE LOCAL ENQUIRY
        // ========================================

        const enquiry =
            enquiries.find(
                function (item) {

                    return (
                        item.id ===
                        currentEnquiryId
                    );

                }
            );

        if (enquiry) {

            enquiry.follow_up_date =
                result.follow_up_date;

            enquiry.admin_notes =
                result.admin_notes;

        }

        // ========================================
        // SUCCESS MESSAGE
        // ========================================

        followUpMessage.textContent =
            "Follow-up saved successfully!";

        // ========================================
        // RESET BUTTON
        // ========================================

        saveFollowUp.textContent =
            "Saved ✓";

        // ========================================
        // RESTORE BUTTON
        // ========================================

        setTimeout(
            function () {

                saveFollowUp.textContent =
                    "Save Follow-up";

            },
            2000
        );

    } catch (error) {

        console.error(
            "Follow-up save error:",
            error
        );

        followUpMessage.textContent =
            error.message ||
            "Unable to save follow-up.";

    } finally {

        saveFollowUp.disabled = false;

    }

}

// ========================================
// DELETE ENQUIRY
// ========================================

async function deleteEnquiry(id) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this enquiry?"
        );

    if (!confirmed) {
        return;
    }

    try {

        // ========================================
        // DELETE REQUEST
        // ========================================

        const response =
            await fetch(
                `${API_URL}/api/enquiries/${id}`,
                {
                    method: "DELETE",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );

        // ========================================
        // TOKEN EXPIRED
        // ========================================

        if (response.status === 401) {

            localStorage.removeItem(
                "adminToken"
            );

            alert(
                "Session expired. Please login again."
            );

            window.location.href =
                "admin-login.html";

            return;
        }

        // ========================================
        // NOT FOUND
        // ========================================

        if (response.status === 404) {

            alert(
                "Enquiry not found."
            );

            await loadEnquiries();

            return;
        }

        // ========================================
        // OTHER ERROR
        // ========================================

        if (!response.ok) {

            let errorMessage =
                "Failed to delete enquiry";

            try {

                const errorData =
                    await response.json();

                errorMessage =
                    errorData.detail ||
                    errorMessage;

            } catch (error) {

                console.error(
                    "Error reading server response:",
                    error
                );

            }

            throw new Error(
                errorMessage
            );

        }

        // ========================================
        // SERVER RESPONSE
        // ========================================

        const result =
            await response.json();

        console.log(
            "Delete response:",
            result
        );

        // ========================================
        // SUCCESS
        // ========================================

        alert(
            "Enquiry deleted successfully!"
        );

        // ========================================
        // CLOSE MODAL
        // ========================================

        if (
            enquiryModal.classList.contains(
                "show"
            )
        ) {

            enquiryModal.classList.remove(
                "show"
            );

        }

        // ========================================
        // RELOAD DATA
        // ========================================

        await loadEnquiries();

    } catch (error) {

        console.error(
            "Delete error:",
            error
        );

        alert(
            error.message ||
            "Unable to delete enquiry."
        );

    }

}

// ========================================
// UPDATE ENQUIRY STATUS
// ========================================

async function updateEnquiryStatus(
    id,
    status
) {

    try {

        const response =
            await fetch(
                `${API_URL}/api/enquiries/${id}/status`,
                {
                    method: "PUT",

                    headers: {

                        "Authorization":
                            `Bearer ${token}`,

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({
                        status: status
                    })

                }
            );

        // ========================================
        // TOKEN EXPIRED
        // ========================================

        if (response.status === 401) {

            localStorage.removeItem(
                "adminToken"
            );

            alert(
                "Session expired. Please login again."
            );

            window.location.href =
                "admin-login.html";

            return;
        }

        // ========================================
        // OTHER ERROR
        // ========================================

        if (!response.ok) {

            let errorMessage =
                "Failed to update status";

            try {

                const errorData =
                    await response.json();

                errorMessage =
                    errorData.detail ||
                    errorMessage;

            } catch (error) {

                console.error(
                    "Error reading server response:",
                    error
                );

            }

            throw new Error(
                errorMessage
            );

        }

        // ========================================
        // SUCCESS
        // ========================================

        const result =
            await response.json();

        console.log(
            "Status updated:",
            result
        );

        // ========================================
        // UPDATE LOCAL DATA
        // ========================================

        const enquiry =
            enquiries.find(
                function (item) {

                    return item.id === id;

                }
            );

        if (enquiry) {

            enquiry.status =
                status;

        }

        // ========================================
        // UPDATE STATISTICS
        // ========================================

        updateStatistics(
            enquiries
        );

        // ========================================
        // UPDATE FILTERED TABLE
        // ========================================

        applyFilters();

        console.log(
            `Enquiry ${id} status changed to ${status}`
        );

    } catch (error) {

        console.error(
            "Status update error:",
            error
        );

        alert(
            error.message ||
            "Unable to update enquiry status."
        );

    }

}

// ========================================
// STATUS DISTRIBUTION CHART
// ========================================

function updateStatusChart(
    newCountValue,
    contactedCountValue,
    convertedCountValue,
    closedCountValue
) {

    const canvas =
        document.getElementById(
            "statusChart"
        );

    if (!canvas) {
        return;
    }

    const context =
        canvas.getContext("2d");

    // ========================================
    // DESTROY EXISTING CHART
    // ========================================

    if (statusChart) {

        statusChart.destroy();

    }

    // ========================================
    // CREATE CHART
    // ========================================

    statusChart =
        new Chart(
            context,
            {
                type: "doughnut",

                data: {

                    labels: [
                        "New",
                        "Contacted",
                        "Converted",
                        "Closed"
                    ],

                    datasets: [
                        {

                            data: [
                                newCountValue,
                                contactedCountValue,
                                convertedCountValue,
                                closedCountValue
                            ]

                        }
                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {
                            position: "bottom"
                        }

                    }

                }

            }
        );

}

// ========================================
// VIEW + DELETE BUTTON CLICK
// ========================================

document.addEventListener(
    "click",
    function (event) {

        // ========================================
        // VIEW FOLLOW-UP
        // ========================================

        if (
            event.target.classList.contains(
                "view-follow-up"
            )
        ) {

            const id =
                Number(
                    event.target.dataset.id
                );

            viewEnquiry(id);

        }

        // ========================================
        // VIEW BUTTON
        // ========================================

        if (
            event.target.classList.contains(
                "view-enquiry"
            )
        ) {

            const id =
                Number(
                    event.target.dataset.id
                );

            viewEnquiry(id);

        }

        // ========================================
        // DELETE BUTTON
        // ========================================

        if (
            event.target.classList.contains(
                "delete-enquiry"
            )
        ) {

            const id =
                Number(
                    event.target.dataset.id
                );

            deleteEnquiry(id);

        }

    }
);

// ========================================
// STATUS SELECT CHANGE
// ========================================

document.addEventListener(
    "change",
    function (event) {

        if (
            event.target.classList.contains(
                "status-select"
            )
        ) {

            const id =
                Number(
                    event.target.dataset.id
                );

            const status =
                event.target.value;

            updateEnquiryStatus(
                id,
                status
            );

        }

    }
);

// ========================================
// SEARCH
// ========================================

if (searchInput) {
    searchInput.addEventListener(
        "input",
        applyFilters
    );
}

// ========================================
// BATCH FILTER
// ========================================

if (batchFilter) {
    batchFilter.addEventListener(
        "change",
        applyFilters
    );
}

// ========================================
// EXPERIENCE FILTER
// ========================================

if (experienceFilter) {
    experienceFilter.addEventListener(
        "change",
        applyFilters
    );
}

// ========================================
// STATUS FILTER
// ========================================

if (statusFilter) {
    statusFilter.addEventListener(
        "change",
        applyFilters
    );
}
// ========================================
// CLEAR FILTERS
// ========================================

if (clearFilters) {
    clearFilters.addEventListener(
        "click",
        function () {

            if (searchInput) {
                searchInput.value = "";
            }

            if (batchFilter) {
                batchFilter.value = "All";
            }

            if (experienceFilter) {
                experienceFilter.value = "All";
            }

            if (statusFilter) {
                statusFilter.value = "All";
            }

            currentPage = 1;

            filteredEnquiries =
                enquiries;

            displayEnquiries(
                enquiries
            );

        }
    );
}
// ========================================
// PREVIOUS PAGE
// ========================================

if (previousPage) {
    previousPage.addEventListener(
        "click",
        function () {

            if (currentPage > 1) {

                currentPage--;

                displayEnquiries(
                    filteredEnquiries
                );

            }

        }
    );
}

// ========================================
// NEXT PAGE
// ========================================

if (nextPage) {
    nextPage.addEventListener(
        "click",
        function () {

            const totalPages =
                Math.ceil(
                    filteredEnquiries.length /
                    itemsPerPage
                );

            if (currentPage < totalPages) {

                currentPage++;

                displayEnquiries(
                    filteredEnquiries
                );

            }

        }
    );
}

// ========================================
// CLOSE MODAL
// ========================================

if (closeModal && enquiryModal) {
    closeModal.addEventListener(
        "click",
        function () {

            enquiryModal.classList.remove(
                "show"
            );

        }
    );
}

// ========================================
// CLOSE MODAL - OUTSIDE CLICK
// ========================================

if (enquiryModal) {
    enquiryModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                enquiryModal
            ) {

                enquiryModal.classList.remove(
                    "show"
                );

            }

        }
    );
}
// ========================================
// CLOSE MODAL - ESC KEY
// ========================================

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key === "Escape" &&
            enquiryModal
        ) {

            enquiryModal.classList.remove(
                "show"
            );

        }

    }
);

// ========================================
// ADMIN LOGOUT
// ========================================

if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        function () {

            const confirmLogout =
                confirm(
                    "Are you sure you want to logout?"
                );

            if (!confirmLogout) {
                return;
            }

            // ========================================
            // REMOVE JWT
            // ========================================

            localStorage.removeItem(
                "adminToken"
            );

            // ========================================
            // REDIRECT
            // ========================================

            window.location.href =
                "admin-login.html";

        }
    );

}

// ========================================
// SAVE FOLLOW-UP BUTTON
// ========================================

if (saveFollowUp) {
    saveFollowUp.addEventListener(
        "click",
        saveEnquiryFollowUp
    );
}

////////////////////////////////////////////////////
// PHASE 5 — PAYMENT MANAGEMENT
////////////////////////////////////////////////////

// ========================================
// PAYMENT ELEMENTS
// ========================================

const paymentForm =
    document.getElementById("paymentForm");

const paymentTableBody =
    document.getElementById("paymentTableBody");

const paymentMessage =
    document.getElementById("paymentMessage");

const totalFeeAmount =
    document.getElementById("totalFeeAmount");

const totalCollectedAmount =
    document.getElementById("totalCollectedAmount");

const totalPendingAmount =
    document.getElementById("totalPendingAmount");

const totalPaymentRecords =
    document.getElementById("totalPaymentRecords");

// ========================================
// PAYMENT FILTER ELEMENTS
// ========================================

const paymentSearchInput =
    document.getElementById("paymentSearchInput");

const paymentStatusFilter =
    document.getElementById("paymentStatusFilter");

const paymentMethodFilter =
    document.getElementById("paymentMethodFilter");

const clearPaymentFilters =
    document.getElementById("clearPaymentFilters");


// ========================================
// EDIT PAYMENT ELEMENTS
// ========================================

const editPaymentModal =
    document.getElementById("editPaymentModal");

const editPaymentForm =
    document.getElementById("editPaymentForm");

const editPaymentId =
    document.getElementById("editPaymentId");

const editTotalFee =
    document.getElementById("editTotalFee");

const editAmountPaid =
    document.getElementById("editAmountPaid");

const editPaymentMethod =
    document.getElementById("editPaymentMethod");

const editPaymentNotes =
    document.getElementById("editPaymentNotes");

const editPaymentMessage =
    document.getElementById("editPaymentMessage");

const saveEditPayment =
    document.getElementById("saveEditPayment");

const cancelEditPayment =
    document.getElementById("cancelEditPayment");

const cancelEditPaymentButton =
    document.getElementById("cancelEditPaymentButton");




// ========================================
// PAYMENT DATA
// IMPORTANT: DECLARE BEFORE FUNCTIONS
// ========================================

let currentPayments = [];


// ========================================
// OPEN EDIT PAYMENT MODAL
// ========================================

function openEditPaymentModal(paymentId) {

    const payment =
        currentPayments.find(function (item) {

            return (
                Number(item.id) ===
                Number(paymentId)
            );

        });


    // ========================================
    // PAYMENT NOT FOUND
    // ========================================

    if (!payment) {

        console.error(
            "Payment not found:",
            paymentId
        );

        return;

    }


    // ========================================
    // FILL EDIT FORM
    // ========================================

    editPaymentId.value =
        payment.id;

    editTotalFee.value =
        payment.total_fee;

    editAmountPaid.value =
        payment.amount_paid;

    editPaymentMethod.value =
        payment.payment_method || "";

    editPaymentNotes.value =
        payment.notes || "";


    // ========================================
    // CLEAR MESSAGE
    // ========================================

    editPaymentMessage.textContent = "";


    // ========================================
    // OPEN MODAL
    // ========================================

    editPaymentModal.classList.add("show");

}


// ========================================
// LOAD PAYMENTS
// ========================================

async function loadPayments() {

    try {

        // ========================================
        // STAGE 2 — PAYMENT LOADING STATE
        // ========================================

        if (paymentTableBody) {

            paymentTableBody.innerHTML = `
                <tr>
                    <td colspan="10">
                        <div class="loading-state">
                            <div class="loading-spinner"></div>
                            <p>Loading payment records...</p>
                        </div>
                    </td>
                </tr>
            `;

        }

        const response =
            await fetch(
                `${API_URL}/api/payments`,
                {
                    method: "GET",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );

        // ========================================
        // TOKEN EXPIRED
        // ========================================

        if (response.status === 401) {

            localStorage.removeItem(
                "adminToken"
            );

            alert(
                "Session expired. Please login again."
            );

            window.location.href =
                "admin-login.html";

            return;

        }


        // ========================================
        // OTHER ERRORS
        // ========================================

        if (!response.ok) {

            throw new Error(
                "Failed to load payments"
            );

        }


        // ========================================
        // GET PAYMENT DATA
        // ========================================

        const payments =
            await response.json();


        // ========================================
        // STORE PAYMENTS
        // ========================================

        currentPayments =
            payments;


        console.log(
            "Payments received:",
            payments
        );



        // ========================================
        // UPDATE STATISTICS
        // ========================================

        updatePaymentStatistics(
            payments
        );


        // ========================================
        // DISPLAY TABLE
        // ========================================

        displayPayments(
            payments
        );


        } catch (error) {

        console.error(
            "Payment loading error:",
            error
        );

        // ========================================
        // STAGE 2 — PAYMENT ERROR STATE
        // ========================================

        if (paymentTableBody) {

            paymentTableBody.innerHTML = `
                <tr>
                    <td colspan="10">

                        <div class="error-state">

                            <p>
                                Unable to load payment records.
                            </p>

                            <small>
                                Please check the server connection and try again.
                            </small>

                        </div>

                    </td>
                </tr>
            `;

        }

    }
}    
// ==================================================
// PHASE 5 - LOAD PAYMENT STATISTICS
// ==================================================

async function loadPaymentStatistics() {

    try {

        const token = localStorage.getItem("adminToken");

        const response = await fetch(
            "http://127.0.0.1:8000/api/payments/statistics",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Failed to load payment statistics"
            );
        }

        document.getElementById("totalFeeAmount").textContent =
            `₹${data.total_fee}`;

        document.getElementById("totalCollectedAmount").textContent =
            `₹${data.total_collected}`;

        document.getElementById("totalPendingAmount").textContent =
            `₹${data.total_pending}`;

        document.getElementById("totalPaymentRecords").textContent =
            data.total_payment_records;

    } catch (error) {

        console.error(
            "Payment statistics error:",
            error
        );

    }
}

// ========================================
// PAYMENT STATISTICS
// ========================================

function updatePaymentStatistics(
    payments
) {

    const totalFee =
        payments.reduce(
            function (total, payment) {

                return (
                    total +
                    Number(
                        payment.total_fee || 0
                    )
                );

            },
            0
        );


    const totalCollected =
        payments.reduce(
            function (total, payment) {

                return (
                    total +
                    Number(
                        payment.amount_paid || 0
                    )
                );

            },
            0
        );


    const totalPending =
        payments.reduce(
            function (total, payment) {

                return (
                    total +
                    Number(
                        payment.balance || 0
                    )
                );

            },
            0
        );


    // ========================================
    // UPDATE CARDS
    // ========================================

if (totalFeeAmount) {
    totalFeeAmount.textContent =
        formatCurrency(totalFee);
}

if (totalCollectedAmount) {
    totalCollectedAmount.textContent =
        formatCurrency(totalCollected);
}

if (totalPendingAmount) {
    totalPendingAmount.textContent =
        formatCurrency(totalPending);
}

if (totalPaymentRecords) {
    totalPaymentRecords.textContent =
        payments.length;
}

}


// ========================================
// FORMAT CURRENCY
// ========================================

function formatCurrency(amount) {

    return new Intl.NumberFormat(
        "en-IN",
        {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }
    ).format(amount);

}


// ========================================
// DISPLAY PAYMENTS
// ========================================

function displayPayments(
    payments
) {

    paymentTableBody.innerHTML = "";


    // ========================================
// STAGE 2 — NO PAYMENTS STATE
// ========================================

if (payments.length === 0) {

    const row =
        document.createElement("tr");

    row.innerHTML = `
        <td colspan="10">

            <div class="empty-state">

                <p>
                    No payment records found.
                </p>

            </div>

        </td>
    `;

    paymentTableBody.appendChild(row);

    return;
}

    // ========================================
    // CREATE PAYMENT ROWS
    // ========================================

    payments.forEach(
        function (payment) {

            const row =
                document.createElement("tr");


            row.innerHTML = `
                <td>
                    ${payment.id}
                </td>

                <td>
                    ${payment.student_name || ""}
                </td>

                <td>
                    ${payment.enquiry_id}
                </td>

                <td>
                    ${formatCurrency(
                        payment.total_fee
                    )}
                </td>

                <td>
                    ${formatCurrency(
                        payment.amount_paid
                    )}
                </td>

                <td>
                    ${formatCurrency(
                        payment.balance
                    )}
                </td>

                <td>
    ${
        Number(payment.balance || 0) > 0
            ? "Pending"
            : "Paid"
    }
</td>

                <td>
                    ${payment.payment_method || "-"}
                </td>

                <td>
                    ${formatDate(
                        payment.payment_date
                    )}
                </td>

                <td>

                    <button
                        class="edit-payment"
                        data-id="${payment.id}"
                    >
                        Edit
                    </button>

                    <button
                        class="delete-payment"
                        data-id="${payment.id}"
                    >
                        Delete
                    </button>

                </td>
            `;


            paymentTableBody.appendChild(
                row
            );

        }
    );

}

// ========================================
// PAYMENT SEARCH + FILTERS
// ========================================

function applyPaymentFilters() {

    // ========================================
    // SEARCH VALUE
    // ========================================

    const search =
        paymentSearchInput.value
            .toLowerCase()
            .trim();


    // ========================================
    // STATUS FILTER
    // ========================================

    const status =
        paymentStatusFilter.value
            .toLowerCase()
            .trim();


    // ========================================
    // PAYMENT METHOD FILTER
    // ========================================

    const method =
        paymentMethodFilter.value
            .toLowerCase()
            .trim();


    // ========================================
    // FILTER PAYMENTS
    // ========================================

    const filteredPayments =
        currentPayments.filter(
            function (payment) {

                // --------------------------------
                // NORMALIZE DATA
                // --------------------------------

                const studentName =
                    String(
                        payment.student_name || ""
                    )
                        .toLowerCase()
                        .trim();

                const enquiryId =
                    String(
                        payment.enquiry_id || ""
                    )
                        .toLowerCase()
                        .trim();

                const paymentStatus =
                    Number(payment.balance || 0) > 0
                        ? "pending"
                        : "paid";

                const paymentMethod =
                    String(
                        payment.payment_method || ""
                    )
                        .toLowerCase()
                        .trim();


                // --------------------------------
                // SEARCH
                // --------------------------------

                const matchesSearch =
                    search === "" ||
                    studentName.includes(search) ||
                    enquiryId.includes(search) ||
                    paymentStatus.includes(search) ||
                    paymentMethod.includes(search);


                // --------------------------------
                // STATUS
                // --------------------------------

                const matchesStatus =
                    status === "all" ||
                    paymentStatus === status;


                // --------------------------------
                // METHOD
                // --------------------------------

                const matchesMethod =
                    method === "all" ||
                    paymentMethod === method;


                // --------------------------------
                // FINAL RESULT
                // --------------------------------

                return (
                    matchesSearch &&
                    matchesStatus &&
                    matchesMethod
                );

            }
        );


    // ========================================
    // DISPLAY FILTERED PAYMENTS
    // ========================================

    displayPayments(
        filteredPayments
    );

}
// ========================================
// PAYMENT SEARCH
// ========================================

if (paymentSearchInput) {
    paymentSearchInput.addEventListener(
        "input",
        applyPaymentFilters
    );
}



// ========================================
// PAYMENT STATUS FILTER
// ========================================

if (paymentStatusFilter) {
    paymentStatusFilter.addEventListener(
        "change",
        applyPaymentFilters
    );
}


// ========================================
// PAYMENT METHOD FILTER
// ========================================

if (paymentMethodFilter) {
    paymentMethodFilter.addEventListener(
        "change",
        applyPaymentFilters
    );
}


// ========================================
// CLEAR PAYMENT FILTERS
// ========================================
if (clearPaymentFilters) {
    clearPaymentFilters.addEventListener(
        "click",
        function () {

            if (paymentSearchInput) {
                paymentSearchInput.value = "";
            }

            if (paymentStatusFilter) {
                paymentStatusFilter.value = "All";
            }

            if (paymentMethodFilter) {
                paymentMethodFilter.value = "All";
            }

            displayPayments(
                currentPayments
            );

        }
    );
}
// ========================================
// ADD PAYMENT
// ========================================

if (paymentForm) {
    paymentForm.addEventListener(
        "submit",
        async function (event) {

        event.preventDefault();


        // ========================================
        // GET FORM VALUES
        // ========================================

        const enquiryId =
            Number(
                document.getElementById(
                    "paymentEnquiryId"
                ).value
            );

        const totalFee =
            Number(
                document.getElementById(
                    "totalFee"
                ).value
            );

        const amountPaid =
            Number(
                document.getElementById(
                    "amountPaid"
                ).value
            );

        const paymentMethod =
            document.getElementById(
                "paymentMethod"
            ).value;

        const notes =
            document.getElementById(
                "paymentNotes"
            ).value.trim();


        // ========================================
        // FRONTEND VALIDATION
        // ========================================

        if (!enquiryId) {

            paymentMessage.textContent =
                "Please enter an enquiry ID.";

            return;

        }


        if (totalFee <= 0) {

            paymentMessage.textContent =
                "Total fee must be greater than 0.";

            return;

        }


        if (amountPaid < 0) {

            paymentMessage.textContent =
                "Amount paid cannot be negative.";

            return;

        }


        if (amountPaid > totalFee) {

            paymentMessage.textContent =
                "Amount paid cannot exceed total fee.";

            return;

        }


        // ========================================
        // DISABLE BUTTON
        // ========================================

        const submitButton =
            paymentForm.querySelector(
                'button[type="submit"]'
            );

        submitButton.disabled = true;

        submitButton.textContent =
            "Adding...";


        paymentMessage.textContent = "";


        try {

            // ========================================
            // SEND REQUEST
            // ========================================

            const response =
                await fetch(
                    `${API_URL}/api/payments`,
                    {
                        method: "POST",

                        headers: {

                            "Authorization":
                                `Bearer ${token}`,

                            "Content-Type":
                                "application/json"

                        },

                        body: JSON.stringify({

                            enquiry_id:
                                enquiryId,

                            total_fee:
                                totalFee,

                            amount_paid:
                                amountPaid,

                            payment_method:
                                paymentMethod || null,

                            notes:
                                notes || null

                        })

                    }
                );


            // ========================================
            // TOKEN EXPIRED
            // ========================================

            if (response.status === 401) {

                localStorage.removeItem(
                    "adminToken"
                );

                alert(
                    "Session expired. Please login again."
                );

                window.location.href =
                    "admin-login.html";

                return;
            }


            // ========================================
            // ERROR
            // ========================================

            if (!response.ok) {

                let errorMessage =
                    "Failed to add payment.";

                try {

                    const errorData =
                        await response.json();

                    errorMessage =
                        errorData.detail ||
                        errorMessage;

                } catch (error) {

                    console.error(
                        error
                    );

                }

                throw new Error(
                    errorMessage
                );

            }


            // ========================================
            // SUCCESS
            // ========================================

            const result =
                await response.json();


            console.log(
                "Payment created:",
                result
            );


            paymentMessage.textContent =
                "Payment added successfully!";


            // ========================================
            // RESET FORM
            // ========================================

            paymentForm.reset();


            document.getElementById(
                "amountPaid"
            ).value = "0";


            // ========================================
            // RELOAD PAYMENTS
            // ========================================

            await loadPayments();


        } catch (error) {

            console.error(
                "Payment creation error:",
                error
            );


            paymentMessage.textContent =
                error.message ||
                "Unable to add payment.";


        } finally {

            submitButton.disabled = false;

            submitButton.textContent =
                "Add Payment";

        }

    }
    );
}

// ========================================
// SAVE EDITED PAYMENT
// ========================================

if (editPaymentForm) {
    editPaymentForm.addEventListener(
        "submit",
        async function (event) {

        event.preventDefault();


        // ========================================
        // GET FORM VALUES
        // ========================================

        const paymentId =
            Number(
                editPaymentId.value
            );

        const totalFee =
            Number(
                editTotalFee.value
            );

        const amountPaid =
            Number(
                editAmountPaid.value
            );

        const paymentMethod =
            editPaymentMethod.value;

        const notes =
            editPaymentNotes.value.trim();


        // ========================================
        // FRONTEND VALIDATION
        // ========================================

        if (!paymentId) {

            editPaymentMessage.textContent =
                "Invalid payment ID.";

            return;

        }


        if (totalFee <= 0) {

            editPaymentMessage.textContent =
                "Total fee must be greater than 0.";

            return;

        }


        if (amountPaid < 0) {

            editPaymentMessage.textContent =
                "Amount paid cannot be negative.";

            return;

        }


        if (amountPaid > totalFee) {

            editPaymentMessage.textContent =
                "Amount paid cannot exceed total fee.";

            return;

        }


        // ========================================
        // DISABLE SAVE BUTTON
        // ========================================

        saveEditPayment.disabled = true;

        saveEditPayment.textContent =
            "Saving...";

        editPaymentMessage.textContent = "";


        try {

            // ========================================
            // SEND UPDATE REQUEST
            // ========================================

            const response =
                await fetch(
                    `${API_URL}/api/payments/${paymentId}`,
                    {
                        method: "PUT",

                        headers: {

                            "Authorization":
                                `Bearer ${token}`,

                            "Content-Type":
                                "application/json"

                        },

                        body: JSON.stringify({

                            total_fee:
                                totalFee,

                            amount_paid:
                                amountPaid,

                            payment_method:
                                paymentMethod || null,

                            notes:
                                notes || null

                        })

                    }
                );


            // ========================================
            // TOKEN EXPIRED
            // ========================================

            if (response.status === 401) {

                localStorage.removeItem(
                    "adminToken"
                );

                alert(
                    "Session expired. Please login again."
                );

                window.location.href =
                    "admin-login.html";

                return;

            }


            // ========================================
            // SERVER ERROR
            // ========================================

            if (!response.ok) {

                let errorMessage =
                    "Failed to update payment.";

                try {

                    const errorData =
                        await response.json();

                    errorMessage =
                        errorData.detail ||
                        errorMessage;

                } catch (error) {

                    console.error(
                        error
                    );

                }

                throw new Error(
                    errorMessage
                );

            }


            // ========================================
            // SUCCESS
            // ========================================

            const result =
                await response.json();


            console.log(
                "Payment updated:",
                result
            );


            editPaymentMessage.textContent =
                "Payment updated successfully!";


            // ========================================
            // CLOSE MODAL
            // ========================================

            editPaymentModal.classList.remove(
                "show"
            );


            // ========================================
            // RELOAD PAYMENT DATA
            // ========================================

            await loadPayments();


        } catch (error) {

            console.error(
                "Payment update error:",
                error
            );

            editPaymentMessage.textContent =
                error.message ||
                "Unable to update payment.";

        } finally {

            saveEditPayment.disabled =
                false;

            saveEditPayment.textContent =
                "Save Changes";

        }

    }
    );
}


// ========================================
// CANCEL EDIT PAYMENT
// ========================================

function closeEditPaymentModal() {

    editPaymentModal.classList.remove(
        "show"
    );

    editPaymentMessage.textContent = "";

    editPaymentForm.reset();

}


// ========================================
// CANCEL BUTTON
// ========================================

if (cancelEditPayment) {

    cancelEditPayment.addEventListener(
        "click",
        closeEditPaymentModal
    );

}


// ========================================
// CANCEL BUTTON - SECOND BUTTON
// ========================================

if (cancelEditPaymentButton) {

    cancelEditPaymentButton.addEventListener(
        "click",
        closeEditPaymentModal
    );

}


// ========================================
// CLOSE MODAL USING X / OUTSIDE CLICK
// ========================================

if (editPaymentModal) {
    editPaymentModal.addEventListener(
        "click",
        function (event) {

            if (
                event.target ===
                editPaymentModal
            ) {

                closeEditPaymentModal();

            }

        }
    );
}


// ========================================
// CLOSE EDIT MODAL - ESC KEY
// ========================================

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key === "Escape" &&
            editPaymentModal &&
            editPaymentModal.classList.contains("show")
        ) {

            closeEditPaymentModal();

        }

    }
);

// ========================================
// DELETE PAYMENT
// ========================================

async function deletePayment(
    paymentId
) {

    const confirmed =
        confirm(
            "Are you sure you want to delete this payment?"
        );


    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/payments/${paymentId}`,
                {
                    method: "DELETE",

                    headers: {
                        "Authorization":
                            `Bearer ${token}`
                    }
                }
            );


        // ========================================
        // TOKEN EXPIRED
        // ========================================

        if (response.status === 401) {

            localStorage.removeItem(
                "adminToken"
            );

            alert(
                "Session expired. Please login again."
            );

            window.location.href =
                "admin-login.html";

            return;
        }


        if (!response.ok) {

            let errorMessage =
                "Failed to delete payment.";

            try {

                const errorData =
                    await response.json();

                errorMessage =
                    errorData.detail ||
                    errorMessage;

            } catch (error) {

                console.error(
                    error
                );

            }

            throw new Error(
                errorMessage
            );

        }


        alert(
            "Payment deleted successfully!"
        );


        await loadPayments();


    } catch (error) {

        console.error(
            "Payment deletion error:",
            error
        );


        alert(
            error.message ||
            "Unable to delete payment."
        );

    }

}


// ========================================
// PAYMENT BUTTON EVENTS
// ========================================

document.addEventListener(
    "click",
    function (event) {

        // ========================================
        // DELETE PAYMENT
        // ========================================

        if (
            event.target.classList.contains(
                "delete-payment"
            )
        ) {

            const paymentId =
                Number(
                    event.target.dataset.id
                );

            deletePayment(
                paymentId
            );

            return;
        }


        // ========================================
        // EDIT PAYMENT
        // ========================================

        if (
            event.target.classList.contains(
                "edit-payment"
            )
        ) {

            const paymentId =
                Number(
                    event.target.dataset.id
                );

            openEditPaymentModal(
                paymentId
            );

        }

    }
);

// ========================================
// START APPLICATION
// ========================================

loadEnquiries();
// ========================================
// LOAD PAYMENTS WHEN DASHBOARD STARTS
// ========================================

loadPayments();