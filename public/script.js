const tempEl = document.getElementById("current-temp");
const humEl = document.getElementById("current-hum");
const timeEl = document.getElementById("current-time");
const statusEl = document.getElementById("status");
const bodyEl = document.getElementById("readings-body");
const allBodyEl = document.getElementById("all-body");
const btn = document.getElementById("fetch-now-btn");

const fmt = (d) => new Date(d).toLocaleString();

function setStatus(msg, type = "") {
  statusEl.textContent = msg;
  statusEl.className = "status " + type;
}

async function loadCurrent() {
  try {
    const res = await fetch("/api/readings/current");
    if (res.status === 404) {
      tempEl.textContent = "--";
      humEl.textContent = "--";
      timeEl.textContent = "No reading yet — click Fetch Now";
      return;
    }
    const r = await res.json();
    tempEl.textContent = `${r.temperature} °C`;
    humEl.textContent = `${r.humidity} %`;
    timeEl.textContent = `Last updated: ${fmt(r.timestamp)}`;
  } catch (err) {
    timeEl.textContent = "Error loading current reading";
  }
}

async function loadLast24() {
  try {
    const res = await fetch("/api/readings/last24");
    const readings = await res.json();
    document.getElementById("count-24").textContent = `(${readings.length})`;
    if (!readings.length) {
      bodyEl.innerHTML = '<tr><td colspan="5" class="empty">No readings in the last 24 hours</td></tr>';
      return;
    }
    bodyEl.innerHTML = readings
      .map(
        (r, i) => `<tr>
          <td>${i + 1}</td>
          <td>${fmt(r.timestamp)}</td>
          <td>${r.temperature}</td>
          <td>${r.humidity}</td>
          <td><button class="del-btn" data-id="${r._id}">Delete</button></td>
        </tr>`
      )
      .join("");
  } catch (err) {
    bodyEl.innerHTML = '<tr><td colspan="5" class="empty">Error loading readings</td></tr>';
  }
}

async function loadAll() {
  try {
    const res = await fetch("/api/readings");
    const readings = await res.json();
    document.getElementById("count-all").textContent = `(${readings.length})`;
    if (!readings.length) {
      allBodyEl.innerHTML = '<tr><td colspan="4" class="empty">No readings stored</td></tr>';
      return;
    }
    allBodyEl.innerHTML = readings
      .map(
        (r, i) => `<tr><td>${i + 1}</td><td>${fmt(r.timestamp)}</td><td>${r.temperature}</td><td>${r.humidity}</td></tr>`
      )
      .join("");
  } catch (err) {
    allBodyEl.innerHTML = '<tr><td colspan="4" class="empty">Error loading readings</td></tr>';
  }
}

function refreshUI() {
  return Promise.all([loadCurrent(), loadLast24(), loadAll()]);
}

btn.addEventListener("click", async () => {
  btn.disabled = true;
  setStatus("Fetching new reading…");
  try {
    const res = await fetch("/api/readings/fetch-now", { method: "POST" });
    if (!res.ok) throw new Error((await res.json()).error || "Request failed");
    await refreshUI();
    setStatus("New reading stored successfully ✔", "ok");
  } catch (err) {
    setStatus("Error: " + err.message, "err");
  } finally {
    btn.disabled = false;
  }
});

bodyEl.addEventListener("click", async (e) => {
  const id = e.target.dataset.id;
  if (!id || !confirm("Delete this reading?")) return;
  await fetch(`/api/readings/${id}`, { method: "DELETE" });
  refreshUI();
});

refreshUI();
setInterval(refreshUI, 60 * 1000); // auto-refresh every minute
