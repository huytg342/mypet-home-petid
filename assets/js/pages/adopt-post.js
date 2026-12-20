const form = document.querySelector('#adopt-post-form');
const select = document.querySelector('#adopt-post-pet');
const pets = PetDemoData.all().filter((pet) => pet.status === 'active');
const initialPet = new URLSearchParams(location.search).get('pet');

select.innerHTML = pets.map((pet) =>
  `<option value="${esc(pet.id)}">${esc(pet.name)} · ${esc(PET_SPECIES_LABELS[pet.species])} · ${esc(pet.breed)}</option>`).join('');
if (pets.some((pet) => pet.id === initialPet)) select.value = initialPet;

function paintPet() {
  const pet = PetDemoData.findById(select.value);
  if (!pet) return;
  document.querySelector('#adopt-post-summary').innerHTML = `
    <span class="pet-choice__avatar" style="background:${esc(pet.backgroundColor)}">${esc(pet.name[0])}</span>
    <div><strong>${esc(pet.name)} · ${esc(PET_SPECIES_LABELS[pet.species])}</strong>
    <span>${esc(pet.breed)} · ${petAgeAt(pet.birthDate)} · ${formatWeight(pet.weightKg)}</span>
    <code>${esc(pet.petId)}</code></div>
    <dl><div><dt>Sức khỏe</dt><dd>${esc(pet.health.condition)}</dd></div><div><dt>Tiêm phòng</dt><dd>${pet.vaccinations.length} mục đã ghi nhận</dd></div></dl>`;
}

function formatWeight(value) {
  return value === null ? 'Chưa cập nhật' : `${String(value).replace('.', ',')} kg`;
}

select.addEventListener('change', paintPet);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const invalid = [...form.querySelectorAll('[required]')].find((field) => !field.checkValidity());
  if (invalid) { invalid.reportValidity(); return; }
  const pet = PetDemoData.findById(select.value);
  const post = {
    id: `adopt-${Date.now().toString(16)}`,
    petId: pet.id,
    createdAt: new Date().toISOString(),
    status: 'active',
    province: form.province.value,
    ward: form.ward.value.trim(),
    fee: Number(form.fee.value || 0),
    story: form.story.value.trim(),
    requirements: form.requirements.value.trim()
  };
  let posts = [];
  try {
    posts = JSON.parse(localStorage.getItem('mypet_adopt_posts') || '[]');
    if (!Array.isArray(posts)) throw new TypeError('Dữ liệu tin nhận nuôi không hợp lệ.');
    localStorage.setItem('mypet_adopt_posts', JSON.stringify([post, ...posts]));
  } catch (error) {
    showToast('Trình duyệt không thể lưu tin mẫu. Hãy bật lưu trữ trang web rồi thử lại.');
    return;
  }
  form.closest('.pet-transfer-layout').hidden = true;
  const success = document.querySelector('#adopt-post-success');
  document.querySelector('#adopt-post-success-text').textContent =
    `${pet.name} đã được thêm vào lịch sử nhận nuôi và lưu thành tin demo tại ${post.ward}, ${post.province}.`;
  success.hidden = false;
  window.scrollTo({ top: 0, behavior: UIPrefs.scroll() });
  success.querySelector('h2').focus();
});

paintPet();
