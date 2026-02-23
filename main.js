let pages = [];

const data_url =
  "https://raw.githubusercontent.com/098orin/michi_matome_crawler/refs/heads/master/index.json";

const listEl = document.getElementById("list");
const iframe = document.getElementById("iframe");
const searchInput = document.getElementById("search");
const darkToggle = document.getElementById("darkToggle");

// Load JSON
fetch(data_url)
  .then((res) => res.json())
  .then((data) => {
    pages = data;
    renderList(pages);
  });

// Load dark mode preference
if (localStorage.getItem("darkMode") === "true") {
  document.body.classList.add("dark");
}

// Toggle dark mode
darkToggle.onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", document.body.classList.contains("dark"));
};

// Render list
function renderList(items) {
  listEl.innerHTML = "";
  items.forEach((page) => {
    const div = document.createElement("div");
    div.className = "item";
    if (localStorage.getItem("read_" + page.id)) {
      div.classList.add("read"); // mark read
    }
    div.innerHTML = `<strong>${page.title}</strong><br>${page.description || ""}`;
    div.onclick = () => {
      loadPage(page.url);
      markRead(page.id);
      renderRelated(page);
    };
    listEl.appendChild(div);
  });
}

function loadPage(url) {
  // Show loader
  loader.style.display = "flex";
  iframe.style.display = "none";

  // Set iframe src
  iframe.src = url.replace("http", "https");

  // Wait for iframe to load
  iframe.onload = () => {
    loader.style.display = "none";
    iframe.style.display = "block";
  };
}

// Mark page as read
function markRead(id) {
  localStorage.setItem("read_" + id, "true");
  const div =
    [...listEl.children].find((d) => d.innerHTML.includes(id)) || null;
  if (div) div.classList.add("read");
}

// Filter on search
searchInput.addEventListener("input", () => {
  const q = searchInput.value.toLowerCase();
  renderList(
    pages.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q)),
    ),
  );
});

// Show related pages
function renderRelated(current) {
  const related = pages
    .filter(
      (p) =>
        p.id !== current.id && p.title.includes(current.title.split(" ")[0]),
    )
    .slice(0, 5);

  if (related.length === 0) return;

  const header = document.createElement("div");
  header.innerHTML = "<h4>関連ページ</h4>";
  listEl.appendChild(header);

  related.forEach((page) => {
    const div = document.createElement("div");
    div.className = "item";
    if (localStorage.getItem("read_" + page.id)) div.classList.add("read");
    div.innerHTML = page.title;
    div.onclick = () => {
      iframe.src = page.url;
      markRead(page.id);
    };
    listEl.appendChild(div);
  });
}
