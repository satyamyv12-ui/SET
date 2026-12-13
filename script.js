
/* =========================================
   SANAKA EDUCATION TRUST
   STUDENT MANAGEMENT SYSTEM
   Created by Satyam Kumar
========================================= */

// STORAGE
const STORAGE_KEY = "sanakaStudents";

let students = loadStudents();


// 1. LOAD SAVED DATA

function loadStudents() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);
        const data = savedData ? JSON.parse(savedData) : [];

        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Unable to load student data:", error);
        return [];
    }
}


// 2. SAVE DATA

function saveStudents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}


// 3. HTML SECURITY

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[char];
    });
}


// 4. GENERATE REGISTRATION NUMBER

function generateRegNumber() {
    const year = new Date().getFullYear();
    let number;

    do {
        number = "SET-" + year + "-" +
            Math.floor(10000 + Math.random() * 90000);
    } while (students.some(s => s.regNo === number));

    return number;
}


// 5. DATE FORMAT

function formatDate(date) {
    if (!date) return "-";

    const d = new Date(date + "T00:00:00");

    if (isNaN(d.getTime())) return "-";

    return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// 6. NAVIGATION

function showSection(sectionId) {
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");
    });

    const selectedSection = document.getElementById(sectionId);

    if (!selectedSection) return;

    selectedSection.classList.add("active");

    const clickedButton = [...document.querySelectorAll(".nav-btn")]
        .find(button =>
            button.getAttribute("onclick")?.includes(sectionId)
        );

    if (clickedButton) {
        clickedButton.classList.add("active");
    }

    const titles = {
        dashboard: "Dashboard",
        registration: "New Registration",
        students: "Student Records",
        cancel: "Admission Cancellation",
        cancelled: "Cancelled Students"
    };

    document.getElementById("sectionTitle").textContent =
        titles[sectionId] || "Student Management";

    refreshDashboard();
    renderStudents();
    renderCancelled();
}


// 7. REGISTRATION FORM

const studentForm = document.getElementById("studentForm");

studentForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const mobile = document.getElementById("mobile").value.trim();
    const email = document.getElementById("email").value.trim();

    // Mobile validation
    if (!/^[6-9]\d{9}$/.test(mobile)) {
        alert("Please enter a valid 10-digit Indian mobile number.");
        return;
    }

    // Email validation
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Please enter a valid email address.");
        return;
    }

    // Duplicate mobile check
    const duplicate = students.some(student =>
        student.mobile === mobile &&
        student.status === "Active"
    );

    if (duplicate) {
        alert("This mobile number is already registered.");
        return;
    }

    // Academic percentage validation
    const tenth = document.getElementById("tenth").value;
    const twelfth = document.getElementById("twelfth").value;

    if (
        (tenth !== "" && (Number(tenth) < 0 || Number(tenth) > 100)) ||
        (twelfth !== "" && (Number(twelfth) < 0 || Number(twelfth) > 100))
    ) {
        alert("Percentage must be between 0 and 100.");
        return;
    }

    // Collect student information
    const student = {
        regNo: generateRegNumber(),

        name: document.getElementById("name").value.trim(),
        father: document.getElementById("father").value.trim(),
        mother: document.getElementById("mother").value.trim(),

        dob: document.getElementById("dob").value,
        gender: document.getElementById("gender").value,
        category: document.getElementById("category").value,

        mobile: mobile,
        email: email,
        address: document.getElementById("address").value.trim(),

        city: document.getElementById("city").value.trim(),
        district: document.getElementById("district").value.trim(),
        state: document.getElementById("state").value.trim(),
        pin: document.getElementById("pin").value.trim(),

        course: document.getElementById("course").value,
        department: document.getElementById("department").value.trim(),

        year: document.getElementById("year").value,
        admissionDate: document.getElementById("admissionDate").value,

        tenth: tenth,
        twelfth: twelfth,

        status: "Active",
        registeredOn: new Date().toISOString(),
        cancellationDate: "",
        cancellationReason: ""
    };

    // Save student
    students.push(student);

    try {
        saveStudents();
    } catch (error) {
        students.pop();
        alert("Unable to save data. Browser storage may be full.");
        console.error(error);
        return;
    }

    alert(
        "Registration successful!\n\n" +
        "Student Name: " + student.name +
        "\nRegistration Number: " + student.regNo
    );

    studentForm.reset();

    refreshDashboard();
    renderStudents();
    renderCancelled();

    showSection("students");
});


// 8. DASHBOARD

function refreshDashboard() {
    const total = students.length;

    const active = students.filter(student =>
        student.status === "Active"
    ).length;

    const cancelled = students.filter(student =>
        student.status === "Cancelled"
    ).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("activeCount").textContent = active;
    document.getElementById("cancelCount").textContent = cancelled;

    const recentTable = document.getElementById("recentTable");

    const recentStudents = [...students]
        .sort((a, b) =>
            new Date(b.registeredOn) - new Date(a.registeredOn)
        )
        .slice(0, 5);

    if (recentStudents.length === 0) {
        recentTable.innerHTML =
            '<tr><td colspan="4">No records available</td></tr>';
        return;
    }

    recentTable.innerHTML = recentStudents.map(student => `
        <tr>
            <td>${escapeHTML(student.regNo)}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.course)}</td>
            <td>${escapeHTML(student.mobile)}</td>
        </tr>
    `).join("");
}


// 9. STUDENT RECORDS

function renderStudents(searchValue = "") {
    const table = document.getElementById("studentTable");

    const search = searchValue.toLowerCase().trim();

    const filteredStudents = students.filter(student =>
        student.status === "Active" &&
        (
            student.name.toLowerCase().includes(search) ||
            student.regNo.toLowerCase().includes(search) ||
            student.mobile.includes(search)
        )
    );

    if (filteredStudents.length === 0) {
        table.innerHTML =
            '<tr><td colspan="6">No matching student records found.</td></tr>';
        return;
    }

    table.innerHTML = filteredStudents.map(student => `
        <tr>
            <td>${escapeHTML(student.regNo)}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.course)}</td>
            <td>${escapeHTML(student.mobile)}</td>
            <td>${formatDate(student.admissionDate)}</td>
            <td>
                <button type="button" data-action="view"
                    data-id="${escapeHTML(student.regNo)}">
                    View
                </button>

                <button type="button" data-action="cancel"
                    data-id="${escapeHTML(student.regNo)}">
                    Cancel
                </button>
            </td>
        </tr>
    `).join("");
}


// SEARCH STUDENTS

document.getElementById("searchStudent").addEventListener("input", function () {
    renderStudents(this.value);
});


// 10. VIEW STUDENT DETAILS

function viewStudent(regNo) {
    const student = students.find(s => s.regNo === regNo);

    if (!student) {
        alert("Student record not found.");
        return;
    }

    alert(
        "STUDENT DETAILS\n\n" +
        "Registration No: " + student.regNo +
        "\nName: " + student.name +
        "\nFather's Name: " + student.father +
        "\nMother's Name: " + (student.mother || "-") +
        "\nDate of Birth: " + formatDate(student.dob) +
        "\nGender: " + student.gender +
        "\nMobile: " + student.mobile +
        "\nEmail: " + (student.email || "-") +
        "\nAddress: " + student.address +
        "\nCourse: " + student.course +
        "\nDepartment: " + (student.department || "-") +
        "\nAdmission Year: " + student.year +
        "\nAdmission Date: " + formatDate(student.admissionDate) +
        "\nStatus: " + student.status
    );
}


// 11. STUDENT TABLE BUTTON ACTIONS

document.getElementById("studentTable").addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const regNo = button.dataset.id;

    if (button.dataset.action === "view") {
        viewStudent(regNo);
    }

    if (button.dataset.action === "cancel") {
        document.getElementById("cancelReg").value = regNo;
        showSection("cancel");
        findStudent();
    }
});


// 12. FIND STUDENT FOR CANCELLATION

function findStudent() {
    const regNo = document.getElementById("cancelReg").value.trim();

    const result = document.getElementById("cancelResult");

    if (!regNo) {
        result.innerHTML = "<p>Please enter a registration number.</p>";
        return;
    }

    const student = students.find(s =>
        s.regNo.toLowerCase() === regNo.toLowerCase()
    );

    if (!student) {
        result.innerHTML = "<p>No student found with this registration number.</p>";
        return;
    }

    if (student.status === "Cancelled") {
        result.innerHTML = "<p>This student's admission is already cancelled.</p>";
        return;
    }

    result.innerHTML = `
        <div class="content-card">
            <h3>Student Information</h3>

            <p><strong>Registration No:</strong> ${escapeHTML(student.regNo)}</p>
            <p><strong>Name:</strong> ${escapeHTML(student.name)}</p>
            <p><strong>Course:</strong> ${escapeHTML(student.course)}</p>
            <p><strong>Mobile:</strong> ${escapeHTML(student.mobile)}</p>
            <p><strong>Status:</strong> Active</p>

            <hr style="margin:18px 0;">

            <label for="cancellationReason">
                Reason for Cancellation *
            </label>

            <textarea
                id="cancellationReason"
                placeholder="Enter reason for admission cancellation"
                style="width:100%; min-height:90px; padding:10px; margin-top:10px;"
            ></textarea>

            <button
                type="button"
                class="primary-btn"
                style="margin-top:15px;"
                onclick="cancelAdmission('${escapeHTML(student.regNo)}')"
            >
                Confirm Cancellation
            </button>
        </div>
    `;
}


// 13. CANCEL ADMISSION

function cancelAdmission(regNo) {
    const student = students.find(s => s.regNo === regNo);

    if (!student || student.status !== "Active") {
        alert("Active student record not found.");
        return;
    }

    const reason = document.getElementById("cancellationReason")
        .value.trim();

    if (!reason) {
        alert("Please enter the cancellation reason.");
        return;
    }

    const confirmation = confirm(
        "Are you sure you want to cancel the admission of " +
        student.name + "?"
    );

    if (!confirmation) return;

    const previousStatus = student.status;

    student.status = "Cancelled";
    student.cancellationDate = new Date().toISOString().slice(0, 10);
    student.cancellationReason = reason;

    try {
        saveStudents();
    } catch (error) {
        student.status = previousStatus;
        student.cancellationDate = "";
        student.cancellationReason = "";

        alert("Unable to save cancellation. Please try again.");
        console.error(error);
        return;
    }

    alert("Admission cancelled successfully.");

    document.getElementById("cancelReg").value = "";
    document.getElementById("cancelResult").innerHTML = "";

    refreshDashboard();
    renderStudents();
    renderCancelled();
    showSection("cancelled");
}


// 14. CANCELLED STUDENT RECORDS

function renderCancelled() {
    const table = document.getElementById("cancelledTable");

    const cancelledStudents = students.filter(student =>
        student.status === "Cancelled"
    );

    if (cancelledStudents.length === 0) {
        table.innerHTML =
            '<tr><td colspan="5">No cancelled records available.</td></tr>';
        return;
    }

    table.innerHTML = cancelledStudents.map(student => `
        <tr>
            <td>${escapeHTML(student.regNo)}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.course)}</td>
            <td>${formatDate(student.cancellationDate)}</td>
            <td>${escapeHTML(student.cancellationReason)}</td>
        </tr>
    `).join("");
}


// 15. EXPORT STUDENT DATA TO CSV

function exportStudents() {
    if (students.length === 0) {
        alert("No student records available to export.");
        return;
    }

    const headings = [
        "Registration No",
        "Name",
        "Father Name",
        "Mobile",
        "Email",
        "Course",
        "Department",
        "Admission Year",
        "Admission Date",
        "Status"
    ];

    const rows = students.map(s => [
        s.regNo,
        s.name,
        s.father,
        s.mobile,
        s.email,
        s.course,
        s.department,
        s.year,
        s.admissionDate,
        s.status
    ]);

    function csvValue(value) {
        return '"' + String(value ?? "").replace(/"/g, '""') + '"';
    }

    const csvContent = "\uFEFF" +
        [headings, ...rows]
        .map(row => row.map(csvValue).join(","))
        .join("\r\n");

    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Sanaka_Student_Records.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}


// ADD EXPORT BUTTON TO STUDENT RECORDS PAGE

const studentSection = document.getElementById("students");
const studentHeading = studentSection.querySelector(".content-card h3");

const exportButton = document.createElement("button");

exportButton.type = "button";
exportButton.className = "primary-btn";
exportButton.textContent = "Download Student Records";

exportButton.style.marginTop = "12px";
exportButton.addEventListener("click", exportStudents);

studentHeading.insertAdjacentElement("afterend", exportButton);


// 16. INITIAL PAGE LOAD

refreshDashboard();
renderStudents();
renderCancelled();

console.log("Sanaka Student Management System loaded successfully.");
console.log("Created by Satyam Kumar");
