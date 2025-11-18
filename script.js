const addBtn = document.getElementById("addBtn");
const taskInput = document.getElementById("taskInput");
const categorySelect = document.getElementById("categorySelect");
const dueDate = document.getElementById("dueDate");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filterBtn");
const themeToggle = document.getElementById("themeToggle");

const editModal = document.getElementById("editModal");
const editInput = document.getElementById("editInput");
const editCategory = document.getElementById("editCategory");
const editDue = document.getElementById("editDue");
const saveEdit = document.getElementById("saveEdit");
const closeEdit = document.getElementById("closeEdit");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let editIndex = null;
let currentFilter = "all";

renderTasks();

/* ---------- Save Tasks ---------- */
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

/* ---------- Add Task ---------- */
addBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    if (!text) return;

    tasks.push({
        text,
        category: categorySelect.value,
        due: dueDate.value,
        completed: false
    });

    taskInput.value = "";
    dueDate.value = "";
    
    saveTasks();
    renderTasks();
});

/* ---------- Render Tasks ---------- */
function renderTasks() {
    taskList.innerHTML = "";

    const searchTerm = searchInput.value.toLowerCase();

    tasks
        .filter(task => {
            if (currentFilter === "completed" && !task.completed) return false;
            if (currentFilter === "active" && task.completed) return false;
            if (!task.text.toLowerCase().includes(searchTerm)) return false;
            return true;
        })
        .forEach((task, index) => {
            const li = document.createElement("li");
            li.draggable = true;

            if (task.completed) li.classList.add("completed");

            li.innerHTML = `
                <div>
                    <span>${task.text}</span>
                    <span class="categoryTag cat-${task.category}">${task.category}</span>
                    <div class="due">${task.due ? "Due: " + task.due : ""}</div>
                </div>

                <div class="buttons">
                    <button class="editBtn">Edit</button>
                    <button class="deleteBtn">X</button>
                </div>
            `;

            // Toggle completed
            li.querySelector("span").addEventListener("click", () => {
                task.completed = !task.completed;
                saveTasks();
                renderTasks();
            });

            // Delete
            li.querySelector(".deleteBtn").addEventListener("click", () => {
                tasks.splice(index, 1);
                saveTasks();
                renderTasks();
            });

            // Edit
            li.querySelector(".editBtn").addEventListener("click", () => {
                editIndex = index;
                editInput.value = task.text;
                editCategory.value = task.category;
                editDue.value = task.due;
                editModal.style.display = "flex";
            });

            /* Drag + Drop Handlers */
            li.addEventListener("dragstart", () => {
                li.classList.add("dragging");
                li.dataset.index = index;
            });

            li.addEventListener("dragend", () => {
                li.classList.remove("dragging");
            });

            taskList.appendChild(li);
        });
}

/* ---------- Drag & Drop Sorting ---------- */
taskList.addEventListener("dragover", e => {
    e.preventDefault();
    const dragging = document.querySelector(".dragging");
    const items = [...taskList.querySelectorAll("li:not(.dragging)")];

    let nextItem = items.find(item =>
        e.clientY <= item.offsetTop + item.offsetHeight / 2
    );

    taskList.insertBefore(dragging, nextItem);

    const oldIndex = dragging.dataset.index;
    const newIndex = [...taskList.children].indexOf(dragging);

    const moved = tasks.splice(oldIndex, 1)[0];
    tasks.splice(newIndex, 0, moved);

    saveTasks();
});

/* ---------- Search ---------- */
searchInput.addEventListener("input", renderTasks);

/* ---------- Filters ---------- */
filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

/* ---------- Edit Modal ---------- */
saveEdit.addEventListener("click", () => {
    tasks[editIndex].text = editInput.value.trim();
    tasks[editIndex].category = editCategory.value;
    tasks[editIndex].due = editDue.value;

    saveTasks();
    renderTasks();
    editModal.style.display = "none";
});

closeEdit.addEventListener("click", () => {
    editModal.style.display = "none";
});

/* ---------- Dark Mode ---------- */
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});
