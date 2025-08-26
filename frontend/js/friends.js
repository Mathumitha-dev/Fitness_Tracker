const API_FRIENDS = "/api/friends";
const tokenFriends = localStorage.getItem("token");

async function fetchFriendsList() {
  const res = await fetch(`${API_FRIENDS}/list`, {
    headers: { "Authorization": `Bearer ${tokenFriends}` }
  });
  if (!res.ok) return;
  const friends = await res.json();
  const ul = document.getElementById("friendsList");
  ul.innerHTML = "";
  if (!friends.length) ul.innerHTML = "<li>No friends yet. Add someone!</li>";
  friends.forEach(f => {
    const li = document.createElement("li");
    li.textContent = `${f.name} — ${f.email}`;
    ul.appendChild(li);
  });
}

document.getElementById("addFriendForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("friendEmail").value.trim();
  const msg = document.getElementById("addFriendMsg");

  const res = await fetch(`${API_FRIENDS}/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${tokenFriends}` },
    body: JSON.stringify({ email })
  });
  const data = await res.json();
  if (res.ok) {
    msg.innerText = "Friend added: " + (data.friend.name || data.friend.email);
    document.getElementById("friendEmail").value = "";
    fetchFriendsList();
    drawFriendsChart();
  } else {
    msg.innerText = data.msg || data.error || "Unable to add friend";
  }
});

// draw chart comparing user's steps with friends (last 30 days)
async function drawFriendsChart() {
  const res = await fetch(`${API_FRIENDS}/data?days=30`, {
    headers: { "Authorization": `Bearer ${tokenFriends}` }
  });
  if (!res.ok) return;
  const { friendsData, myData } = await res.json();

  // We'll aggregate by date: for each date, sum steps per user
  const map = new Map(); // key: dateStr -> { my: steps, friendId: {name, steps}...}

  // helper to push values into map
  function pushToMap(dateStr, key, value, name) {
    if (!map.has(dateStr)) map.set(dateStr, { date: dateStr, my: 0, friends: {} });
    const obj = map.get(dateStr);
    if (key === "my") obj.my += value;
    else obj.friends[name] = (obj.friends[name] || 0) + value;
  }

  myData.forEach(d => {
    const dateStr = new Date(d.date).toLocaleDateString();
    pushToMap(dateStr, "my", d.steps, null);
  });

  friendsData.forEach(d => {
    const dateStr = new Date(d.date).toLocaleDateString();
    const name = d.user.name || d.user.email;
    pushToMap(dateStr, "friend", d.steps, name);
  });

  // Build labels and datasets (we'll show my steps + up to 3 friends for clarity)
  const sortedDates = Array.from(map.keys()).sort((a,b) => new Date(a) - new Date(b));
  const labels = sortedDates;

  const myStepsArr = sortedDates.map(k => map.get(k).my || 0);

  // Collect unique friend names (limit 3)
  const friendNamesSet = new Set();
  friendsData.forEach(d => friendNamesSet.add(d.user.name || d.user.email));
  const friendNames = Array.from(friendNamesSet).slice(0, 3);

  const friendDatasets = friendNames.map(name => {
    const arr = sortedDates.map(k => (map.get(k).friends[name] || 0));
    return { label: name, data: arr };
  });

  const ctx = document.getElementById("friendsChart").getContext("2d");
  if (window._friendsChart) window._friendsChart.destroy();

  const datasets = [
    { label: "You", data: myStepsArr, borderColor: "#2b8aef", tension: 0.2, fill: false }
  ].concat(friendDatasets.map((d, idx) => ({
    label: d.label,
    data: d.data,
    borderColor: ["#ef5b5b","#f5a623","#2ecc71"][idx] || "#999",
    tension: 0.2,
    fill: false
  })));

  window._friendsChart = new Chart(ctx, {
    type: "line",
    data: { labels, datasets },
    options: { responsive: true }
  });
}

// initial load
fetchFriendsList();
drawFriendsChart();

// logout
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", (e) => {
    e.preventDefault();
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    window.location.href = "index.html";
  });
}
