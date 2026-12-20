const form = document.querySelector('#transfer-form');
const steps = [...document.querySelectorAll('[data-transfer-step]')];
const progress = [...document.querySelectorAll('.pet-process__steps span')];
let currentStep = 0;
let selectedPet = null;
let requestCode = '';

const pets = PetDemoData.all().filter((pet) => pet.status === 'active');
document.querySelector('#transfer-pets').innerHTML = pets.map((pet) => `
  <label class="pet-choice">
    <input type="radio" name="petId" value="${esc(pet.id)}">
    <span class="pet-choice__top"><span class="pet-choice__avatar" style="background:${esc(pet.backgroundColor)}">${esc(pet.name[0])}</span><span><strong>${esc(pet.name)}</strong><span>${esc(PET_SPECIES_LABELS[pet.species])} · ${esc(pet.breed)}</span></span></span>
    <code>${esc(pet.petId)}</code>
  </label>`).join('');

const initialPet = new URLSearchParams(location.search).get('pet');
const initialChoice = form.querySelector(`input[name="petId"][value="${CSS.escape(initialPet || '')}"]`) || form.querySelector('input[name="petId"]');
if (initialChoice) initialChoice.checked = true;
form.handoverDate.value = new Date().toISOString().slice(0, 10);

function showStep(index) {
  currentStep = Math.max(0, Math.min(steps.length - 1, index));
  steps.forEach((step, stepIndex) => { step.hidden = stepIndex !== currentStep; });
  progress.forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex <= currentStep));
  document.querySelector('#transfer-back').hidden = currentStep === 0;
  document.querySelector('#transfer-next').hidden = currentStep === steps.length - 1;
  document.querySelector('#transfer-submit').hidden = currentStep !== steps.length - 1;
  if (currentStep === 2) renderReview();
  window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
}

function validateStep() {
  if (currentStep === 0) {
    const petInput = form.querySelector('input[name="petId"]:checked');
    if (!petInput) {
      document.querySelector('#transfer-pet-error').textContent = 'Vui lòng chọn thú cưng cần chuyển.';
      return false;
    }
    selectedPet = PetDemoData.findById(petInput.value);
    document.querySelector('#transfer-pet-error').textContent = '';
  }
  const invalid = [...steps[currentStep].querySelectorAll('[required]')].find((field) => !field.checkValidity());
  if (invalid) { invalid.reportValidity(); return false; }
  return true;
}

function renderReview() {
  const type = form.transferType.value === 'gift' ? 'Tặng / bàn giao' : 'Chuyển nhượng';
  const items = [
    ['Thú cưng', `${selectedPet.name} · ${PET_SPECIES_LABELS[selectedPet.species]} · ${selectedPet.breed}`],
    ['PetID', selectedPet.petId],
    ['Hình thức', type],
    ['Chủ mới', form.receiverName.value.trim()],
    ['Số điện thoại', form.receiverPhone.value.trim()],
    ['Email', form.receiverEmail.value.trim() || 'Không cung cấp'],
    ['Ngày bàn giao', formatDate(form.handoverDate.value)],
    ['Ghi chú', form.note.value.trim() || 'Không có']
  ];
  document.querySelector('#transfer-review').innerHTML = `<dl>${items.map(([label, value]) =>
    `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
}

function formatDate(value) {
  return value ? new Intl.DateTimeFormat('vi-VN').format(new Date(`${value}T00:00:00`)) : 'Chưa chọn';
}

document.querySelector('#transfer-back').addEventListener('click', () => showStep(currentStep - 1));
document.querySelector('#transfer-next').addEventListener('click', () => {
  if (validateStep()) showStep(currentStep + 1);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!validateStep()) return;
  requestCode = `TR-${Date.now().toString(16).slice(-8).toUpperCase()}`;
  document.querySelector('#transfer-success-text').textContent =
    `${selectedPet.name} sẽ chuyển cho ${form.receiverName.value.trim()} sau khi họ xác nhận yêu cầu ${requestCode}.`;
  form.closest('.pet-transfer-layout').hidden = true;
  const success = document.querySelector('#transfer-success');
  success.hidden = false;
  success.querySelector('h2').focus();
  window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
});

document.querySelector('#transfer-copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(requestCode);
    showToast('Đã sao chép mã yêu cầu.');
  } catch (error) {
    showToast(`Mã yêu cầu: ${requestCode}`);
  }
});

showStep(0);
