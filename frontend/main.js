let data = [];
const API_BASE = 'http://localhost:8000';
const api = `${API_BASE}/inventory`;
let drugIdInEdit = null;
let token = localStorage.getItem('token');
let adminUsers = [];
let currentUserRole = '';
let currentUserId = '';

function normalizeIdValue(value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (typeof value !== 'object') return '';

  if (value.$oid) return String(value.$oid);
  if (value.oid) return String(value.oid);
  if (value.id) return String(value.id);
  if (value._id) return normalizeIdValue(value._id);

  if (typeof value.toString === 'function') {
    const parsed = value.toString();
    if (parsed && parsed !== '[object Object]') return parsed;
  }

  return '';
}

function getDrugId(drug) {
  if (!drug) return '';
  const directId = normalizeIdValue(drug.id);
  if (directId) return directId;
  return normalizeIdValue(drug._id);
}

function normalizeDrug(drug) {
  if (!drug) return drug;
  const id = getDrugId(drug);
  if (id) {
    drug.id = id;
  }
  return drug;
}

function apiRequest({
  method,
  url,
  body = null,
  auth = false,
  contentType = 'application/json;charset=UTF-8',
}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.onload = () => {
      const responseText = xhr.responseText || '';
      let parsed = null;
      if (responseText) {
        try {
          parsed = JSON.parse(responseText);
        } catch (_) {
          parsed = responseText;
        }
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({ status: xhr.status, data: parsed });
      } else {
        reject({ status: xhr.status, data: parsed });
      }
    };

    xhr.onerror = () => reject({ status: 0, data: null });

    xhr.open(method, url, true);

    if (auth && token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    if (body !== null && contentType) {
      xhr.setRequestHeader('Content-Type', contentType);
    }

    if (body === null) {
      xhr.send();
      return;
    }

    if (typeof body === 'string') {
      xhr.send(body);
      return;
    }

    xhr.send(JSON.stringify(body));
  });
}

// View management
function hideAllSections() {
  document.getElementById('login-section').style.display = 'none';
  document.getElementById('register-section').style.display = 'none';
  document.getElementById('inventory-section').style.display = 'none';
  document.getElementById('account-section').style.display = 'none';
  document.getElementById('admin-section').style.display = 'none';
}

function showLogin() {
  hideAllSections();
  document.getElementById('login-section').style.display = 'block';
}

function showRegister() {
  hideAllSections();
  document.getElementById('register-section').style.display = 'block';
}

function showInventory() {
  hideAllSections();
  document.getElementById('inventory-section').style.display = 'block';
  document.getElementById('user-info').style.display = 'flex';
}

function showAccount() {
  hideAllSections();
  document.getElementById('account-section').style.display = 'block';
  document.getElementById('user-info').style.display = 'flex';
  fetchAccountInfo();
}

function clearAddForm() {
  document.getElementById('genericName').value = '';
  document.getElementById('brandName').value = '';
  document.getElementById('strength').value = '';
  document.getElementById('formulation').value = '';
  document.getElementById('ndc').value = '';
  document.getElementById('quantity').value = '';
  document.getElementById('msg').innerHTML = '';
}

function clearEditForm() {
  document.getElementById('genericNameEdit').value = '';
  document.getElementById('brandNameEdit').value = '';
  document.getElementById('strengthEdit').value = '';
  document.getElementById('formulationEdit').value = '';
  document.getElementById('ndcEdit').value = '';
  document.getElementById('quantityEdit').value = '';
  document.getElementById('msgEdit').innerHTML = '';
  drugIdInEdit = null;
}

function clearAccountForm() {
  document.getElementById('account-first-name-input').value = '';
  document.getElementById('account-last-name-input').value = '';
  document.getElementById('account-info-msg').innerHTML = '';
}

function clearLoginForm() {
  document.getElementById('login-username').value = '';
  document.getElementById('login-password').value = '';
  document.getElementById('login-msg').innerHTML = '';
}

function clearAdminForm() {
  const select = document.getElementById('admin-user-select');
  if (select) {
    select.innerHTML = '<option value="">Select a user</option>';
  }
  document.getElementById('admin-username').value = '';
  document.getElementById('admin-email').value = '';
  document.getElementById('admin-first-name').value = '';
  document.getElementById('admin-last-name').value = '';
  document.getElementById('admin-role-select').value = 'basic';
  document.getElementById('admin-info-msg').innerHTML = '';
}

// Auth functions
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  token = null;
  currentUserRole = '';
  currentUserId = '';
  document.getElementById('show-admin-btn').style.display = 'none';
  document.getElementById('user-info').style.display = 'none';
  clearLoginForm();
  showLogin();
}

// Navigation
document.getElementById('show-register').addEventListener('click', (e) => {
  e.preventDefault();
  showRegister();
});

document.getElementById('show-login').addEventListener('click', (e) => {
  e.preventDefault();
  showLogin();
});

document.getElementById('logout-btn').addEventListener('click', logout);

document.getElementById('show-account-btn').addEventListener('click', (e) => {
  e.preventDefault();
  showAccount();
});

document.getElementById('show-admin-btn').addEventListener('click', (e) => {
  e.preventDefault();
  showAdminSection();
});

document.getElementById('account-back-btn').addEventListener('click', (e) => {
  e.preventDefault();
  showInventory();
});

document.getElementById('admin-back-btn').addEventListener('click', (e) => {
  e.preventDefault();
  showInventory();
});

document.getElementById('save-account-btn').addEventListener('click', (e) => {
  e.preventDefault();
  saveAccount();
});

document.getElementById('delete-account-btn').addEventListener('click', (e) => {
  e.preventDefault();
  deleteAccount();
});

document.getElementById('admin-user-select').addEventListener('change', (e) => {
  e.preventDefault();
  setAdminUserFromSelection();
});

document.getElementById('admin-save-btn').addEventListener('click', (e) => {
  e.preventDefault();
  saveAdminUser();
});

document.getElementById('close-add-modal').addEventListener('click', clearAddForm);
document.getElementById('close-edit-modal').addEventListener('click', clearEditForm);

const addModal = document.getElementById('modal-add');
if (addModal) {
  addModal.addEventListener('hidden.bs.modal', clearAddForm);
}
const editModal = document.getElementById('modal-edit');
if (editModal) {
  editModal.addEventListener('hidden.bs.modal', clearEditForm);
}

// Login
document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;
  const msgDiv = document.getElementById('login-msg');

  if (!username || !password) {
    msgDiv.innerHTML = 'Please fill in all fields.';
    return;
  }

  apiRequest({
    method: 'POST',
    url: `${API_BASE}/auth/login`,
    body: `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
    contentType: 'application/x-www-form-urlencoded',
  })
    .then(({ data: response }) => {
      token = response.access_token;
      localStorage.setItem('token', token);
      localStorage.setItem('username', username);
      document.getElementById('username-display').innerHTML = `Logged in as: ${username}`;
      validateTokenAndStart();
    })
    .catch(() => {
      msgDiv.innerHTML = 'Invalid credentials.';
    });
});

// Register
document.getElementById('register-form').addEventListener('submit', (e) => {
  e.preventDefault();

  const username = document.getElementById('register-username').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;
  const firstName = document.getElementById('register-first-name').value;
  const lastName = document.getElementById('register-last-name').value;
  const msgDiv = document.getElementById('register-msg');

  if (!username || !email || !password || !firstName || !lastName) {
    msgDiv.innerHTML = 'Please fill in all fields.';
    return;
  }

  apiRequest({
    method: 'POST',
    url: `${API_BASE}/auth/register`,
    body: {
      username,
      email,
      password,
      first_name: firstName,
      last_name: lastName,
    },
  })
    .then(() => {
      msgDiv.innerHTML = 'Registration successful. Please log in.';
      setTimeout(() => showLogin(), 2000);
    })
    .catch(({ data: response }) => {
      msgDiv.innerHTML = response?.detail || 'Registration failed.';
    });
});

// Modify add-btn event
document.getElementById('add-btn').addEventListener('click', (e) => {
  e.preventDefault();

  const msgDiv = document.getElementById('msg');

  const genericNameInput = document.getElementById('genericName');
  const brandNameInput = document.getElementById('brandName');
  const strengthInput = document.getElementById('strength');
  const formulationInput = document.getElementById('formulation');
  const ndcInput = document.getElementById('ndc');
  const quantityInput = document.getElementById('quantity');

  if (
    !genericNameInput.value ||
    !brandNameInput.value ||
    !strengthInput.value ||
    !formulationInput.value ||
    !ndcInput.value ||
    quantityInput.value === ''
  ) {
    msgDiv.innerHTML = 'Please complete all fields before adding a new drug.';
    return;
  }

  apiRequest({
    method: 'POST',
    url: api,
    auth: true,
    body: {
      generic_name: genericNameInput.value,
      brand_name: brandNameInput.value,
      strength: strengthInput.value,
      formulation: formulationInput.value,
      ndc: ndcInput.value,
      quantity: parseInt(quantityInput.value, 10),
    },
  }).then(({ data: createdDrug }) => {
    const newDrug = normalizeDrug(createdDrug);
    data.push(newDrug);
    renderDrugs(data);

    const closeBtn = document.getElementById('close-add-modal');
    closeBtn.click();

    msgDiv.innerHTML = '';
    genericNameInput.value = '';
    brandNameInput.value = '';
    strengthInput.value = '';
    formulationInput.value = '';
    ndcInput.value = '';
    quantityInput.value = '';
  }).catch(() => {
    msgDiv.innerHTML = 'Failed to add drug.';
  });
});

document.getElementById('edit-btn').addEventListener('click', (e) => {
  e.preventDefault();

  const msgDiv = document.getElementById('msgEdit');

  const genericNameInput = document.getElementById('genericNameEdit');
  const brandNameInput = document.getElementById('brandNameEdit');
  const strengthInput = document.getElementById('strengthEdit');
  const formulationInput = document.getElementById('formulationEdit');
  const ndcInput = document.getElementById('ndcEdit');
  const quantityInput = document.getElementById('quantityEdit');

  if (
    !genericNameInput.value ||
    !brandNameInput.value ||
    !strengthInput.value ||
    !formulationInput.value ||
    !ndcInput.value ||
    quantityInput.value === ''
  ) {
    msgDiv.innerHTML = 'Please complete all fields before saving changes.';
    return;
  }

  apiRequest({
    method: 'PUT',
    url: `${api}/${encodeURIComponent(drugIdInEdit)}`,
    auth: true,
    body: {
      generic_name: genericNameInput.value,
      brand_name: brandNameInput.value,
      strength: strengthInput.value,
      formulation: formulationInput.value,
      ndc: ndcInput.value,
      quantity: parseInt(quantityInput.value, 10),
    },
  }).then(({ data: updatedResponse }) => {
    const updatedDrug = normalizeDrug(updatedResponse);
    const drug = data.find((x) => getDrugId(x) === String(drugIdInEdit));
    if (drug) {
      drug.generic_name = updatedDrug.generic_name;
      drug.brand_name = updatedDrug.brand_name;
      drug.strength = updatedDrug.strength;
      drug.formulation = updatedDrug.formulation;
      drug.ndc = updatedDrug.ndc;
      drug.quantity = updatedDrug.quantity;
    }

    renderDrugs(data);

    const closeBtn = document.getElementById('close-edit-modal');
    closeBtn.click();
    msgDiv.innerHTML = '';
  }).catch(() => {
    msgDiv.innerHTML = 'Failed to update drug.';
  });
});

function deleteDrug(button) {
  const id = button.dataset.id;

  if (!confirm('Are you sure you want to delete this entry?')) {
    return;
  }

  apiRequest({
    method: 'DELETE',
    url: `${api}/${encodeURIComponent(id)}`,
    auth: true,
  }).then(() => {
      data = data.filter((x) => getDrugId(x) !== String(id));
      renderDrugs(data);
  }).catch(() => {
    document.getElementById('msg').innerHTML = 'Failed to delete drug.';
  });
}

function setDrugInEdit(button) {
  const id = button.dataset.id;
  drugIdInEdit = id;
  const msgDiv = document.getElementById('msgEdit');
  msgDiv.innerHTML = '';

  if (!id) {
    msgDiv.innerHTML = 'Unable to load selected drug.';
    return;
  }

  apiRequest({
    method: 'GET',
    url: `${api}/${encodeURIComponent(id)}`,
    auth: true,
  })
    .then(({ data: responseDrug }) => {
      const drug = normalizeDrug(responseDrug);
      const normalizedId = getDrugId(drug);

      if (!normalizedId) {
        msgDiv.innerHTML = 'Unable to load selected drug.';
        return;
      }

      drugIdInEdit = normalizedId;
      document.getElementById('genericNameEdit').value = drug.generic_name || '';
      document.getElementById('brandNameEdit').value = drug.brand_name || '';
      document.getElementById('strengthEdit').value = drug.strength || '';
      document.getElementById('formulationEdit').value = drug.formulation || '';
      document.getElementById('ndcEdit').value = drug.ndc || '';
      document.getElementById('quantityEdit').value = drug.quantity ?? '';
      msgDiv.innerHTML = '';

      const existingIndex = data.findIndex((x) => getDrugId(x) === normalizedId);
      if (existingIndex !== -1) {
        data[existingIndex] = drug;
      }
    })
    .catch(() => {
      msgDiv.innerHTML = 'Unable to load selected drug.';
    });
}

function renderDrugs(data) {
  const drugDiv = document.getElementById('drugs');
  drugDiv.innerHTML = '';

  data
    .sort((a, b) => getDrugId(b).localeCompare(getDrugId(a)))
    .forEach((x) => {
      const recordId = getDrugId(x);
      drugDiv.innerHTML += `
        <div id="drug-${recordId}" class="todo-box">
          <div class="fw-bold fs-4">${x.generic_name}</div>
          <div class="drug-detail"><span class="fw-semibold">Brand Name:</span> ${x.brand_name}</div>
          <div class="drug-detail"><span class="fw-semibold">Strength:</span> ${x.strength}</div>
          <div class="drug-detail"><span class="fw-semibold">Formulation:</span> ${x.formulation}</div>
          <div class="drug-detail"><span class="fw-semibold">NDC:</span> ${x.ndc}</div>
          <div class="drug-detail"><span class="fw-semibold">Quantity:</span> ${x.quantity}</div>
          <div class="mt-3">
            <button
              type="button"
              class="btn btn-success btn-sm"
              data-bs-toggle="modal"
              data-bs-target="#modal-edit"
              data-id="${recordId}"
              onClick="setDrugInEdit(this)"
            >
              Edit
            </button>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              data-id="${recordId}"
              onClick="deleteDrug(this)"
            >
              Delete
            </button>
          </div>
        </div>
      `;
    });
}

function getAllDrugs() {
  apiRequest({
    method: 'GET',
    url: api,
    auth: true,
  })
    .then(({ data: responseDrugs }) => {
      data = (responseDrugs || []).map(normalizeDrug);
      renderDrugs(data);
    })
    .catch(() => {
      data = [];
      renderDrugs(data);
    });
}

function fetchAccountInfo() {
  apiRequest({
    method: 'GET',
    url: `${API_BASE}/users/me`,
    auth: true,
  })
    .then(({ data: response }) => {
      currentUserRole = response.role || response.access_type || '';
      currentUserId = response.id || '';
      document.getElementById('account-username-input').value = response.username;
      document.getElementById('account-first-name-input').value = response.first_name;
      document.getElementById('account-last-name-input').value = response.last_name;
      document.getElementById('account-access-type-input').value = response.role || response.access_type || '';
      document.getElementById('account-info-msg').innerHTML = '';
      document.getElementById('show-admin-btn').style.display = currentUserRole === 'admin' ? 'inline-block' : 'none';
    })
    .catch(() => {
      document.getElementById('account-info-msg').innerHTML = 'Unable to load account details.';
    });
}

function saveAccount() {
  const firstName = document.getElementById('account-first-name-input').value;
  const lastName = document.getElementById('account-last-name-input').value;
  const msgDiv = document.getElementById('account-info-msg');

  apiRequest({
    method: 'PUT',
    url: `${API_BASE}/users/me`,
    auth: true,
    body: { first_name: firstName, last_name: lastName },
  })
    .then(({ data: response }) => {
      document.getElementById('account-username-input').value = response.username;
      document.getElementById('account-access-type-input').value = response.role || response.access_type || '';
      msgDiv.innerHTML = 'Account updated successfully.';
    })
    .catch(() => {
      msgDiv.innerHTML = 'Failed to update account.';
    });
}

function deleteAccount() {
  if (!confirm('Are you sure you want to delete this account?')) {
    return;
  }

  apiRequest({
    method: 'DELETE',
    url: `${API_BASE}/users/me`,
    auth: true,
  })
    .then(() => {
      logout();
    })
    .catch(() => {
      document.getElementById('account-info-msg').innerHTML = 'Failed to delete account.';
    });
}

function showAdminSection() {
  hideAllSections();
  document.getElementById('admin-section').style.display = 'block';
  document.getElementById('user-info').style.display = 'flex';
  clearAdminForm();
  fetchAdminUsers();
}

function fetchAdminUsers() {
  const msgDiv = document.getElementById('admin-info-msg');
  msgDiv.innerHTML = '';

  apiRequest({
    method: 'GET',
    url: `${API_BASE}/users`,
    auth: true,
  })
    .then(({ data: responseUsers }) => {
      adminUsers = responseUsers || [];
      const select = document.getElementById('admin-user-select');
      select.innerHTML = '<option value="">Select a user</option>' + adminUsers
        .map((user) => `<option value="${user.id}">${user.username} (${user.email})</option>`)
        .join('');
    })
    .catch(() => {
      msgDiv.innerHTML = 'Failed to load users.';
    });
}

function setAdminUserFromSelection() {
  const userId = document.getElementById('admin-user-select').value;
  const msgDiv = document.getElementById('admin-info-msg');
  if (!userId) {
    clearAdminForm();
    return;
  }

  apiRequest({
    method: 'GET',
    url: `${API_BASE}/users/${encodeURIComponent(userId)}`,
    auth: true,
  })
    .then(({ data: user }) => {
      document.getElementById('admin-username').value = user.username || '';
      document.getElementById('admin-email').value = user.email || '';
      document.getElementById('admin-first-name').value = user.first_name || '';
      document.getElementById('admin-last-name').value = user.last_name || '';
      document.getElementById('admin-role-select').value = user.role || 'basic';
      msgDiv.innerHTML = '';

      const selectedIndex = adminUsers.findIndex((u) => u.id === userId);
      if (selectedIndex !== -1) {
        adminUsers[selectedIndex] = user;
      }
    })
    .catch(({ status }) => {
      if (status === 404) {
        msgDiv.innerHTML = 'Selected user was not found.';
      } else {
        msgDiv.innerHTML = 'Failed to load selected user.';
      }
    });
}

function saveAdminUser() {
  const userId = document.getElementById('admin-user-select').value;
  const firstName = document.getElementById('admin-first-name').value;
  const lastName = document.getElementById('admin-last-name').value;
  const role = document.getElementById('admin-role-select').value;
  const msgDiv = document.getElementById('admin-info-msg');

  if (!userId) {
    msgDiv.innerHTML = 'Please select a user first.';
    return;
  }

  apiRequest({
    method: 'PUT',
    url: `${API_BASE}/users/${encodeURIComponent(userId)}`,
    auth: true,
    body: { first_name: firstName, last_name: lastName, role },
  })
    .then(({ data: updatedUser }) => {
      const selectedIndex = adminUsers.findIndex((u) => u.id === userId);
      if (selectedIndex !== -1) {
        adminUsers[selectedIndex] = updatedUser;
      }

      if (updatedUser.id === currentUserId) {
        currentUserRole = updatedUser.role || '';
        const isAdmin = currentUserRole === 'admin';
        document.getElementById('show-admin-btn').style.display = isAdmin ? 'inline-block' : 'none';

        if (!isAdmin) {
          msgDiv.innerHTML = 'Your role was updated. Admin access has been removed.';
          showInventory();
          return;
        }
      }

      msgDiv.innerHTML = 'User updated successfully.';
    })
    .catch(() => {
      msgDiv.innerHTML = 'Failed to update user.';
    });
}

// On load, check token
(() => {
  validateTokenAndStart();
})();

function validateTokenAndStart() {
  if (!token) {
    showLogin();
    return;
  }

  apiRequest({
    method: 'GET',
    url: `${API_BASE}/users/me`,
    auth: true,
  })
    .then(({ data: response }) => {
      currentUserRole = response.role || response.access_type || '';
      currentUserId = response.id || '';
      document.getElementById('username-display').innerHTML = `Logged in as: ${localStorage.getItem('username')}`;
      document.getElementById('show-admin-btn').style.display = currentUserRole === 'admin' ? 'inline-block' : 'none';
      showInventory();
      getAllDrugs();
    })
    .catch(() => {
      logout();
    });
}
