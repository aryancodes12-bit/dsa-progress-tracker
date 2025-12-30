// ==========================================
// 1. FIREBASE CONFIGURATION
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyCPtphsxChpdNXGomeYIxx_2jUusdmR7vk",
  authDomain: "dsa-practice-tracker-11639.firebaseapp.com",
  projectId: "dsa-practice-tracker-11639",
  storageBucket: "dsa-practice-tracker-11639.firebasestorage.app",
  messagingSenderId: "922762381212",
  appId: "1:922762381212:web:7ea794636c76c7d69c6a59"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();
const db = firebase.firestore();

// ==========================================
// 2. DOM ELEMENTS
// ==========================================
const landingWrapper = document.getElementById("landing-wrapper");
const appDiv = document.getElementById("app");
const mobileMenu = document.getElementById("mobileMenu");

// Auth Inputs
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const nameInput = document.getElementById("signupName"); 

// Practice Inputs
const topicInput = document.getElementById("topic");
const linkInput = document.getElementById("link");
const platformInput = document.getElementById("platform");
const difficultyInput = document.getElementById("difficulty");
const countInput = document.getElementById("count");

// Stats & Tables
const historyTable = document.getElementById("historyTable");
const totalCountEl = document.getElementById("totalCount");
const todayCountEl = document.getElementById("todayCount");
const currentStreakEl = document.getElementById("currentStreak");
const longestStreakEl = document.getElementById("longestStreak");

// EDIT PRACTICE MODAL ELEMENTS
const editModal = document.getElementById("editModal");
const editDocId = document.getElementById("editDocId");
const editTopic = document.getElementById("editTopic");
const editLink = document.getElementById("editLink");
const editPlatform = document.getElementById("editPlatform");
const editDifficulty = document.getElementById("editDifficulty");
const editCount = document.getElementById("editCount");

// PROFILE MODAL ELEMENTS
const profileModal = document.getElementById("profileModal");
const editDisplayName = document.getElementById("editDisplayName");
const modalEmail = document.getElementById("modalEmail");
const modalAvatar = document.getElementById("modalAvatar");

let weeklyChart = null;
let monthlyBarChart = null;
let monthlyPieChart = null;

// ==========================================
// 3. AUTH STATE & MAIN LOGIC
// ==========================================
auth.onAuthStateChanged((user) => {
  if (user) {
    if (landingWrapper) landingWrapper.style.display = "none";
    if (appDiv) appDiv.classList.remove("hidden");
    
    updateProfileUI(user); // <--- This loads your Name/Email
    loadHistory(user.uid);
  } else {
    if (appDiv) appDiv.classList.add("hidden");
    if (landingWrapper) landingWrapper.style.display = "block";
    if (historyTable) historyTable.innerHTML = "";
    if (totalCountEl) totalCountEl.innerText = "0";
  }
});

// ==========================================
// 4. AUTH FUNCTIONS
// ==========================================
function login() {
  const email = emailInput.value;
  const password = passwordInput.value;
  if(!email || !password) return alert("Enter email & password");
  auth.signInWithEmailAndPassword(email, password)
    .then(() => { emailInput.value=""; passwordInput.value=""; })
    .catch(e => alert(e.message));
}

function signup() {
  const email = emailInput.value;
  const password = passwordInput.value;
  const name = nameInput ? nameInput.value : "";
  if(!email || !password) return alert("Enter details");

  auth.createUserWithEmailAndPassword(email, password)
    .then((cred) => {
      if (name) cred.user.updateProfile({ displayName: name }).then(() => updateProfileUI(cred.user));
      emailInput.value=""; passwordInput.value="";
    })
    .catch(e => alert(e.message));
}

function logout() { 
    auth.signOut(); 
    closeProfileModal(); // Close modal on logout
}

// --- FIX: UPDATED PROFILE UI FUNCTION ---
function updateProfileUI(user) {
    // Desktop Elements
    const navUsername = document.getElementById("navUsername");
    const navAvatar = document.getElementById("navAvatar");

    // Mobile Elements (NEW - These match the IDs in Step 1)
    const mobileNavUsername = document.getElementById("mobileNavUsername");
    const mobileNavAvatar = document.getElementById("mobileNavAvatar");
    
    // Modal Elements
    const modalEmail = document.getElementById("modalEmail");
    const modalAvatar = document.getElementById("modalAvatar");
    const editDisplayName = document.getElementById("editDisplayName");
    
    if (user) {
        const displayName = user.displayName || user.email.split('@')[0];
        const email = user.email;
        const initial = displayName.charAt(0).toUpperCase();

        // 1. Update Desktop Navbar
        if(navUsername) navUsername.innerText = displayName;
        if(navAvatar) navAvatar.innerText = initial;

        // 2. Update Mobile Menu (NEW)
        if(mobileNavUsername) mobileNavUsername.innerText = displayName;
        if(mobileNavAvatar) mobileNavAvatar.innerText = initial;

        // 3. Update Profile Modal
        if(modalEmail) modalEmail.innerText = email; 
        if(modalAvatar) modalAvatar.innerText = initial;
        if(editDisplayName) editDisplayName.value = displayName;
    }
}
// ==========================================
// 5. PROFILE MODAL FUNCTIONS
// ==========================================
function openProfileModal() {
    const user = auth.currentUser;
    if(user) updateProfileUI(user); // Refresh data before showing
    if(profileModal) profileModal.classList.remove("hidden");
}

function closeProfileModal() {
    if(profileModal) profileModal.classList.add("hidden");
}

function saveProfile() {
    const newName = editDisplayName.value;
    const user = auth.currentUser;

    if (user && newName) {
        user.updateProfile({ displayName: newName })
        .then(() => {
            updateProfileUI(user);
            closeProfileModal();
            alert("Profile Updated!");
        }).catch((error) => alert(error.message));
    }
}

// ==========================================
// 6. PRACTICE CRUD (ADD, EDIT, DELETE)
// ==========================================

// ADD
function addPractice() {
  const user = auth.currentUser;
  if (!user) return;
  if (!topicInput.value || !countInput.value) return alert("Topic & Count required");

  db.collection("users").doc(user.uid).collection("practices").add({
      topic: topicInput.value,
      link: linkInput.value || "",
      platform: platformInput.value,
      difficulty: difficultyInput.value,
      count: Number(countInput.value),
      date: firebase.firestore.Timestamp.now()
  }).then(() => {
      topicInput.value = ""; linkInput.value = ""; platformInput.value = ""; 
      difficultyInput.value = ""; countInput.value = "";
      alert("Added successfully!");
  });
}

// DELETE
function deletePractice(docId) {
    if(confirm("Delete this entry?")) {
        const user = auth.currentUser;
        db.collection("users").doc(user.uid).collection("practices").doc(docId).delete()
        .catch(e => alert(e.message));
    }
}

// EDIT - OPEN MODAL
function openEditModal(id, topic, link, platform, diff, count) {
    editDocId.value = id;
    editTopic.value = topic;
    editLink.value = link || "";
    editPlatform.value = platform;
    editDifficulty.value = diff;
    editCount.value = count;
    editModal.classList.remove("hidden");
}

// EDIT - CLOSE MODAL
function closeEditModal() {
    editModal.classList.add("hidden");
}

// EDIT - SAVE CHANGES
function saveEditPractice() {
    const user = auth.currentUser;
    const docId = editDocId.value;
    
    db.collection("users").doc(user.uid).collection("practices").doc(docId).update({
        topic: editTopic.value,
        link: editLink.value,
        platform: editPlatform.value,
        difficulty: editDifficulty.value,
        count: Number(editCount.value)
    }).then(() => {
        closeEditModal();
        alert("Entry Updated!");
    });
}

// 7. LOAD HISTORY & RENDER (Animated)
// ==========================================
function loadHistory(uid) {
  db.collection("users").doc(uid).collection("practices").orderBy("date", "desc")
    .onSnapshot((snapshot) => {
      if (!historyTable) return;
      historyTable.innerHTML = "";

      let total = 0;
      let today = 0;
      const todayDate = new Date().toDateString();
      const uniqueDates = new Set();
      const monthlyMap = {};
      const difficultyMap = {};
      const last7DaysMap = {}; 
      
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        last7DaysMap[d.toDateString()] = 0;
      }

      // CHANGE 1: Use 'snapshot.docs' to get the 'index' for animation
      snapshot.docs.forEach((doc, index) => {
        const d = doc.data();
        const dateObj = d.date ? d.date.toDate() : new Date();
        const dateStr = dateObj.toDateString();
        
        total += Number(d.count);
        if (dateStr === todayDate) today += Number(d.count);

        // Render Row
        const topicDisplay = d.link 
            ? `<a href="${d.link}" target="_blank" class="text-teal-600 hover:underline font-medium flex items-center gap-1">${d.topic} <i data-lucide="external-link" class="w-3 h-3"></i></a>` 
            : `<span class="font-medium text-gray-800">${d.topic}</span>`;

        const row = document.createElement("tr");
        
        // CHANGE 2: Add 'table-row-animate' class
        row.className = "border-b hover:bg-gray-50 transition table-row-animate";
        
        // CHANGE 3: Add dynamic delay based on index (0.05s stagger)
        row.style.animationDelay = `${index * 0.05}s`;

        row.innerHTML = `
            <td class="px-6 py-4 text-gray-600">${dateObj.toLocaleDateString()}</td>
            <td class="px-6 py-4">${topicDisplay}</td>
            <td class="px-6 py-4 text-gray-500">${d.platform}</td>
            <td class="px-6 py-4">
                <span class="px-2 py-1 rounded text-xs font-semibold
                ${d.difficulty === 'Easy' ? 'bg-green-100 text-green-700' : 
                  d.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 
                  'bg-red-100 text-red-700'}">
                ${d.difficulty}
                </span>
            </td>
            <td class="px-6 py-4 font-bold text-gray-700">${d.count}</td>
            <td class="px-6 py-4 text-right">
                <div class="flex justify-end gap-3">
                    <button class="text-blue-500 hover:text-blue-700 transition" 
                        onclick="openEditModal('${doc.id}', '${d.topic}', '${d.link || ''}', '${d.platform}', '${d.difficulty}', '${d.count}')">
                        <i data-lucide="pencil" class="w-4 h-4"></i>
                    </button>
                    <button class="text-red-500 hover:text-red-700 transition" 
                        onclick="deletePractice('${doc.id}')">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>
            </td>
        `;
        historyTable.appendChild(row);

        // Chart Data
        uniqueDates.add(dateStr);
        const monthKey = dateObj.getFullYear() + "-" + String(dateObj.getMonth() + 1).padStart(2, "0");
        monthlyMap[monthKey] = (monthlyMap[monthKey] || 0) + Number(d.count);
        const diff = d.difficulty || "Unknown";
        difficultyMap[diff] = (difficultyMap[diff] || 0) + Number(d.count);
        if (last7DaysMap.hasOwnProperty(dateStr)) last7DaysMap[dateStr] += Number(d.count);
      });

      lucide.createIcons();
      if(totalCountEl) totalCountEl.innerText = total;
      if(todayCountEl) todayCountEl.innerText = today;
      
      calculateStreaks(uniqueDates, todayDate);
      renderCharts(last7DaysMap, monthlyMap, difficultyMap);
    });
}

function calculateStreaks(uniqueDates, todayDate) {
  
    const sortedDates = Array.from(uniqueDates).map(d => new Date(d)).sort((a, b) => a - b);
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let prevDate = null;

    sortedDates.forEach(date => {
        if (!prevDate) {
            tempStreak = 1;
        } else {
            const diffTime = Math.abs(date - prevDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            if (diffDays === 1) tempStreak++;
            else tempStreak = 1;
        }
        longestStreak = Math.max(longestStreak, tempStreak);
        prevDate = date;
    });

    if (prevDate) {
        const diffFromToday = Math.floor((new Date(todayDate) - prevDate) / (1000 * 60 * 60 * 24));
        if (diffFromToday <= 1) currentStreak = tempStreak;
        else currentStreak = 0;
    }

    if(currentStreakEl) currentStreakEl.innerText = currentStreak;
    // Inside calculateStreaks function, after calculating 'currentStreak'
if (currentStreak > 0 && currentStreak % 7 === 0) {
    // Only fire if we haven't celebrated this session
    if (!sessionStorage.getItem('celebrated')) {
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#14b8a6', '#f59e0b', '#3b82f6'] // Teal, Orange, Blue
        });
        sessionStorage.setItem('celebrated', 'true');
    }
}
    if(longestStreakEl) longestStreakEl.innerText = longestStreak;
}

function renderCharts(last7DaysMap, monthlyMap, difficultyMap) {
    const ctxWeekly = document.getElementById("progressChart");
    if (ctxWeekly) {
        if (weeklyChart) weeklyChart.destroy();
        const sortedDays = Object.keys(last7DaysMap).sort((a,b) => new Date(a) - new Date(b));
        weeklyChart = new Chart(ctxWeekly, {
            type: "bar",
            data: {
                labels: sortedDays.map(d => d.slice(0, 3)),
                datasets: [{ label: "Problems Solved", data: sortedDays.map(d => last7DaysMap[d]), backgroundColor: "#14b8a6", borderRadius: 4 }]
            },
            options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
        });
    }

    const ctxMonthly = document.getElementById("monthlyBarChart");
    if (ctxMonthly) {
        if (monthlyBarChart) monthlyBarChart.destroy();
        const months = Object.keys(monthlyMap).sort();
        monthlyBarChart = new Chart(ctxMonthly, {
            type: "bar",
            data: {
                labels: months,
                datasets: [{ label: "Monthly Progress", data: months.map(m => monthlyMap[m]), backgroundColor: "#3b82f6", borderRadius: 4 }]
            },
            options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
        });
    }

    const ctxPie = document.getElementById("monthlyPieChart");
    if (ctxPie) {
        if (monthlyPieChart) monthlyPieChart.destroy();
        monthlyPieChart = new Chart(ctxPie, {
            type: "doughnut",
            data: {
                labels: Object.keys(difficultyMap),
                datasets: [{ data: Object.values(difficultyMap), backgroundColor: ["#10b981", "#f59e0b", "#ef4444", "#a855f7"], borderWidth: 0 }]
            },
            options: { responsive: true, maintainAspectRatio: false, cutout: "70%" }
        });
    }
}

// ==========================================
// 8. UTILS & EXPORTS
// ==========================================
function exportCSV() {
  const user = auth.currentUser;
  if (!user) return;
  db.collection("users").doc(user.uid).collection("practices").orderBy("date", "asc").get()
    .then((snapshot) => {
      let csv = "Date,Topic,Link,Platform,Difficulty,Count\n";
      snapshot.forEach(doc => {
        const d = doc.data();
        const date = d.date ? d.date.toDate().toLocaleDateString() : "";
        csv += `${date},${d.topic},${d.link || ""},${d.platform},${d.difficulty},${d.count}\n`;
      });
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "dsa_practice_data.csv"; a.click();
      URL.revokeObjectURL(url);
    });
}

function toggleMenu() { if(mobileMenu) mobileMenu.classList.toggle("hidden"); }

// Expose functions globally
window.login = login;
window.signup = signup;
window.logout = logout;
window.addPractice = addPractice;
window.exportCSV = exportCSV;
window.toggleMenu = toggleMenu;
window.deletePractice = deletePractice;
// Practice Edit Exports
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;
window.saveEditPractice = saveEditPractice;
// Profile Edit Exports
window.openProfileModal = openProfileModal;
window.closeProfileModal = closeProfileModal;
window.saveProfile = saveProfile;