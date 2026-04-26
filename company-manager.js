// public/js/company-manager.js

const API_URL = "/api/companies";
const tokenInput = document.getElementById("api-token");
if (!tokenInput) console.error("Error: Missing API Token input");
const API_TOKEN = tokenInput ? tokenInput.value : "";

// --- Helper: Fetch with Auth ---
async function apiFetch(url, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${API_TOKEN}`,
  };
  options.headers = { ...headers, ...options.headers };
  return fetch(url, options);
}

// --- 1. Load Companies (Visual Upgrade) ---
async function loadCompanies() {
  const list = document.getElementById("company-list");

  try {
    const response = await apiFetch(API_URL);
    const result = await response.json();

    // Error Handling
    if (!response.ok) {
      list.innerHTML = `<div class="col-12"><div class="alert alert-danger">Error: ${result.error}</div></div>`;
      return;
    }

    list.innerHTML = ""; // Clear loader

    // Empty State
    if (result.data.length === 0) {
      list.innerHTML = `
                <div class="col-12 text-center mt-5">
                    <div class="mb-3 text-muted opacity-25">
                        <i class="bi bi-buildings" style="font-size: 5rem;"></i>
                    </div>
                    <h4 class="text-muted">No companies yet</h4>
                    <p class="text-secondary">Create your first organization to get started.</p>
                </div>`;
      return;
    }

    // Generate Cards
    result.data.forEach((company) => {
      // Handle ID (Mongo Object vs String)
      const id = company._id.$oid ? company._id.$oid : company._id;

      // Safe descriptions
      const desc = company.description || "No description provided.";

      const card = `
            <div class="col-md-6 col-lg-4" id="company-${id}">
                <div class="company-card h-100 shadow-sm">
                    <div class="card-top-accent"></div>
                    <div class="card-body p-4 d-flex flex-column">
                        
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div class="icon-circle shadow-sm">
                                <i class="bi bi-building"></i>
                            </div>
                            <div class="dropdown">
                                <button class="btn btn-link text-muted p-0" data-bs-toggle="dropdown">
                                    <i class="bi bi-three-dots"></i>
                                </button>
                                <ul class="dropdown-menu dropdown-menu-end border-0 shadow">
                                    <li>
                                        <a class="dropdown-item text-danger" href="#" onclick="deleteCompany('${id}')">
                                            <i class="bi bi-trash me-2"></i>Delete
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <h4 class="fw-bold text-dark mb-2">${company.name}</h4>
                        <p class="text-muted small flex-grow-1 mb-4">
                            ${desc}
                        </p>

                        <div class="mt-auto">
                            <a href="/tasks?company_id=${id}" class="btn btn-outline-primary w-100 rounded-pill fw-semibold">
                                Manage Tasks <i class="bi bi-arrow-right ms-2"></i>
                            </a>
                        </div>
                    </div>
                </div>
            </div>`;

      list.innerHTML += card;
    });
  } catch (error) {
    console.error("JS Error:", error);
    list.innerHTML =
      '<div class="alert alert-danger">Failed to connect to server.</div>';
  }
}

// --- 2. Create Company ---
const createForm = document.getElementById("create-company-form");
if (createForm) {
  createForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("comp-name").value;
    const desc = document.getElementById("comp-desc").value;
    const btn = createForm.querySelector("button");

    // UI Feedback
    const originalText = btn.innerText;
    btn.disabled = true;
    btn.innerText = "Creating...";

    try {
      const response = await apiFetch(API_URL, {
        method: "POST",
        body: JSON.stringify({ name: name, description: desc }),
      });

      if (response.ok) {
        createForm.reset();
        const modal = bootstrap.Modal.getInstance(
          document.getElementById("createCompanyModal")
        );
        modal.hide();
        loadCompanies();
      } else {
        alert("Failed to create company");
      }
    } catch (error) {
      console.error(error);
    } finally {
      btn.disabled = false;
      btn.innerText = originalText;
    }
  });
}

// --- 3. Delete Company ---
async function deleteCompany(id) {
  if (!confirm("Are you sure? This will delete the company and ALL its tasks."))
    return;

  try {
    const response = await apiFetch(`${API_URL}?id=${id}`, {
      method: "DELETE",
    });
    if (response.ok) {
      // Animate removal
      const card = document.getElementById(`company-${id}`);
      card.style.transition = "all 0.3s";
      card.style.opacity = "0";
      card.style.transform = "scale(0.8)";
      setTimeout(() => card.remove(), 300);
    } else {
      alert("Delete failed.");
    }
  } catch (error) {
    console.error(error);
  }
}

// Initialize
loadCompanies();
