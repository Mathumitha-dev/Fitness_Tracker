const API_FIT = "/api/fitness";
const token = localStorage.getItem("token");

if (!token) {
  // not logged in
  if (!location.pathname.endsWith("login.html") && !location.pathname.endsWith("signup.html") && !location.pathname.endsWith("/")) {
    // allow index but redirect otherwise
    // window.location.href = "login.html"; // optional: uncomment to force login
  }
}

// show welcome name
const name = localStorage.getItem("name") || "User";
const welcomeEl = document.getElementById("welcome");
if (welcomeEl) welcomeEl.innerText = `Welcome, ${name}`;

// logout link
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    window.location.href = "index.html";
  });
}

// submit fitness form
const fitnessForm = document.getElementById("fitnessForm");
if (fitnessForm) {
  fitnessForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const date = document.getElementById("date").value || undefined;
    const steps = Number(document.getElementById("steps").value) || 0;
    const calories = Number(document.getElementById("calories").value) || 0;
    const workoutMinutes = Number(document.getElementById("workout").value) || 0;

    await fetch(`${API_FIT}/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ date, steps, calories, workoutMinutes })
    });

    // clear inputs
    fitnessForm.reset();
    loadData();
  });
}

// load and draw user's data
async function loadData() {
  const res = await fetch(`${API_FIT}/mydata`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  if (!res.ok) return;
  const data = await res.json();

  const labels = data.map(d => new Date(d.date).toLocaleDateString());
  const steps = data.map(d => d.steps);

  const ctx = document.getElementById("progressChart").getContext("2d");
  // destroy previous chart if exists
  if (window._progressChart) window._progressChart.destroy();

  window._progressChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Steps",
        data: steps,
        borderColor: "#2b8aef",
        tension: 0.2,
        fill: false
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: true } }
    }
  });
}

if (document.getElementById("progressChart")) loadData();
