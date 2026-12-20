class PetEditDialog {
  constructor(onSave) {
    this.onSave = onSave;
    this.element = document.createElement('dialog');
    this.element.className = 'exp-dialog';
    this.element.innerHTML = `
      <div class="exp-dialog__head"><h2>Chỉnh sửa nhanh</h2><button type="button" class="exp-dialog__close" aria-label="Đóng">×</button></div>
      <form method="dialog">
        <div class="exp-dialog__grid">
          <label class="field">Tên thú cưng<input name="name" required maxlength="80"></label>
          <label class="field">Giống<input name="breed" required maxlength="120"></label>
          <label class="field">Cân nặng (kg)<input name="weightKg" type="number" min="0.01" max="2000" step="0.001" required></label>
          <label class="field">Số microchip<input name="microchipNumber" inputmode="numeric" pattern="[0-9]{15}" placeholder="Để trống nếu chưa có"></label>
          <label class="field">Ngày sinh<input name="birthDate" type="date"></label>
          <label class="field">Ngày nhận nuôi<input name="adoptionDate" type="date"></label>
          <label class="field">Màu lông<input name="coatColor" maxlength="120"></label>
          <label class="field">Giới tính<select name="sex"><option value="male">Đực</option><option value="female">Cái</option><option value="unknown">Chưa rõ</option></select></label>
        </div>
        <label class="field">Đặc điểm nhận dạng<textarea name="marks" rows="2" maxlength="320" placeholder="Ngăn cách bằng dấu phẩy"></textarea></label>
        <label class="field">Tình trạng sức khỏe<input name="condition" maxlength="160"></label>
        <label class="field">Dị ứng<input name="allergies" maxlength="160"></label>
        <label class="field">Thuốc / chăm sóc<textarea name="medication" rows="2" maxlength="320"></textarea></label>
        <div class="exp-dialog__actions">
          <button type="button" class="exp-button" data-close>Hủy</button>
          <button type="submit" class="exp-button exp-button--primary">Lưu thay đổi</button>
        </div>
      </form>`;
    document.body.appendChild(this.element);
    this.element.querySelector('.exp-dialog__close').addEventListener('click', () => this.close());
    this.element.querySelector('[data-close]').addEventListener('click', () => this.close());
    this.element.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      if (!event.currentTarget.reportValidity()) return;
      const data = new FormData(event.currentTarget);
      const saved = this.onSave({
        name: String(data.get('name')).trim(),
        breed: String(data.get('breed')).trim(),
        weightKg: Number(data.get('weightKg')),
        microchipNumber: String(data.get('microchipNumber')).trim() || null,
        birthDate: String(data.get('birthDate')) || this.pet.birthDate,
        adoptionDate: String(data.get('adoptionDate')) || this.pet.adoptionDate,
        coatColor: String(data.get('coatColor')).trim(),
        sex: String(data.get('sex')),
        distinguishingMarks: String(data.get('marks')).split(',').map((item) => item.trim()).filter(Boolean),
        health: {
          ...this.pet.health,
          condition: String(data.get('condition')).trim() || 'Chưa cập nhật',
          allergies: String(data.get('allergies')).trim() || 'Không ghi nhận',
          medication: String(data.get('medication')).trim() || 'Chưa có',
          updatedAt: new Date().toISOString().slice(0, 10)
        }
      });
      if (saved !== false) this.close();
    });
    this.element.addEventListener('click', (event) => {
      if (event.target === this.element) this.close();
    });
  }

  open(pet) {
    this.pet = pet;
    const form = this.element.querySelector('form');
    form.elements.name.value = pet.name;
    form.elements.breed.value = pet.breed;
    form.elements.weightKg.value = pet.weightKg ?? '';
    form.elements.microchipNumber.value = pet.microchipNumber ?? '';
    form.elements.birthDate.value = pet.birthDate;
    form.elements.adoptionDate.value = pet.adoptionDate;
    form.elements.coatColor.value = pet.coatColor;
    form.elements.sex.value = pet.sex;
    form.elements.marks.value = pet.distinguishingMarks.join(', ');
    form.elements.condition.value = pet.health.condition;
    form.elements.allergies.value = pet.health.allergies;
    form.elements.medication.value = pet.health.medication;
    this.element.showModal();
  }

  close() {
    this.element.close();
  }
}

class PetVaccinationDialog {
  constructor(onSave) {
    this.onSave = onSave;
    this.element = document.createElement('dialog');
    this.element.className = 'exp-dialog';
    this.element.innerHTML = `
      <div class="exp-dialog__head"><h2>Thêm mũi tiêm</h2><button type="button" class="exp-dialog__close" aria-label="Đóng">×</button></div>
      <form method="dialog">
        <label class="field">Tên mũi tiêm / chăm sóc<input name="name" required maxlength="120" placeholder="VD: Vắc xin dại"></label>
        <div class="exp-dialog__grid">
          <label class="field">Ngày thực hiện<input name="date" type="date" required></label>
          <label class="field">Ngày nhắc lại<input name="nextDate" type="date"></label>
        </div>
        <label class="field">Cơ sở thực hiện<input name="clinic" required maxlength="160" placeholder="Tên phòng khám"></label>
        <label class="check"><input name="verified" type="checkbox"> Đã được cơ sở xác nhận</label>
        <div class="exp-dialog__actions">
          <button type="button" class="exp-button" data-close>Hủy</button>
          <button type="submit" class="exp-button exp-button--primary">Thêm mục</button>
        </div>
      </form>`;
    document.body.appendChild(this.element);
    this.element.querySelector('.exp-dialog__close').addEventListener('click', () => this.close());
    this.element.querySelector('[data-close]').addEventListener('click', () => this.close());
    this.element.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      if (!event.currentTarget.reportValidity()) return;
      const data = new FormData(event.currentTarget);
      const saved = this.onSave({
        name: String(data.get('name')).trim(),
        date: String(data.get('date')),
        nextDate: String(data.get('nextDate')) || null,
        clinic: String(data.get('clinic')).trim(),
        verified: data.get('verified') === 'on'
      });
      if (saved !== false) this.close();
    });
    this.element.addEventListener('click', (event) => {
      if (event.target === this.element) this.close();
    });
  }

  open() {
    const form = this.element.querySelector('form');
    form.reset();
    form.elements.date.value = new Date().toISOString().slice(0, 10);
    this.element.showModal();
  }

  close() {
    this.element.close();
  }
}

class PetMasterList {
  constructor(onSelect) {
    this.onSelect = onSelect;
    this.search = '';
    this.filter = 'all';
  }

  filterPets(pets) {
    const query = this.search.toLocaleLowerCase('vi');
    return pets.filter((pet) => {
      const haystack = [
        pet.name, pet.petId, pet.microchipNumber, pet.breed, PET_SPECIES_LABELS[pet.species]
      ].filter(Boolean).join(' ').toLocaleLowerCase('vi');
      const matchesSearch = !query || haystack.includes(query);
      const matchesFilter = this.filter === 'all'
        || (this.filter === 'lost' && pet.lost)
        || (this.filter === 'review' && !pet.verified)
        || (this.filter === 'active' && !pet.lost && pet.verified);
      return matchesSearch && matchesFilter;
    });
  }

  render(pets, selectedId) {
    const visible = this.filterPets(pets);
    return `
      <aside class="exp-master" aria-label="Danh sách thú cưng">
        <div class="exp-master__head">
          <div class="exp-master__title"><h2>Thú cưng</h2><span class="exp-count">${visible.length}/${pets.length}</span></div>
          <label class="exp-search"><svg class="icon icon--sm" aria-hidden="true"><use href="#i-search"/></svg>
            <input type="search" data-search placeholder="Tìm tên, PetID, microchip" aria-label="Tìm thú cưng" value="${esc(this.search)}">
          </label>
          <div class="exp-filters" aria-label="Lọc trạng thái">
            ${[['all', 'Tất cả'], ['active', 'Hoạt động'], ['lost', 'Báo mất'], ['review', 'Cần duyệt']].map(([id, label]) =>
              `<button type="button" class="exp-filter" data-filter="${id}" aria-pressed="${this.filter === id}">${label}</button>`).join('')}
          </div>
        </div>
        <div class="exp-list">
          ${visible.length ? visible.map((pet) => `
            <button type="button" class="exp-pet-item ${pet.id === selectedId ? 'is-active' : ''}" data-pet-id="${esc(pet.id)}" aria-pressed="${pet.id === selectedId}">
              <span class="exp-avatar" style="background:${esc(pet.backgroundColor)}">${esc(pet.name.slice(0, 1).toUpperCase())}</span>
              <span class="exp-pet-item__body">
                <span class="exp-pet-item__top"><strong>${esc(pet.name)}</strong>${this.status(pet)}</span>
                <span class="exp-pet-item__meta">${esc(PET_SPECIES_LABELS[pet.species])} · ${esc(pet.breed)}</span>
                <span class="exp-pet-item__owner">${ownerSummary(pet)}</span>
                <span class="exp-pet-item__id">${esc(pet.petId)}</span>
              </span>
            </button>`).join('') : '<div class="exp-empty"><div><strong>Không có thú cưng phù hợp</strong>Đổi từ khóa hoặc bộ lọc để tìm lại.</div></div>'}
        </div>
      </aside>`;
  }

  status(pet) {
    if (pet.lost) return '<span class="exp-status exp-status--lost">Đang báo mất</span>';
    if (!pet.verified) return '<span class="exp-status exp-status--review">Cần duyệt</span>';
    return '<span class="exp-status">Hoạt động</span>';
  }

  bind(root) {
    root.querySelector('[data-search]').addEventListener('input', (event) => {
      this.search = event.target.value;
      this.onSelect(null, true);
      const input = root.querySelector('[data-search]');
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
    root.querySelectorAll('[data-filter]').forEach((button) => {
      button.addEventListener('click', () => {
        this.filter = button.dataset.filter;
        this.onSelect(null, true);
      });
    });
    root.querySelectorAll('[data-pet-id]').forEach((button) => {
      button.addEventListener('click', () => this.onSelect(button.dataset.petId));
    });
  }
}

class PetDetailPanel {
  render(pet) {
    if (!pet) return `
      <section class="exp-detail exp-empty" aria-live="polite">
        <div><strong>Chọn một thú cưng</strong>Danh sách bên trái hiển thị hồ sơ demo. Chọn một bé để xem và cập nhật dữ liệu.</div>
      </section>`;
    const sharing = PetDemoData.ownership(pet.id);
    const ownerName = sharing.owner ? sharing.owner.name : 'Chưa xác định';
    return `
      <section class="exp-detail" aria-live="polite">
        <header class="exp-detail__head">
          <div class="exp-detail__identity">
            <span class="exp-avatar exp-avatar--lg" style="background:${esc(pet.backgroundColor)}">${esc(pet.name.slice(0, 1).toUpperCase())}</span>
            <div>
              <div class="exp-detail__name-row"><h2>${esc(pet.name)}</h2>${this.status(pet)}</div>
              <p>${esc(PET_SPECIES_LABELS[pet.species])} · ${esc(pet.breed)} · ${petAgeAt(pet.birthDate)}</p>
              <span class="exp-detail__petid">${esc(pet.petId)}</span>
              <div class="exp-detail__access">
                <span class="exp-ownership-badge"><svg class="icon icon--xs" aria-hidden="true"><use href="#i-user"></use></svg>Chủ sở hữu: <strong>${esc(ownerName)}</strong></span>
                <span class="exp-sharing-badge">${sharingSummary(pet)}</span>
              </div>
            </div>
          </div>
          <div class="exp-detail__actions">
            <button type="button" class="exp-button" data-action="copy">Sao chép PetID</button>
            <button type="button" class="exp-button exp-button--primary" data-action="edit">Chỉnh sửa nhanh</button>
            <button type="button" class="exp-button ${pet.lost ? '' : 'exp-button--danger'}" data-action="toggle-lost">${pet.lost ? 'Đã tìm thấy' : 'Báo mất'}</button>
            <a class="exp-button exp-button--link" href="pet-transfer.html?pet=${encodeURIComponent(pet.id)}">Chuyển chủ / tặng</a>
            <a class="exp-button exp-button--link" href="adopt-post.html?pet=${encodeURIComponent(pet.id)}">Đăng tin nhận nuôi</a>
            <a class="exp-button exp-button--link" href="account-members.html">Quản lý thành viên</a>
          </div>
        </header>
        <nav class="exp-tabs" role="tablist" aria-label="Nhóm thông tin thú cưng">
          ${this.tabs.map(([id, label], index) =>
            `<button type="button" class="exp-tab" role="tab" data-tab="${id}" aria-selected="${this.activeTab === id}" aria-controls="exp-tab-${id}" tabindex="${this.activeTab === id ? 0 : -1}">${label}</button>`).join('')}
        </nav>
        <div class="exp-detail__body">
          <div class="exp-tab-panel" id="exp-tab-overview" role="tabpanel" data-tab-panel="overview" ${this.activeTab === 'overview' ? '' : 'hidden'}>
          <section class="exp-overview" aria-label="Thông tin tóm tắt">
            <div class="exp-metric exp-metric--wide">
              <span>Microchip</span><strong>${esc(pet.microchipNumber || 'Chưa có')}</strong>
              <small>${pet.microchipNumber ? 'ISO 11784/11785' : 'Có thể bổ sung sau'}</small>
            </div>
            <div class="exp-metric"><span>Ngày sinh</span><strong>${formatDate(pet.birthDate)}</strong></div>
            <div class="exp-metric"><span>Nhận nuôi</span><strong>${formatDate(pet.adoptionDate)}</strong></div>
            <div class="exp-metric"><span>Cân nặng</span><strong>${formatWeight(pet.weightKg)}</strong></div>
            <div class="exp-metric"><span>Giới tính</span><strong>${esc(PET_SEX_LABELS[pet.sex])}</strong></div>
          </section>
          <div class="exp-main-grid">
            <section class="exp-section exp-section--soft">
              <div class="exp-section__head"><h3>Hồ sơ cá nhân</h3><span>Cập nhật ${formatDate(pet.updatedAt)}</span></div>
              <dl class="exp-info-list">
                <div><dt>Màu lông</dt><dd>${esc(pet.coatColor)}</dd></div>
                <div><dt>Đặc điểm nhận dạng</dt><dd>${esc(pet.distinguishingMarks.join(', '))}</dd></div>
                <div><dt>Tình trạng</dt><dd><span class="exp-health-indicator"></span>${esc(pet.health.condition)}</dd></div>
              </dl>
            </section>
            <section class="exp-section exp-section--soft">
              <div class="exp-section__head"><h3>Sức khỏe hiện tại</h3><span>${formatDate(pet.health.updatedAt)}</span></div>
              <dl class="exp-info-list">
                <div><dt>Dị ứng</dt><dd>${esc(pet.health.allergies)}</dd></div>
                <div><dt>Thuốc / chăm sóc</dt><dd>${esc(pet.health.medication)}</dd></div>
                <div><dt>PetID xác minh</dt><dd>${pet.verified ? 'Đã xác minh' : 'Đang chờ xác minh'}</dd></div>
              </dl>
            </section>
          </div>
          <div class="exp-main-grid">
            <section class="exp-section exp-section--timeline">
              <div class="exp-section__head"><h3>Nhắc mốc sức khỏe</h3><span>${pet.vaccinations.length} mục</span></div>
              <div class="exp-timeline">
                ${pet.vaccinations.slice(0, 3).map((item) => `
                  <article><span class="exp-timeline__dot"></span><div><strong>${esc(item.name)}</strong><span>${formatDate(item.nextDate)} · ${esc(item.clinic)}</span></div></article>`).join('')}
              </div>
            </section>
            <section class="exp-section exp-section--form">
              <div class="exp-section__head"><h3>Cập nhật nhanh</h3><span>Không rời trang</span></div>
              <form data-inline-form="overview">
                <div class="exp-edit-grid">
                  <label class="field">Tên thú cưng<input name="name" value="${esc(pet.name)}" required></label>
                  <label class="field">Giống<input name="breed" value="${esc(pet.breed)}" required></label>
                  <label class="field">Cân nặng (kg)<input name="weightKg" type="number" min="0.001" step="0.001" value="${pet.weightKg ?? ''}" required></label>
                  <label class="field">Màu lông<input name="coatColor" value="${esc(pet.coatColor)}"></label>
                  <label class="field">Đặc điểm nhận dạng<input name="marks" value="${esc(pet.distinguishingMarks.join(', '))}"></label>
                </div>
                <div class="exp-edit-actions"><span class="exp-save-note">Thay đổi chỉ áp dụng trong phiên demo.</span><button type="submit" class="exp-button exp-button--primary">Lưu thông tin</button></div>
              </form>
            </section>
          </div>
          </div>
          <div class="exp-tab-panel" id="exp-tab-health" role="tabpanel" data-tab-panel="health" ${this.activeTab === 'health' ? '' : 'hidden'}>
            <section class="exp-section exp-section--form">
              <div class="exp-section__head"><h3>Cập nhật sức khỏe</h3><span>Cập nhật ${formatDate(pet.health.updatedAt)}</span></div>
              <form data-inline-form="health">
                <div class="exp-edit-grid">
                  <label class="field">Tình trạng<input name="condition" value="${esc(pet.health.condition)}"></label>
                  <label class="field">Dị ứng<input name="allergies" value="${esc(pet.health.allergies)}"></label>
                  <label class="field">Thuốc / chăm sóc<textarea name="medication">${esc(pet.health.medication)}</textarea></label>
                </div>
                <div class="exp-edit-actions"><span class="exp-save-note">Thông tin sức khỏe riêng tư.</span><button type="submit" class="exp-button exp-button--primary">Lưu sức khỏe</button></div>
              </form>
            </section>
          <section class="exp-section">
            <div class="exp-section__head"><h3>Lịch sử tiêm phòng</h3><button type="button" class="exp-button" data-action="add-vaccine">+ Thêm mũi</button></div>
            <table class="exp-table">
              <thead><tr><th>Mũi tiêm / chăm sóc</th><th>Ngày thực hiện</th><th>Nhắc lại</th><th>Cơ sở</th><th>Trạng thái</th></tr></thead>
              <tbody>${pet.vaccinations.length ? pet.vaccinations.map((item) => `
                <tr><td><strong>${esc(item.name)}</strong></td><td>${formatDate(item.date)}</td><td>${formatDate(item.nextDate)}</td><td>${esc(item.clinic)}</td>
                <td><span class="exp-status ${item.verified ? '' : 'exp-status--review'}">${item.verified ? 'Đã xác nhận' : 'Tự khai báo'}</span></td></tr>`).join('')
                : '<tr><td colspan="5">Chưa có lịch sử tiêm phòng.</td></tr>'}</tbody>
            </table>
          </section>
          </div>
          <div class="exp-tab-panel" id="exp-tab-identity" role="tabpanel" data-tab-panel="identity" ${this.activeTab === 'identity' ? '' : 'hidden'}>
            <section class="exp-section exp-section--form">
              <div class="exp-section__head"><h3>Định danh & mô tả</h3><span>PetID không thể đổi</span></div>
              <div class="exp-edit-grid">
                <div class="exp-identifiers">
                  <div class="exp-identifier"><span>PetID</span><code>${esc(pet.petId)}</code></div>
                </div>
              </div>
              <form data-inline-form="identity">
                <div class="exp-edit-grid">
                  <label class="field">Số microchip<input name="microchipNumber" inputmode="numeric" pattern="[0-9]{15}" value="${esc(pet.microchipNumber || '')}" placeholder="Đúng 15 chữ số"></label>
                  <label class="field">Ngày sinh<input name="birthDate" type="date" value="${esc(pet.birthDate)}"></label>
                  <label class="field">Ngày nhận nuôi<input name="adoptionDate" type="date" value="${esc(pet.adoptionDate)}"></label>
                  <label class="field">Giới tính<select name="sex"><option value="male" ${pet.sex === 'male' ? 'selected' : ''}>Đực</option><option value="female" ${pet.sex === 'female' ? 'selected' : ''}>Cái</option><option value="unknown" ${pet.sex === 'unknown' ? 'selected' : ''}>Chưa rõ</option></select></label>
                </div>
                <div class="exp-edit-actions"><span class="exp-save-note">Microchip phải đủ 15 chữ số hoặc để trống.</span><button type="submit" class="exp-button exp-button--primary">Lưu định danh</button></div>
              </form>
            </section>
          </div>
          <div class="exp-tab-panel" id="exp-tab-history" role="tabpanel" data-tab-panel="history" ${this.activeTab === 'history' ? '' : 'hidden'}>
            <section class="exp-section">
              <div class="exp-section__head"><h3>Lịch sử hồ sơ</h3><span>Theo thứ tự mới nhất</span></div>
              <div class="exp-activity">
                ${PetDemoData.history(pet.id).map((item) => `
                  <article>
                    <span class="exp-activity__type exp-activity__type--${esc(item.type)}">${historyIcon(item.type)}</span>
                    <div><strong>${esc(item.title)}</strong><span>${formatDate(item.date)} · ${esc(item.detail)}</span></div>
                  </article>`).join('')}
              </div>
            </section>
          </div>
        </div>
      </section>`;
  }

  status(pet) {
    if (pet.lost) return '<span class="exp-status exp-status--lost">Đang báo mất</span>';
    if (!pet.verified) return '<span class="exp-status exp-status--review">Cần duyệt</span>';
    return '<span class="exp-status">Đang hoạt động</span>';
  }
}

function formatDate(value) {
  if (!value) return 'Chưa có';
  return new Intl.DateTimeFormat('vi-VN').format(new Date(`${String(value).slice(0, 10)}T00:00:00`));
}

function formatWeight(value) {
  return value === null ? 'Chưa cập nhật' : `${String(value).replace('.', ',')} kg`;
}

function historyIcon(type) {
  return { adoption: 'NHẬN', petid: 'PETID', health: 'KHÁM', vaccine: 'TIÊM', 'adoption-post': 'TIN', transfer: 'CHỦ' }[type] || 'MỚI';
}

function ownerSummary(pet) {
  const sharing = PetDemoData.ownership(pet.id);
  if (!sharing || !sharing.owner) return 'Chưa có chủ sở hữu';
  const count = sharing.memberCount;
  return `Chủ sở hữu: ${sharing.owner.name} · ${count ? `${count} người được chia sẻ` : 'Chưa chia sẻ'}`;
}

function sharingSummary(pet) {
  const sharing = PetDemoData.ownership(pet.id);
  if (!sharing.memberCount) return 'Chưa chia sẻ';
  return `${sharing.memberCount} người có quyền${sharing.invitedCount ? ` · ${sharing.invitedCount} đang chờ` : ''}`;
}

class PetManagementApp extends HTMLElement {
  connectedCallback() {
    this.pets = PetDemoData.all().map((pet) => JSON.parse(JSON.stringify(pet)));
    this.selectedId = new URLSearchParams(location.search).get('pet') || this.pets[0]?.id || null;
    this.detail = new PetDetailPanel();
    this.detail.tabs = [['overview', 'Tổng quan'], ['health', 'Sức khỏe & tiêm phòng'], ['identity', 'Hồ sơ & định danh'], ['history', 'Lịch sử hồ sơ']];
    this.detail.activeTab = 'overview';
    this.master = new PetMasterList((id) => {
      if (id) this.selectedId = id;
      this.render();
    });
    this.editDialog = new PetEditDialog((changes) => this.updateSelected(changes));
    this.vaccinationDialog = new PetVaccinationDialog((vaccination) => {
      const pet = this.selectedPet();
      if (!pet) return;
      this.updateSelected({ vaccinations: [vaccination, ...pet.vaccinations] });
      showToast('Đã thêm mục tiêm phòng demo.');
    });
    this.render();
  }

  selectedPet() {
    return this.pets.find((pet) => pet.id === this.selectedId) || null;
  }

  render() {
    const visible = this.master.filterPets(this.pets);
    if (!visible.some((pet) => pet.id === this.selectedId)) this.selectedId = visible[0]?.id || null;
    this.innerHTML = `<div class="exp-shell">${this.master.render(this.pets, this.selectedId)}${this.detail.render(this.selectedPet())}</div>`;
    this.master.bind(this);
    this.bindDetail();
  }

  bindDetail() {
    const pet = this.selectedPet();
    if (!pet) return;
    this.querySelector('[data-action="edit"]').addEventListener('click', () => this.editDialog.open(pet));
    this.querySelector('[data-action="copy"]').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pet.petId);
        showToast('Đã sao chép PetID.');
      } catch (error) {
        showToast('Không thể sao chép PetID trong trình duyệt này.');
      }
    });
    this.querySelector('[data-action="toggle-lost"]').addEventListener('click', () => {
      this.updateSelected({ lost: !pet.lost });
      showToast(pet.lost ? 'Đã đánh dấu thú cưng đã tìm thấy.' : 'Đã bật trạng thái báo mất.');
    });
    this.querySelector('[data-action="add-vaccine"]').addEventListener('click', () => {
      this.vaccinationDialog.open();
    });
    this.bindTabs();
    this.bindInlineForms(pet);
  }

  bindTabs() {
    this.querySelectorAll('.exp-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.detail.activeTab = tab.dataset.tab;
        this.querySelectorAll('.exp-tab').forEach((item) => {
          const active = item === tab;
          item.setAttribute('aria-selected', String(active));
          item.tabIndex = active ? 0 : -1;
          this.querySelector(`[data-tab-panel="${item.dataset.tab}"]`).hidden = !active;
        });
      });
    });
  }

  bindInlineForms(pet) {
    this.querySelectorAll('[data-inline-form]').forEach((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const data = new FormData(form);
        if (form.dataset.inlineForm === 'overview') {
          this.updateSelected({
            name: String(data.get('name')).trim(),
            breed: String(data.get('breed')).trim(),
            weightKg: Number(data.get('weightKg')),
            coatColor: String(data.get('coatColor')).trim(),
            distinguishingMarks: String(data.get('marks')).split(',').map((item) => item.trim()).filter(Boolean)
          });
        } else if (form.dataset.inlineForm === 'health') {
          this.updateSelected({ health: {
            ...pet.health,
            condition: String(data.get('condition')).trim(),
            allergies: String(data.get('allergies')).trim(),
            medication: String(data.get('medication')).trim(),
            updatedAt: new Date().toISOString().slice(0, 10)
          } });
        } else {
          this.updateSelected({
            microchipNumber: String(data.get('microchipNumber')).trim() || null,
            birthDate: String(data.get('birthDate')),
            adoptionDate: String(data.get('adoptionDate')),
            sex: String(data.get('sex'))
          });
        }
        showToast('Đã lưu thay đổi trong phiên demo.');
      });
    });
  }

  updateSelected(changes) {
    const index = this.pets.findIndex((pet) => pet.id === this.selectedId);
    if (index < 0) return;
    this.pets[index] = { ...this.pets[index], ...changes, updatedAt: new Date().toISOString() };
    this.render();
  }
}

customElements.define('pet-management-app', PetManagementApp);
