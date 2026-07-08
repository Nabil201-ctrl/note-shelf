let notes = [];
let activeId = null;

const listEl = document.getElementById("note-list");
const titleEl = document.getElementById("title");
const tagsEl = document.getElementById("tags");
const bodyEl = document.getElementById("body");
const searchEl = document.getElementById("search");

async function fetchNotes(query) {
  const url = query ? `/api/notes?q=${encodeURIComponent(query)}` : "/api/notes";
  const res = await fetch(url);
  notes = await res.json();
  renderList();
}

function renderList() {
  listEl.innerHTML = "";
  for (const note of notes) {
    const li = document.createElement("li");
    li.className = note.id === activeId ? "active" : "";
    li.innerHTML = `<strong>${note.title}</strong><div class="meta">${note.tags.join(", ")}</div>`;
    li.onclick = () => selectNote(note.id);
    listEl.appendChild(li);
  }
}

function selectNote(id) {
  activeId = id;
  const note = notes.find((n) => n.id === id);
  if (!note) return;
  titleEl.value = note.title;
  tagsEl.value = note.tags.join(", ");
  bodyEl.value = note.body;
  renderList();
}

function clearEditor() {
  activeId = null;
  titleEl.value = "";
  tagsEl.value = "";
  bodyEl.value = "";
  renderList();
}

document.getElementById("new-btn").onclick = clearEditor;

document.getElementById("save-btn").onclick = async () => {
  const payload = {
    title: titleEl.value,
    body: bodyEl.value,
    tags: tagsEl.value.split(",").map((t) => t.trim()).filter(Boolean),
  };

  if (activeId) {
    await fetch(`/api/notes/${activeId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } else {
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const note = await res.json();
    activeId = note.id;
  }

  await fetchNotes(searchEl.value);
  selectNote(activeId);
};

document.getElementById("delete-btn").onclick = async () => {
  if (!activeId || !confirm("Delete this note?")) return;
  await fetch(`/api/notes/${activeId}`, { method: "DELETE" });
  clearEditor();
  await fetchNotes(searchEl.value);
};

searchEl.oninput = () => fetchNotes(searchEl.value);

fetchNotes();