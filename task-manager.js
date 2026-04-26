// stored in public/js/task-manager.js

const API_URL = "/api/tasks";

// 1. SAFE GET: Select elements first to avoid "null" errors
const companyIdEl = document.getElementById("company-id");
const userIdEl = document.getElementById("user-id");
const apiTokenEl = document.getElementById("api-token");

// 2. Validate Critical Elements
if (!companyIdEl || !apiTokenEl) {
  console.error(
    "CRITICAL ERROR: Hidden input fields (company-id or api-token) are missing in the HTML."
  );
}

// 3. Extract Values (Safely)
const companyId = companyIdEl ? companyIdEl.value : "";
const userId = userIdEl ? userIdEl.value : "";
const API_TOKEN = apiTokenEl ? apiTokenEl.value : "";

console.log("Debug: Company ID:", companyId);

// --- HELPER: Fetch Wrapper ---
async function apiFetch(url, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${API_TOKEN}`,
  };
  options.headers = { ...headers, ...options.headers };
  return fetch(url, options);
}

// --- 1. READ: Fetch and Display Tasks (VISUAL UPGRADE) ---
async function loadTasks() {
  const taskContainer = document.getElementById("task-list");

  try {
    if (!companyId) {
      taskContainer.innerHTML =
        '<div class="alert alert-danger">Error: Missing Company ID.</div>';
      return;
    }

    const response = await apiFetch(`${API_URL}?company_id=${companyId}`);
    const result = await response.json();

    if (!response.ok) {
      taskContainer.innerHTML = `<div class="alert alert-warning">Server Message: ${
        result.error || "Unknown error"
      }</div>`;
      return;
    }

    taskContainer.innerHTML = "";

    // Empty State with Icon
    if (!result.data || result.data.length === 0) {
      taskContainer.innerHTML = `
                <div class="col-12 text-center mt-5">
                    <i class="bi bi-clipboard-check text-muted" style="font-size: 4rem;"></i>
                    <h4 class="text-muted mt-3">All caught up!</h4>
                    <p class="text-secondary">No tasks found. Click "New Task" to get started.</p>
                </div>`;
      return;
    }

    result.data.forEach((task) => {
      const taskId = task._id.$oid ? task._id.$oid : task._id;
      const assignees = task.assignees || [];
      const assigneesJson = encodeURIComponent(JSON.stringify(assignees));

      // 1. Determine Priority Color
      let priorityClass = "priority-medium"; // default
      let priorityBadge = "bg-warning text-dark";
      if (task.priority === "High") {
        priorityClass = "priority-high";
        priorityBadge = "bg-danger";
      }
      if (task.priority === "Low") {
        priorityClass = "priority-low";
        priorityBadge = "bg-success";
      }

      // 2. Assignee Badge UI
      const assigneeBadge =
        assignees.length > 0
          ? `<span class="badge rounded-pill bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 px-3 py-2">
                     <i class="bi bi-people-fill me-1"></i> ${assignees.length} Assigned
                   </span>`
          : `<span class="badge rounded-pill bg-secondary bg-opacity-10 text-secondary border px-3 py-2">
                     <i class="bi bi-person-dash me-1"></i> Unassigned
                   </span>`;

      // 3. Status Badge UI
      let statusIcon =
        task.status === "Completed" ? "bi-check-circle-fill" : "bi-circle";
      let statusClass =
        task.status === "Completed" ? "bg-success" : "bg-secondary";

      // 4. Generate Interactive Card HTML
      const card = `
            <div class="col-md-6 col-lg-4 mb-4" id="task-${taskId}">
                <div class="card h-100 shadow-sm task-card ${priorityClass}">
                    <div class="card-body p-4 d-flex flex-column">
                        
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <span class="badge ${priorityBadge} rounded-pill text-uppercase" style="font-size: 0.7rem; letter-spacing: 0.5px;">
                                ${task.priority}
                            </span>
                            <div class="dropdown">
                                <button class="btn btn-link text-muted p-0" data-bs-toggle="dropdown">
                                    <i class="bi bi-three-dots-vertical"></i>
                                </button>
                                <ul class="dropdown-menu dropdown-menu-end shadow border-0">
                                    <li><a class="dropdown-item" href="#" onclick="editTask('${taskId}', '${
        task.title
      }', '${
        task.status
      }')"><i class="bi bi-pencil me-2 text-warning"></i>Edit</a></li>
                                    <li><a class="dropdown-item text-danger" href="#" onclick="deleteTask('${taskId}')"><i class="bi bi-trash me-2"></i>Delete</a></li>
                                </ul>
                            </div>
                        </div>

                        <h5 class="card-title fw-bold text-dark mb-2">${
                          task.title
                        }</h5>
                        <p class="card-text text-muted flex-grow-1" style="font-size: 0.95rem;">
                            ${
                              task.description ||
                              '<em class="text-muted small">No description provided.</em>'
                            }
                        </p>

                        <div class="mt-4 pt-3 border-top">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                ${assigneeBadge}
                                <span class="badge ${statusClass} rounded-pill">
                                    <i class="bi ${statusIcon} me-1"></i> ${
        task.status
      }
                                </span>
                            </div>

                            <div class="d-flex gap-2">
                                <button onclick="openAssignModal('${taskId}', '${assigneesJson}')" class="btn btn-light flex-grow-1 text-primary fw-semibold btn-sm">
                                    <i class="bi bi-person-plus-fill"></i> Assign
                                </button>
                                <button onclick="openComments('${taskId}')" class="btn btn-light flex-grow-1 text-secondary fw-semibold btn-sm">
                                    <i class="bi bi-chat-text-fill"></i> Comments
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
      taskContainer.innerHTML += card;
    });
  } catch (error) {
    console.error("Critical JS Error:", error);
  }
}

// --- 2. CREATE: Add New Task ---
const createTaskForm = document.getElementById("create-task-form");
if (createTaskForm) {
  createTaskForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("task-title").value;
    const description = document.getElementById("task-desc").value;
    const priority = document.getElementById("task-priority").value;

    const data = {
      company_id: companyId,
      user_id: userId,
      title: title,
      description: description,
      priority: priority,
    };

    try {
      const response = await apiFetch(API_URL, {
        method: "POST",
        body: JSON.stringify(data),
      });

      if (response.ok) {
        document.getElementById("create-task-form").reset();
        const modalEl = document.getElementById("createTaskModal");
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
        loadTasks();
      } else {
        alert("Failed to create task");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  });
}

// --- 3. DELETE: Remove Task ---
async function deleteTask(taskId) {
  if (!confirm("Are you sure you want to delete this task?")) return;

  try {
    const response = await apiFetch(`${API_URL}?id=${taskId}`, {
      method: "DELETE",
    });
    if (response.ok) {
      document.getElementById(`task-${taskId}`).remove();
    } else {
      alert("Error deleting task");
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

// --- 4. UPDATE: Edit Task Status ---
async function editTask(taskId, currentTitle, currentStatus) {
  const newStatus = prompt(
    "Enter new status (Open, In Progress, Completed):",
    currentStatus
  );

  if (newStatus && newStatus !== currentStatus) {
    try {
      const response = await apiFetch(`${API_URL}?id=${taskId}`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) loadTasks();
    } catch (error) {
      console.error("Error updating task:", error);
    }
  }
}

// --- COMMENT SYSTEM LOGIC ---
const COMMENT_API = "/api/comments";
let currentOpenTaskId = null;

// 1. Open Modal
async function openComments(taskId) {
  currentOpenTaskId = taskId;
  document.getElementById("comment-task-id").value = taskId;

  const modalEl = document.getElementById("commentsModal");
  let modal = bootstrap.Modal.getInstance(modalEl);
  if (!modal) {
    modal = new bootstrap.Modal(modalEl);
  }

  modal.show();
  await loadComments(taskId);
}

// 2. Load Comments
async function loadComments(taskId) {
  const list = document.getElementById("comments-list");
  list.innerHTML =
    '<div class="text-center mt-3"><div class="spinner-border spinner-border-sm text-secondary"></div> <span class="text-muted">Loading...</span></div>';

  try {
    const response = await apiFetch(`${COMMENT_API}?task_id=${taskId}`);
    const result = await response.json();
    list.innerHTML = "";

    if (!result.data || result.data.length === 0) {
      list.innerHTML =
        '<p class="text-muted text-center mt-3">No comments yet. Be the first!</p>';
      return;
    }

    result.data.forEach((comment) => {
      const comId = comment._id.$oid;
      const userName = comment.user_name || "User";
      const safeContent = comment.content
        .replace(/'/g, "&apos;")
        .replace(/"/g, "&quot;");

      const actions = comment.is_owner
        ? `
                <div class="mt-1">
                    <a href="#" onclick="editComment('${comId}', '${safeContent}')" class="text-primary text-decoration-none me-3" style="font-size:0.85rem">Edit</a>
                    <a href="#" onclick="deleteComment('${comId}')" class="text-danger text-decoration-none" style="font-size:0.85rem">Delete</a>
                </div>`
        : "";

      list.innerHTML += `
                <div class="p-2 border-bottom" id="comment-${comId}">
                    <div class="d-flex justify-content-between align-items-center">
                        <strong style="font-size:0.9rem">${userName}</strong>
                        <small class="text-muted" style="font-size:0.75rem">Just now</small>
                    </div>
                    <p class="mb-1 mt-1">${comment.content}</p>
                    ${actions}
                </div>`;
    });
  } catch (error) {
    console.error(error);
    list.innerHTML =
      '<p class="text-danger text-center">Error loading comments.</p>';
  }
}

// 3. Add Comment (Button Listener)
const postBtn = document.getElementById("btn-post-comment");
if (postBtn) {
  const newBtn = postBtn.cloneNode(true);
  postBtn.parentNode.replaceChild(newBtn, postBtn);

  newBtn.addEventListener("click", async () => {
    const contentInput = document.getElementById("comment-content");
    const taskId = document.getElementById("comment-task-id").value;
    const content = contentInput.value;

    if (!content.trim()) return;

    newBtn.disabled = true;
    newBtn.innerText = "Posting...";

    try {
      const response = await apiFetch(COMMENT_API, {
        method: "POST",
        body: JSON.stringify({ task_id: taskId, content: content }),
      });

      if (response.ok) {
        contentInput.value = "";
        await loadComments(taskId);
      } else {
        alert("Failed to post comment.");
      }
    } catch (error) {
      console.error(error);
      alert("Network Error");
    } finally {
      newBtn.disabled = false;
      newBtn.innerText = "Post";
    }
  });
}

// 4. Delete Comment
async function deleteComment(id) {
  if (!confirm("Delete this comment?")) return;
  try {
    const response = await apiFetch(`${COMMENT_API}?id=${id}`, {
      method: "DELETE",
    });
    if (response.ok) {
      document.getElementById(`comment-${id}`).remove();
    } else {
      alert("Failed to delete.");
    }
  } catch (e) {
    console.error(e);
  }
}

// 5. Edit Comment
async function editComment(id, oldContent) {
  const cleanOld = oldContent.replace(/&apos;/g, "'").replace(/&quot;/g, '"');
  const newContent = prompt("Edit your comment:", cleanOld);

  if (newContent && newContent !== cleanOld) {
    try {
      const response = await apiFetch(`${COMMENT_API}?id=${id}`, {
        method: "PUT",
        body: JSON.stringify({ content: newContent }),
      });
      if (response.ok) {
        loadComments(currentOpenTaskId);
      } else {
        alert("Update failed.");
      }
    } catch (e) {
      console.error(e);
    }
  }
}

// --- ASSIGNEE SYSTEM LOGIC ---

// Global variable to store all users
let allSystemUsers = [];

// 1. Fetch Users Logic
async function fetchAllUsers() {
  if (allSystemUsers.length > 0) return;
  try {
    const response = await apiFetch("/api/users");
    const result = await response.json();
    if (response.ok) {
      allSystemUsers = result.data;
    }
  } catch (e) {
    console.error("Error fetching users:", e);
  }
}

// 2. Open Assign Modal
async function openAssignModal(taskId, currentAssigneesEncoded) {
  let currentAssignees = [];
  try {
    currentAssignees =
      JSON.parse(decodeURIComponent(currentAssigneesEncoded)) || [];
    currentAssignees = currentAssignees.map((a) => (a.$oid ? a.$oid : a));
  } catch (e) {
    console.error(e);
  }

  await fetchAllUsers();

  document.getElementById("assign-task-id").value = taskId;
  const list = document.getElementById("user-selection-list");
  list.innerHTML = "";

  allSystemUsers.forEach((user) => {
    const userId = user._id.$oid;
    const isChecked = currentAssignees.includes(userId) ? "checked" : "";

    list.innerHTML += `
            <label class="list-group-item d-flex gap-2">
                <input class="form-check-input flex-shrink-0" type="checkbox" value="${userId}" ${isChecked}>
                <span>
                    <strong>${user.name}</strong>
                    <br><small class="text-muted">${user.email}</small>
                </span>
            </label>
        `;
  });

  const modal = new bootstrap.Modal(document.getElementById("assignModal"));
  modal.show();
}

// 3. Save Assignees
const saveAssigneeBtn = document.getElementById("btn-save-assignees");
if (saveAssigneeBtn) {
  // Clone to prevent duplicate listeners
  const newSaveBtn = saveAssigneeBtn.cloneNode(true);
  saveAssigneeBtn.parentNode.replaceChild(newSaveBtn, saveAssigneeBtn);

  newSaveBtn.addEventListener("click", async () => {
    const taskId = document.getElementById("assign-task-id").value;
    const checkboxes = document.querySelectorAll(
      "#user-selection-list input[type='checkbox']:checked"
    );
    const selectedIds = Array.from(checkboxes).map((cb) => cb.value);

    newSaveBtn.disabled = true;
    newSaveBtn.innerText = "Saving...";

    try {
      const response = await apiFetch("/api/tasks/assign", {
        method: "POST",
        body: JSON.stringify({ task_id: taskId, assignees: selectedIds }),
      });

      if (response.ok) {
        const modalEl = document.getElementById("assignModal");
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
        loadTasks();
      } else {
        alert("Failed to assign users.");
      }
    } catch (error) {
      console.error(error);
      alert("Network Error");
    } finally {
      newSaveBtn.disabled = false;
      newSaveBtn.innerText = "Save Changes";
    }
  });
}

// Start App
loadTasks();
