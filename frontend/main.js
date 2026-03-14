let data = [];
const api = '/inventory';
let drugIdInEdit = 0;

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

  const xhr = new XMLHttpRequest();
  xhr.onload = () => {
    if (xhr.status === 201) {
      const newDrug = JSON.parse(xhr.response);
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
    }
  };

  xhr.open('POST', api, true);
  xhr.setRequestHeader('Content-Type', 'application/json;charset=UTF-8');
  xhr.send(
    JSON.stringify({
      generic_name: genericNameInput.value,
      brand_name: brandNameInput.value,
      strength: strengthInput.value,
      formulation: formulationInput.value,
      ndc: ndcInput.value,
      quantity: parseInt(quantityInput.value, 10),
    })
  );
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

  const xhr = new XMLHttpRequest();
  xhr.onload = () => {
    if (xhr.status === 200) {
      const updatedDrug = JSON.parse(xhr.response);
      const drug = data.find((x) => x.id == drugIdInEdit);

      drug.generic_name = updatedDrug.generic_name;
      drug.brand_name = updatedDrug.brand_name;
      drug.strength = updatedDrug.strength;
      drug.formulation = updatedDrug.formulation;
      drug.ndc = updatedDrug.ndc;
      drug.quantity = updatedDrug.quantity;

      renderDrugs(data);

      const closeBtn = document.getElementById('close-edit-modal');
      closeBtn.click();

      msgDiv.innerHTML = '';
    }
  };

  xhr.open('PUT', api + '/' + drugIdInEdit, true);
  xhr.setRequestHeader('Content-Type', 'application/json;charset=UTF-8');
  xhr.send(
    JSON.stringify({
      generic_name: genericNameInput.value,
      brand_name: brandNameInput.value,
      strength: strengthInput.value,
      formulation: formulationInput.value,
      ndc: ndcInput.value,
      quantity: parseInt(quantityInput.value, 10),
    })
  );
});

function deleteDrug(id) {
  const xhr = new XMLHttpRequest();
  xhr.onload = () => {
    if (xhr.status == 200) {
      data = data.filter((x) => x.id != id);
      renderDrugs(data);
    }
  };

  xhr.open('DELETE', api + '/' + id, true);
  xhr.send();
}

function setDrugInEdit(id) {
  drugIdInEdit = id;

  const drug = data.find((x) => x.id == id);
  if (!drug) return;

  document.getElementById('genericNameEdit').value = drug.generic_name;
  document.getElementById('brandNameEdit').value = drug.brand_name;
  document.getElementById('strengthEdit').value = drug.strength;
  document.getElementById('formulationEdit').value = drug.formulation;
  document.getElementById('ndcEdit').value = drug.ndc;
  document.getElementById('quantityEdit').value = drug.quantity;
  document.getElementById('msgEdit').innerHTML = '';
}

function renderDrugs(data) {
  const drugDiv = document.getElementById('drugs');
  drugDiv.innerHTML = '';

  data
    .sort((a, b) => b.id - a.id)
    .forEach((x) => {
      drugDiv.innerHTML += `
        <div id="drug-${x.id}" class="todo-box">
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
              onClick="setDrugInEdit(${x.id})"
            >
              Edit
            </button>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              onClick="deleteDrug(${x.id})"
            >
              Delete
            </button>
          </div>
        </div>
      `;
    });
}

function getAllDrugs() {
  const xhr = new XMLHttpRequest();
  xhr.onload = () => {
    if (xhr.status == 200) {
      data = JSON.parse(xhr.response) || [];
      renderDrugs(data);
    }
  };

  xhr.open('GET', api, true);
  xhr.send();
}

(() => {
  getAllDrugs();
})();