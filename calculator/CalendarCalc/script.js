const grid = document.getElementById("datesGrid");
const monthLabel = document.getElementById("monthLabel");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const todayBtn = document.getElementById("todayBtn");
const openFormBtn = document.getElementById("openFormBtn");

const modal = document.getElementById("eventModal");
const closeModal = document.getElementById("closeModal");
const form = document.getElementById("eventForm");
const formTitle = document.getElementById("formTitle");
const deleteBtn = document.getElementById("deleteEventBtn");
const editIdField = document.getElementById("editId");

const colors = {
  personal: "#f78fb3",
  work: "#ffb86b",
  others: "#74b9ff"
};

// Example events
let events = [
  { id: 1, title: "Design Sync", isoDate: "2025-11-03", category: "work" },
  { id: 2, title: "Yoga", isoDate: "2025-11-04", category: "personal" },
  { id: 3, title: "Team Outing", isoDate: "2025-11-22", category: "others" }
];
let viewDate = new Date();

function isoDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function buildMonthGrid(d) {
  const first = new Date(d.getFullYear(), d.getMonth(), 1);
  const last = new Date(d.getFullYear(), d.getMonth()+1, 0);
  const startDay = first.getDay();
  const totalCells = Math.ceil((startDay + last.getDate()) / 7) * 7;
  const startCell = new Date(first);
  startCell.setDate(first.getDate() - startDay);
  const arr = [];
  for(let i=0;i<totalCells;i++){
    const c = new Date(startCell);
    c.setDate(startCell.getDate() + i);
    arr.push(c);
  }
  return arr;
}

function groupEvents(list){
  const map = {};
  list.forEach(e => (map[e.isoDate] ||= []).push(e));
  return map;
}

function render(){
  grid.innerHTML = "";
  monthLabel.textContent = viewDate.toLocaleString(undefined,{month:'long',year:'numeric'});
  const cells = buildMonthGrid(viewDate);
  const todayIso = isoDate(new Date());
  const grouped = groupEvents(events);

  cells.forEach(day=>{
    const cell = document.createElement("div");
    cell.className = "date-cell";
    if(day.getMonth() !== viewDate.getMonth()) cell.classList.add("muted");
    if(isoDate(day) === todayIso) cell.classList.add("today");

    const num = document.createElement("div");
    num.className = "date-num";
    num.textContent = day.getDate();
    cell.appendChild(num);

    const iso = isoDate(day);
    const evts = grouped[iso] || [];
    if(evts.length > 0){
      const dotRow = document.createElement("div");
      dotRow.className = "dot-row";
      evts.slice(0,3).forEach(e=>{
        const dot = document.createElement("span");
        dot.className = "tiny-dot";
        dot.style.background = colors[e.category];
        dotRow.appendChild(dot);
      });
      cell.appendChild(dotRow);

      // open edit form for first event on click
      cell.onclick = () => openEditForm(evts[0]);
    } else {
      cell.onclick = () => openAddForm(iso);
    }

    grid.appendChild(cell);
  });
}

/* 🔄 Calendar navigation */
prevBtn.onclick = () => { viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth()-1, 1); render(); };
nextBtn.onclick = () => { viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth()+1, 1); render(); };
todayBtn.onclick = () => { viewDate = new Date(); render(); };

/* 🧾 Modal handling */
openFormBtn.onclick = () => openAddForm();
closeModal.onclick = () => closeForm();
window.onclick = e => { if(e.target === modal) closeForm(); };

function openAddForm(prefillDate){
  form.reset();
  formTitle.textContent = "Add New Event";
  deleteBtn.style.display = "none";
  editIdField.value = "";
  if(prefillDate) document.getElementById("eventDate").value = prefillDate;
  modal.style.display = "flex";
}
function openEditForm(e){
  modal.style.display = "flex";
  formTitle.textContent = "Edit Event";
  document.getElementById("eventDate").value = e.isoDate;
  document.getElementById("eventTitle").value = e.title;
  document.getElementById("eventCategory").value = e.category;
  editIdField.value = e.id;
  deleteBtn.style.display = "inline-block";
}
function closeForm(){ modal.style.display = "none"; }

/* 📝 Add / Edit / Delete logic */
form.onsubmit = ev => {
  ev.preventDefault();
  const id = editIdField.value;
  const date = document.getElementById("eventDate").value;
  const title = document.getElementById("eventTitle").value;
  const category = document.getElementById("eventCategory").value;

  if(id){
    const idx = events.findIndex(x => x.id == id);
    if(idx > -1) events[idx] = { id:+id, title, isoDate:date, category };
  } else {
    events.push({ id: Date.now(), title, isoDate: date, category });
  }
  closeForm();
  render();
};

deleteBtn.onclick = () => {
  const id = editIdField.value;
  if(confirm("Delete this event?")){
    events = events.filter(e => e.id != id);
    closeForm();
    render();
  }
};

render();
