import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCPtphsxChpdNXGomeYIxx_2jUusdmR7vk",
  authDomain: "dsa-practice-tracker-11639.firebaseapp.com",
  projectId: "dsa-practice-tracker-11639",
  storageBucket: "dsa-practice-tracker-11639.firebasestorage.app",
  messagingSenderId: "922762381212",
  appId: "1:922762381212:web:7ea794636c76c7d69c6a59"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const historyTable = document.getElementById("historyTable");
const addBtn = document.getElementById("addBtn");
const logoutBtn = document.getElementById("logoutBtn");

let userId = null;

/* 🔐 Auth check */
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "login.html";
  } else {
    userId = user.uid;
    loadHistory();
  }
});

/* ➕ Add Practice */
addBtn.addEventListener("click", async () => {
  await addDoc(collection(db, "users", userId, "practices"), {
    topic: topic.value,
    platform: platform.value,
    difficulty: difficulty.value,
    count: Number(count.value),
    date: serverTimestamp()
  });

  topic.value = "";
  platform.value = "";
  difficulty.value = "";
  count.value = "";
});

/* 📜 Load History */
function loadHistory() {
  const q = query(
    collection(db, "users", userId, "practices"),
    orderBy("date", "desc")
  );

  onSnapshot(q, (snapshot) => {
    historyTable.innerHTML = "";

    snapshot.forEach((doc) => {
      const d = doc.data();
      const row = `
        <tr>
          <td>${d.date?.toDate().toLocaleDateString()}</td>
          <td>${d.topic}</td>
          <td>${d.platform}</td>
          <td>${d.difficulty}</td>
          <td>${d.count}</td>
        </tr>
      `;
      historyTable.innerHTML += row;
    });
  });
}

/* 🚪 Logout */
logoutBtn.addEventListener("click", () => {
  signOut(auth);
});
