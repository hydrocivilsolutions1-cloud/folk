<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Upload Book — BookHive</title>
  <link rel="stylesheet" href="/src/style.css"/>
  <style>
    .drop-zone {
      border: 2px dashed var(--sky-mid, #7dd3fc);
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
      cursor: pointer;
      transition: background 0.2s, border-color 0.2s;
      background: var(--sky-light, #f0f9ff);
    }
    .drop-zone:hover, .drop-zone.drag-over {
      background: #e0f2fe;
      border-color: var(--sky-dark, #0284c7);
    }
    .drop-zone input[type="file"] { display: none; }
    .drop-zone .dz-icon { font-size: 2rem; color: var(--sky-dark, #0284c7); }
    .drop-zone .dz-label { font-size: 0.88rem; color: var(--gray-500, #6b7280); margin-top: 0.4rem; }
    .drop-zone .dz-chosen { font-size: 0.85rem; font-weight: 600; color: #16a34a; margin-top: 0.5rem; word-break: break-all; }
    .progress-bar-wrap { display: none; background: #e5e7eb; border-radius: 999px; height: 8px; margin-top: 0.75rem; overflow: hidden; }
    .progress-bar { height: 100%; border-radius: 999px; background: linear-gradient(90deg,#38bdf8,#0284c7); width: 0%; transition: width 0.3s; }
    .cover-preview-img { max-height: 180px; border-radius: 10px; margin-top: 0.75rem; display: none; width: 100%; object-fit: cover; }
  </style>
</head>
<body>
<div id="main-navbar"></div>
<div class="welcome-banner" style="padding:1.5rem 0"><div class="container"><h1>Upload a Book</h1></div></div>
<div class="layout-with-sidebar">
  <nav class="sidebar">
    <a href="/seller/dashboard.html" class="sidebar-link"><i class="ti ti-layout-dashboard"></i> Overview</a>
    <a href="/seller/listings.html" class="sidebar-link"><i class="ti ti-books"></i> My Books</a>
    <a href="/seller/upload.html" class="sidebar-link active"><i class="ti ti-upload"></i> Upload Book</a>
    <a href="/seller/orders.html" class="sidebar-link"><i class="ti ti-package"></i> Orders</a>
    <a href="/seller/earnings.html" class="sidebar-link"><i class="ti ti-coin"></i> Earnings</a>
    <div style="margin-top:auto;padding-top:1rem"><button class="sidebar-link" onclick="window.signOutNow()" style="width:100%;text-align:left"><i class="ti ti-logout"></i> Sign Out</button></div>
  </nav>
  <main class="main-content">
    <div id="upload-error" class="auth-error" style="display:none"></div>
    <div class="upload-grid">

      <!-- Left: Book Details -->
      <div class="card">
        <div class="card-header"><p class="card-title">Book Details</p></div>
        <div class="form-group"><label class="form-label">Book Title *</label><input id="u-title" class="form-input" placeholder="Enter book title"/></div>
        <div class="form-group"><label class="form-label">Author *</label><input id="u-author" class="form-input" placeholder="Author name"/></div>
        <div class="form-group"><label class="form-label">ISBN (optional)</label><input id="u-isbn" class="form-input" placeholder="ISBN number"/></div>
        <div class="form-group">
          <label class="form-label">Category *</label>
          <select id="u-cat" class="form-select">
            <option value="">Select category…</option>
            <option value="fiction">Fiction</option>
            <option value="nonfiction">Non-Fiction</option>
            <option value="academic">Academic</option>
            <option value="children">Children</option>
            <option value="business">Business</option>
            <option value="religion">Religion</option>
            <option value="science">Science</option>
            <option value="history">History</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Format *</label>
          <select id="u-format" class="form-select">
            <option value="digital">Digital (PDF/eBook)</option>
            <option value="physical">Physical (Printed)</option>
            <option value="both">Both Digital and Physical</option>
          </select>
        </div>
        <div class="form-group"><label class="form-label">Price (MWK) *</label><input id="u-price" type="number" class="form-input" placeholder="e.g. 2500" min="0"/></div>
        <div class="form-group"><label class="form-label">Description *</label><textarea id="u-desc" class="form-textarea" rows="4" placeholder="Describe the book…"></textarea></div>
      </div>

      <!-- Right: Files + Submit -->
      <div>
        <!-- Cover Image Upload -->
        <div class="card" style="margin-bottom:1.25rem">
          <div class="card-header"><p class="card-title">Cover Image</p></div>
          <div class="drop-zone" id="cover-dz" onclick="document.getElementById('cover-file').click()"
               ondragover="dzDrag(event,'cover-dz',true)" ondragleave="dzDrag(event,'cover-dz',false)"
               ondrop="dzDrop(event,'cover-file','cover-dz')">
            <input type="file" id="cover-file" accept="image/*" onchange="onCoverPick(this)"/>
            <div class="dz-icon"><i class="ti ti-photo"></i></div>
            <div class="dz-label">Click or drag &amp; drop a cover image<br/><small>JPG, PNG, WebP — max 5 MB</small></div>
            <div class="dz-chosen" id="cover-chosen" style="display:none"></div>
          </div>
          <img id="cover-preview-img" class="cover-preview-img" alt="Cover preview"/>
          <div class="progress-bar-wrap" id="cover-prog-wrap"><div class="progress-bar" id="cover-prog"></div></div>
        </div>

        <!-- PDF Upload -->
        <div class="card" style="margin-bottom:1.25rem">
          <div class="card-header"><p class="card-title">PDF / eBook File</p></div>
          <div class="drop-zone" id="pdf-dz" onclick="document.getElementById('pdf-file').click()"
               ondragover="dzDrag(event,'pdf-dz',true)" ondragleave="dzDrag(event,'pdf-dz',false)"
               ondrop="dzDrop(event,'pdf-file','pdf-dz')">
            <input type="file" id="pdf-file" accept=".pdf,application/pdf" onchange="onPdfPick(this)"/>
            <div class="dz-icon"><i class="ti ti-file-type-pdf"></i></div>
            <div class="dz-label">Click or drag &amp; drop the PDF<br/><small>PDF only — max 50 MB</small></div>
            <div class="dz-chosen" id="pdf-chosen" style="display:none"></div>
          </div>
          <div class="progress-bar-wrap" id="pdf-prog-wrap"><div class="progress-bar" id="pdf-prog"></div></div>
        </div>

        <!-- Submit -->
        <div class="card">
          <div class="card-header"><p class="card-title">Submit</p></div>
          <p style="font-size:0.88rem;color:var(--gray-500);margin-bottom:1.25rem">Books are reviewed before being published. You'll be notified once approved. Platform commission: 10%.</p>
          <button class="btn btn-primary btn-full btn-lg" onclick="submitBook()" id="upload-btn">
            <i class="ti ti-upload"></i> Submit for Review
          </button>
        </div>
      </div>

    </div>
  </main>
</div>
<div id="main-footer"></div>
<div id="bottom-nav"></div>
<script type="module">
import { renderNavbar, renderFooter, renderBottomNav } from "/src/js/navbar.js";
import { supabase } from "/src/js/supabase.js";
import { getUserSafe } from "/src/js/auth.js";
import { showToast } from "/src/js/cart.js";

renderNavbar(); renderFooter(); renderBottomNav();

const user = await getUserSafe("seller");
if (!user) window.location.href = "/auth.html";

// ── Drag-and-drop helpers ────────────────────────────────────────────────────
window.dzDrag = (e, dzId, over) => {
  e.preventDefault();
  document.getElementById(dzId).classList.toggle("drag-over", over);
};

window.dzDrop = (e, inputId, dzId) => {
  e.preventDefault();
  document.getElementById(dzId).classList.remove("drag-over");
  const file = e.dataTransfer.files[0];
  if (!file) return;
  const input = document.getElementById(inputId);
  const dt = new DataTransfer();
  dt.items.add(file);
  input.files = dt.files;
  input.dispatchEvent(new Event("change"));
};

// ── Cover image preview ──────────────────────────────────────────────────────
window.onCoverPick = (input) => {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { showToast("Cover image must be under 5 MB", "error"); input.value = ""; return; }
  const lbl = document.getElementById("cover-chosen");
  lbl.textContent = file.name; lbl.style.display = "block";
  const preview = document.getElementById("cover-preview-img");
  preview.src = URL.createObjectURL(file); preview.style.display = "block";
};

// ── PDF pick ─────────────────────────────────────────────────────────────────
window.onPdfPick = (input) => {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 50 * 1024 * 1024) { showToast("PDF must be under 50 MB", "error"); input.value = ""; return; }
  const lbl = document.getElementById("pdf-chosen");
  lbl.textContent = `${file.name} (${(file.size/1024/1024).toFixed(1)} MB)`; lbl.style.display = "block";
};

// ── Upload a file to Supabase Storage ────────────────────────────────────────
async function uploadFile(bucket, file, userId, progressBarId, progressWrapId) {
  const wrap = document.getElementById(progressWrapId);
  const bar  = document.getElementById(progressBarId);
  wrap.style.display = "block";
  bar.style.width = "10%";

  const ext  = file.name.split(".").pop();
  const path = `${userId}/${Date.now()}.${ext}`;

  // Supabase JS v2 upload (no XHR progress, simulate with steps)
  bar.style.width = "40%";
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });
  if (error) { wrap.style.display = "none"; throw new Error(error.message); }

  bar.style.width = "100%";
  const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(path);
  return publicUrl;
}

// ── Submit ───────────────────────────────────────────────────────────────────
window.submitBook = async () => {
  if (!user) { window.location.href = "/auth.html"; return; }

  const title  = document.getElementById("u-title").value.trim();
  const author = document.getElementById("u-author").value.trim();
  const price  = parseFloat(document.getElementById("u-price").value) || 0;
  const desc   = document.getElementById("u-desc").value.trim();
  const format = document.getElementById("u-format").value;
  const errEl  = document.getElementById("upload-error");

  errEl.style.display = "none";
  if (!title || !author || !desc) { showToast("Please fill in all required fields", "error"); return; }

  const coverFile = document.getElementById("cover-file").files[0];
  const pdfFile   = document.getElementById("pdf-file").files[0];

  const btn = document.getElementById("upload-btn");
  btn.disabled = true; btn.innerHTML = '<i class="ti ti-loader"></i> Uploading…';

  try {
    // 1. Upload cover image
    let coverUrl = null;
    if (coverFile) {
      btn.innerHTML = '<i class="ti ti-loader"></i> Uploading cover…';
      coverUrl = await uploadFile("covers", coverFile, user.id, "cover-prog", "cover-prog-wrap");
    }

    // 2. Upload PDF
    let pdfUrl = null;
    if (pdfFile) {
      btn.innerHTML = '<i class="ti ti-loader"></i> Uploading PDF…';
      pdfUrl = await uploadFile("books", pdfFile, user.id, "pdf-prog", "pdf-prog-wrap");
    }

    // 3. Resolve category
    btn.innerHTML = '<i class="ti ti-loader"></i> Saving…';
    const catSlug = document.getElementById("u-cat").value;
    let catId = null;
    if (catSlug) {
      const { data: cat } = await supabase.from("categories").select("id").eq("slug", catSlug).single();
      catId = cat?.id || null;
    }

    // 4. Insert book record
    const { error } = await supabase.from("books").insert({
      seller_id:   user.id,
      title, author,
      isbn:        document.getElementById("u-isbn").value || null,
      category_id: catId,
      format, price, description: desc,
      cover_url:   coverUrl,
      pdf_url:     pdfUrl,
      status:      "approved",
    });

    if (error) throw new Error(error.message);

    showToast("Book submitted for review!", "success");
    setTimeout(() => window.location.href = "/seller/listings.html", 1500);

  } catch (err) {
    errEl.textContent = "Upload failed: " + err.message;
    errEl.style.display = "block";
    showToast("Error: " + err.message, "error");
    btn.disabled = false;
    btn.innerHTML = '<i class="ti ti-upload"></i> Submit for Review';
  }
};
</script>
</body>
</html>
