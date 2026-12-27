
// ===================================
// JANO MARKET
// ===================================

// Telegram contact
const TELEGRAM = "jano_market_Manager";

// DEMO ADMIN PASSWORD
// Change this before testing.
const ADMIN_PASSWORD = "1234";

// Account storage
let accounts = [];
let editingId = null;
let selectedImages = [];

// Load saved accounts
try {
  accounts = JSON.parse(
    localStorage.getItem("jano_accounts") || "[]"
  );
} catch (error) {
  accounts = [];
}

// Save accounts
function saveData() {
  try {
    localStorage.setItem(
      "jano_accounts",
      JSON.stringify(accounts)
    );
    return true;
  } catch (error) {
    alert("Storage full! Use fewer or smaller screenshots.");
    return false;
  }
}

// ===================================
// INITIALIZATION
// ===================================

document.addEventListener("DOMContentLoaded", function() {

  renderAccounts();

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

  document.querySelectorAll("[data-close]")
    .forEach(button => {
      button.addEventListener("click", function() {
        closeModal(this.dataset.close);
      });
    });

  document.getElementById("accountImages")
    .addEventListener("change", handleImages);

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

function login() {

  const password =
    document.getElementById("adminPassword").value;

  if (password === ADMIN_PASSWORD) {

    closeModal("loginModal");

    document.getElementById("dashboardModal")
      .style.display = "block";

    renderAdmin();

  } else {

    document.getElementById("loginMessage")
      .textContent = "Incorrect password. Try again.";

  }
}

// ===================================
// NUMBER FORMATTING
// ===================================

function formatNumber(number) {
  return Number(number || 0).toLocaleString("en-US");
}

// ===================================
// DISPLAY ACCOUNTS
// ===================================

function renderAccounts() {

  const grid = document.getElementById("accountGrid");

  const search = document.getElementById("searchInput")
    .value.toLowerCase().trim();

  const filtered = accounts.filter(account => {

    return (
      String(account.tiktokId).toLowerCase().includes(search) ||
      String(account.username).toLowerCase().includes(search)
    );

  });

  document.getElementById("accountCount").textContent =
    filtered.length + " Accounts";

  grid.innerHTML = "";

  if (filtered.length === 0) {

    grid.innerHTML =
      '<p class="empty">No accounts available yet.</p>';

    return;
  }

  filtered.forEach(account => {

    const card = document.createElement("article");
    card.className = "account-card";

    // Screenshot gallery
    const gallery = document.createElement("div");
    gallery.className = "account-gallery";

    if (account.images && account.images.length > 0) {

      account.images.forEach(image => {

        const img = document.createElement("img");

        img.src = image;
        img.alt = "TikTok account screenshot";
        img.loading = "lazy";

        gallery.appendChild(img);

      });

    } else {

      const emptyImage = document.createElement("div");

      emptyImage.className = "no-image";
      emptyImage.textContent = "♪";

      gallery.appendChild(emptyImage);

    }

    // Card content
    const content = document.createElement("div");
    content.className = "account-content";

    const username = document.createElement("h3");
    username.textContent = account.username;

    const id = document.createElement("p");
    id.className = "tiktok-id";
    id.textContent = "TikTok ID: " + account.tiktokId;

    const stats = document.createElement("div");
    stats.className = "account-stats";

    stats.innerHTML = `
      <div class="stat-box">
        <small>Followers</small>
        <strong>${formatNumber(account.followers)}</strong>
      </div>

      <div class="stat-box">
        <small>Total Likes</small>
        <strong>${formatNumber(account.likes)}</strong>
      </div>
    `;

    const description = document.createElement("p");
    description.className = "account-description";
    description.textContent = account.description || "";

    const price = document.createElement("div");
    price.className = "account-price";
    price.textContent = formatNumber(account.price) + " ETB";

    // Telegram contact
    const contact = document.createElement("a");

    contact.className = "telegram-btn";

    contact.href =
      "https://t.me/" + TELEGRAM +
      "?text=" +
      encodeURIComponent(
        "Hello, I am interested in the TikTok account with ID: " +
        account.tiktokId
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
// ADD NEW ACCOUNT
// ===================================

function newAccount() {

  editingId = null;
  selectedImages = [];

  document.getElementById("accountForm").reset();

  document.getElementById("formHeading").textContent =
    "Add New Account";

  document.getElementById("imagePreview").innerHTML = "";

  document.getElementById("accountModal")
    .style.display = "block";

}

// ===================================
// IMAGE COMPRESSION
// ===================================

function compressImage(file) {

  return new Promise((resolve, reject) => {

    const reader = new FileReader();

    reader.onload = function(event) {

      const image = new Image();

      image.onload = function() {

        const canvas = document.createElement("canvas");

        const maxSize = 900;

        let width = image.width;
        let height = image.height;

        const ratio = Math.min(
          1,
          maxSize / Math.max(width, height)
        );

        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        context.drawImage(
          image,
          0,
          0,
          width,
          height
        );

        resolve(
          canvas.toDataURL("image/jpeg", 0.65)
        );

      };

      image.onerror = reject;
      image.src = event.target.result;

    };

    reader.onerror = reject;

    reader.readAsDataURL(file);

  });

}

// ===================================
// UPLOAD SCREENSHOTS
// ===================================

async function handleImages(event) {

  const files = Array.from(event.target.files);

  if (files.length > 6) {

    alert("Maximum 6 screenshots per account.");

    event.target.value = "";
    return;

  }

  const newImages = [];

  try {

    for (const file of files) {

      if (!file.type.startsWith("image/")) continue;

      const image = await compressImage(file);

      newImages.push(image);

    }

    selectedImages = [
      ...selectedImages,
      ...newImages
    ];

    if (selectedImages.length > 6) {

      selectedImages = selectedImages.slice(0, 6);

      alert("Maximum 6 screenshots allowed.");

    }

    showPreview();

  } catch (error) {

    alert("Could not upload images.");

  }

}

// ===================================
// IMAGE PREVIEW
// ===================================

function showPreview() {

  const preview =
    document.getElementById("imagePreview");

  preview.innerHTML = "";

  selectedImages.forEach((image, index) => {

    const wrapper = document.createElement("div");

    const img = document.createElement("img");

    img.src = image;

    const remove = document.createElement("button");

    remove.type = "button";
    remove.textContent = "Remove";
    remove.className = "delete-btn";

    remove.onclick = function() {

      selectedImages.splice(index, 1);

      showPreview();

    };

    wrapper.append(img, remove);

    preview.appendChild(wrapper);

  });

}

// ===================================
// SAVE ACCOUNT
// ===================================

async function saveAccount(event) {

  event.preventDefault();

  const tiktokId =
    document.getElementById("tiktokId").value.trim();

  const username =
    document.getElementById("tiktokUsername").value.trim();

  const followers =
    document.getElementById("followers").value;

  const likes =
    document.getElementById("likes").value;

  const price =
    document.getElementById("accountPrice").value;

  const description =
    document.getElementById("accountDescription").value.trim();

  if (!tiktokId || !username || !followers || !likes || !price) {

    alert("Please complete all required fields.");

    return;

  }

  const oldAccount = accounts.find(
    account => account.id === editingId
  );

  const images = selectedImages.length > 0
    ? selectedImages
    : (oldAccount ? oldAccount.images : []);

  if (images.length === 0) {

    alert("Please upload at least one screenshot.");

    return;

  }

  const account = {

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
      item.id === editingId ? account : item
    );

  } else {

    accounts.unshift(account);

  }

  if (!saveData()) {

    accounts = previous;

    return;

  }

  alert("Account saved successfully!");

  closeModal("accountModal");

  renderAccounts();
  renderAdmin();

}

// ===================================
// ADMIN LIST
// ===================================

function renderAdmin() {

  const list =
    document.getElementById("adminAccountList");

  list.innerHTML = "";

  if (accounts.length === 0) {

    list.innerHTML =
      '<p class="empty">No accounts added yet.</p>';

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
      " | " + formatNumber(account.followers) +
      " followers | " + formatNumber(account.price) + " ETB";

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
// EDIT ACCOUNT
// ===================================

function editAccount(id) {

  const account = accounts.find(
    item => item.id === id
  );

  if (!account) return;

  editingId = id;

  selectedImages = [...(account.images || [])];

  document.getElementById("formHeading").textContent =
    "Edit Account";

  document.getElementById("tiktokId").value =
    account.tiktokId;

  document.getElementById("tiktokUsername").value =
    account.username;

  document.getElementById("followers").value =
    account.followers;

  document.getElementById("likes").value =
    account.likes;

  document.getElementById("accountPrice").value =
    account.price;

  document.getElementById("accountDescription").value =
    account.description || "";

  showPreview();

  closeModal("dashboardModal");

  document.getElementById("accountModal")
    .style.display = "block";

}

// ===================================
// DELETE ACCOUNT
// ===================================

function deleteAccount(id) {

  if (!confirm("Are you sure you want to delete this account?")) {
    return;
  }

  const previous = [...accounts];

  accounts = accounts.filter(
    account => account.id !== id
  );

  if (!saveData()) {

    accounts = previous;

    return;

  }

  renderAccounts();
  renderAdmin();

  alert("Account deleted.");

}
