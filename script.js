
// ===================================
// JANO MARKET - SHARED CREATOR SHOWCASE
// ===================================

const API = "https://jano-market-api.eyu8chris.workers.dev";
const TELEGRAM = "jano_market_Manager";

let accounts = [];
let adminPassword = "";
let editingId = null;
let selectedImages = [];

// ===================================
// NUMBER FORMATTING
// ===================================

function parseMetric(value) {
  const input = String(value || "").trim().toLowerCase()
    .replace(/,/g, "");

  const match = input.match(
    /^(\d+(?:\.\d+)?)\s*(k|thousand|m|mil|million|b|billion)?$/
  );

  if (!match) return null;

  const number = Number(match[1]);
  const suffix = match[2];

  const multiplier = {
    k: 1000,
    thousand: 1000,
    m: 1000000,
    mil: 1000000,
    million: 1000000,
    b: 1000000000,
    billion: 1000000000
  };

  return number * (multiplier[suffix] || 1);
}

function formatMetric(value) {
  const raw = String(value || "").trim();
  const number = parseMetric(raw);

  if (number === null) return raw || "0";

  const hasSuffix = /[a-z]/i.test(raw);

  if (!hasSuffix) {
    return number.toLocaleString("en-US");
  }

  const abs = Math.abs(number);

  if (abs >= 1000000000) {
    return (number / 1000000000) + "B";
  }

  if (abs >= 1000000) {
    return (number / 1000000) + "M";
  }

  if (abs >= 1000) {
    return (number / 1000) + "K";
  }

  return number.toLocaleString("en-US");
}

// ===================================
// API
// ===================================

async function loadAccounts() {
  const grid = document.getElementById("accountGrid");

  try {
    const response = await fetch(API);
    if (!response.ok) throw new Error("Could not load profiles.");

    const data = await response.json();
    accounts = data.record?.listings || [];

    renderAccounts();
  } catch (error) {
    grid.innerHTML =
      '<p class="empty">Could not load profiles. Please refresh.</p>';
  }
}

async function saveToServer() {
  const response = await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + adminPassword
    },
    body: JSON.stringify({ listings: accounts })
  });

  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || "Could not save profiles.");
  }

  return true;
}

// ===================================
// INITIALIZATION
// ===================================

document.addEventListener("DOMContentLoaded", () => {
  loadAccounts();

  document.getElementById("adminOpen")
    .addEventListener("click", openLogin);

  document.getElementById("loginButton")
    .addEventListener("click", login);

  document.getElementById("addAccountButton")
    .addEventListener("click", newAccount);

  document.getElementById("searchInput")
    .addEventListener("input", renderAccounts);

  document.getElementById("accountForm")
    .addEventListener("submit", saveAccount);

  document.getElementById("accountImages")
    .addEventListener("change", handleImages);

  document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
      closeModal(button.dataset.close);
    });
  });
});

// ===================================
// MODALS
// ===================================

function openLogin() {
  document.getElementById("adminPassword").value = "";
  document.getElementById("loginMessage").textContent = "";
  document.getElementById("loginModal").style.display = "block";
}

function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

// ===================================
// ADMIN LOGIN
// ===================================

async function login() {
  const password =
    document.getElementById("adminPassword").value;

  const message = document.getElementById("loginMessage");
  const button = document.getElementById("loginButton");

  if (!password) {
    message.textContent = "Enter your password.";
    return;
  }

  button.disabled = true;
  message.textContent = "Checking password...";

  try {
    const response = await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + password
      },
      body: JSON.stringify({ listings: accounts })
    });

    if (response.status === 401) {
      message.textContent = "Incorrect password.";
      return;
    }

    if (!response.ok) {
      throw new Error("Server error. Try again.");
    }

    adminPassword = password;
    closeModal("loginModal");
    document.getElementById("dashboardModal").style.display = "block";
    renderAdmin();

  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
}

// ===================================
// DISPLAY CREATOR PROFILES
// ===================================

function renderAccounts() {
  const grid = document.getElementById("accountGrid");
  const search = document.getElementById("searchInput")
    .value.toLowerCase().trim();

  const filtered = accounts.filter(account =>
    String(account.tiktokId).toLowerCase().includes(search) ||
    String(account.username).toLowerCase().includes(search)
  );

  document.getElementById("accountCount").textContent =
    filtered.length + " Profiles";

  grid.innerHTML = "";

  if (!filtered.length) {
    grid.innerHTML =
      '<p class="empty">No creator profiles available yet.</p>';
    return;
  }

  filtered.forEach(account => {
    const card = document.createElement("article");
    card.className = "account-card";

    const gallery = document.createElement("div");
    gallery.className = "account-gallery";

    if (account.images?.length) {
      account.images.forEach(image => {
        const img = document.createElement("img");
        img.src = image;
        img.alt = "Creator profile image";
        img.loading = "lazy";
        gallery.appendChild(img);
      });
    } else {
      const empty = document.createElement("div");
      empty.className = "no-image";
      empty.textContent = "♪";
      gallery.appendChild(empty);
    }

    const content = document.createElement("div");
    content.className = "account-content";

    const username = document.createElement("h3");
    username.textContent = account.username;

    const id = document.createElement("p");
    id.className = "tiktok-id";
    id.textContent = "TikTok ID: " + account.tiktokId;

    const stats = document.createElement("div");
    stats.className = "account-stats";

    const followerBox = document.createElement("div");
    followerBox.className = "stat-box";
    followerBox.innerHTML = "<small>Followers</small>";

    const followerValue = document.createElement("strong");
    followerValue.textContent = formatMetric(account.followers);
    followerBox.appendChild(followerValue);

    const likesBox = document.createElement("div");
    likesBox.className = "stat-box";
    likesBox.innerHTML = "<small>Total Likes</small>";

    const likesValue = document.createElement("strong");
    likesValue.textContent = formatMetric(account.likes);
    likesBox.appendChild(likesValue);

    stats.append(followerBox, likesBox);

    const description = document.createElement("p");
    description.className = "account-description";
    description.textContent = account.description || "";

    // PROMOTION PRICE
    const price = document.createElement("div");
    price.className = "account-price";
    price.textContent =
      formatMetric(account.price) + " ETB";

    const contact = document.createElement("a");
    contact.className = "telegram-btn";
    contact.href =
      "https://t.me/" + TELEGRAM +
      "?text=" + encodeURIComponent(
        "Hello, I would like to ask about the creator promotion: " +
        account.username
      );
    contact.target = "_blank";
    contact.rel = "noopener noreferrer";
    contact.textContent = "✈ Contact on Telegram";

    content.append(
      username,
      id,
      stats,
      description,
      price,
      contact
    );

    card.append(gallery, content);
    grid.appendChild(card);
  });
}

// ===================================
// ADD PROFILE
// ===================================

function newAccount() {
  editingId = null;
  selectedImages = [];

  document.getElementById("accountForm").reset();
  document.getElementById("formHeading").textContent =
    "Add Creator Profile";
  document.getElementById("imagePreview").innerHTML = "";

  closeModal("dashboardModal");
  document.getElementById("accountModal").style.display = "block";
}

// ===================================
// IMAGE COMPRESSION
// ===================================

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = event => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement("canvas");
        const maxSize = 600;

        const ratio = Math.min(
          1,
          maxSize / Math.max(image.width, image.height)
        );

        canvas.width = Math.round(image.width * ratio);
        canvas.height = Math.round(image.height * ratio);

        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", 0.5));
      };

      image.onerror = reject;
      image.src = event.target.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ===================================
// IMAGE UPLOAD
// ===================================

async function handleImages(event) {
  const files = Array.from(event.target.files);

  if (selectedImages.length + files.length > 3) {
    alert("Maximum 3 screenshots per profile.");
    event.target.value = "";
    return;
  }

  try {
    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      const image = await compressImage(file);
      selectedImages.push(image);
    }

    showPreview();
  } catch (error) {
    alert("Could not process images.");
  }

  event.target.value = "";
}

// ===================================
// IMAGE PREVIEW
// ===================================

function showPreview() {
  const preview = document.getElementById("imagePreview");
  preview.innerHTML = "";

  selectedImages.forEach((image, index) => {
    const wrapper = document.createElement("div");
    const img = document.createElement("img");
    img.src = image;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.className = "delete-btn";

    remove.onclick = () => {
      selectedImages.splice(index, 1);
      showPreview();
    };

    wrapper.append(img, remove);
    preview.appendChild(wrapper);
  });
}

// ===================================
// SAVE PROFILE
// ===================================

async function saveAccount(event) {
  event.preventDefault();

  const tiktokId =
    document.getElementById("tiktokId").value.trim();

  const username =
    document.getElementById("tiktokUsername").value.trim();

  const followers =
    document.getElementById("followers").value.trim();

  const likes =
    document.getElementById("likes").value.trim();

  const price =
    document.getElementById("accountPrice").value.trim();

  const description =
    document.getElementById("accountDescription").value.trim();

  if (!tiktokId || !username || !followers || !likes || !price) {
    alert("Complete all required fields.");
    return;
  }

  if (parseMetric(followers) === null ||
      parseMetric(likes) === null ||
      parseMetric(price) === null) {
    alert("Use numbers such as 13000, 13k, or 13mil.");
    return;
  }

  const oldAccount = accounts.find(
    item => item.id === editingId
  );

  const images = selectedImages.length
    ? selectedImages
    : (oldAccount?.images || []);

  if (!images.length) {
    alert("Please upload at least one screenshot.");
    return;
  }

  const profile = {
    id: editingId || Date.now().toString(),
    tiktokId,
    username,
    followers,
    likes,
    price,
    description,
    images
  };

  const previous = [...accounts];

  if (editingId) {
    accounts = accounts.map(item =>
      item.id === editingId ? profile : item
    );
  } else {
    accounts.unshift(profile);
  }

  try {
    await saveToServer();

    alert("Profile saved and shared successfully!");
    closeModal("accountModal");
    document.getElementById("dashboardModal").style.display = "block";

    renderAccounts();
    renderAdmin();
  } catch (error) {
    accounts = previous;
    alert("Could not save: " + error.message);
  }
}

// ===================================
// ADMIN LIST
// ===================================

function renderAdmin() {
  const list = document.getElementById("adminAccountList");
  list.innerHTML = "";

  if (!accounts.length) {
    list.innerHTML =
      '<p class="empty">No profiles added yet.</p>';
    return;
  }

  accounts.forEach(account => {
    const item = document.createElement("div");
    item.className = "admin-item";

    const title = document.createElement("h4");
    title.textContent = account.username;

    const info = document.createElement("p");
    info.textContent =
      "ID: " + account.tiktokId +
      " | " + formatMetric(account.followers) + " followers" +
      " | " + formatMetric(account.price) + " ETB";

    const actions = document.createElement("div");
    actions.className = "admin-actions";

    const edit = document.createElement("button");
    edit.className = "edit-btn";
    edit.textContent = "Edit";
    edit.onclick = () => editAccount(account.id);

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "Delete";
    remove.onclick = () => deleteAccount(account.id);

    actions.append(edit, remove);
    item.append(title, info, actions);
    list.appendChild(item);
  });
}

// ===================================
// EDIT PROFILE
// ===================================

function editAccount(id) {
  const account = accounts.find(item => item.id === id);
  if (!account) return;

  editingId = id;
  selectedImages = [...(account.images || [])];

  document.getElementById("formHeading").textContent =
    "Edit Creator Profile";

  document.getElementById("tiktokId").value = account.tiktokId;
  document.getElementById("tiktokUsername").value = account.username;
  document.getElementById("followers").value = account.followers;
  document.getElementById("likes").value = account.likes;
  document.getElementById("accountPrice").value = account.price || "";
  document.getElementById("accountDescription").value =
    account.description || "";

  showPreview();
  closeModal("dashboardModal");
  document.getElementById("accountModal").style.display = "block";
}

// ===================================
// DELETE PROFILE
// ===================================

async function deleteAccount(id) {
  if (!confirm("Delete this creator profile?")) return;

  const previous = [...accounts];
  accounts = accounts.filter(item => item.id !== id);

  try {
    await saveToServer();
    renderAccounts();
    renderAdmin();
    alert("Profile deleted.");
  } catch (error) {
    accounts = previous;
    alert("Could not delete: " + error.message);
  }
}
.
