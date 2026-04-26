<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Companies</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
    
    <style>
        body {
            background-color: #f0f2f5;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        /* Consistent Gradient Navbar */
        .navbar-custom {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }

        /* Company Card Styling */
        .company-card {
            border: none;
            border-radius: 15px;
            background: white;
            transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
            overflow: hidden;
            position: relative;
        }
        
        .company-card:hover {
            transform: translateY(-8px);
            box-shadow: 0 15px 30px rgba(0,0,0,0.1);
        }

        /* Decorative top bar on cards */
        .card-top-accent {
            height: 6px;
            background: linear-gradient(90deg, #667eea, #764ba2);
            width: 100%;
        }

        /* Icon Container */
        .icon-circle {
            width: 50px;
            height: 50px;
            background-color: #f3f4f6;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #764ba2;
            font-size: 1.5rem;
            margin-bottom: 1rem;
        }

        /* Add Button Style */
        .btn-add-company {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border: none;
            color: white;
            padding: 10px 25px;
            border-radius: 50px;
            font-weight: 600;
            box-shadow: 0 4px 15px rgba(118, 75, 162, 0.3);
            transition: transform 0.2s;
        }
        .btn-add-company:hover {
            transform: scale(1.05);
            color: white;
        }
    </style>
</head>
<body>

    <input type="hidden" id="api-token" value="<?php echo $_SESSION['api_token'] ?? ''; ?>">

    <nav class="navbar navbar-expand-lg navbar-dark navbar-custom mb-5 px-3">
        <div class="container-fluid">
            <a class="navbar-brand fw-bold" href="/">
                <i class="bi bi-kanban-fill me-2"></i>Hussnain's Task management
            </a>
            <div class="d-flex align-items-center gap-3">
                <span class="text-white opacity-75 small d-none d-md-block">Logged in as User</span>
                <a href="/logout" class="btn btn-danger btn-sm rounded-pill px-3 shadow-sm">
                    <i class="bi bi-box-arrow-right"></i> Logout
                </a>
            </div>
        </div>
    </nav>

    <div class="container">
        <div class="d-flex justify-content-between align-items-end mb-5">
            <div>
                <h2 class="fw-bold text-dark mb-1">My Organizations</h2>
                <p class="text-muted mb-0">Select a company to manage its projects and tasks.</p>
            </div>
            <button class="btn btn-add-company" data-bs-toggle="modal" data-bs-target="#createCompanyModal">
                <i class="bi bi-plus-lg me-2"></i>New Company
            </button>
        </div>

        <div class="row g-4" id="company-list">
            <div class="col-12 text-center mt-5">
                <div class="spinner-border text-primary" role="status"></div>
                <p class="mt-3 text-muted">Loading your workspace...</p>
            </div>
        </div>
    </div>

    <div class="modal fade" id="createCompanyModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content border-0 shadow-lg rounded-4">
                <div class="modal-header border-0 pb-0">
                    <h5 class="modal-title fw-bold ms-2">Create Workspace</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body p-4">
                    <div class="text-center mb-4">
                        <div class="bg-light rounded-circle d-inline-flex p-3">
                            <i class="bi bi-building-add text-primary fs-2"></i>
                        </div>
                        <p class="text-muted mt-2 small">Start a new organization to group your tasks.</p>
                    </div>
                    <form id="create-company-form">
                        <div class="mb-3">
                            <label class="form-label fw-semibold text-secondary small text-uppercase">Company Name</label>
                            <input type="text" id="comp-name" class="form-control form-control-lg bg-light border-0" placeholder="e.g. Acme Corp" required>
                        </div>
                        <div class="mb-4">
                            <label class="form-label fw-semibold text-secondary small text-uppercase">Description</label>
                            <textarea id="comp-desc" class="form-control bg-light border-0" rows="3" placeholder="What does this team do?"></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary w-100 py-2 rounded-pill fw-bold">Create Company</button>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="/js/company-manager.js"></script>
</body>
</html>