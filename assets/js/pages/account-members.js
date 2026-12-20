const pets = PetDemoData.owned();
const listBox = document.querySelector('#members-list');
const detailBox = document.querySelector('#members-detail');
const dialog = document.querySelector('#member-dialog');
const memberForm = document.querySelector('#member-form');
const rolePresets = {
  viewer: { view: true, create: false, update: false, delete: false },
  editor: { view: true, create: true, update: true, delete: false },
  custom: { view: true, create: false, update: false, delete: false }
};
let selectedEmail = '';
let draft = null;

function members() {
  return PetMembers.directory();
}

function memberEmail(value) {
  return String(value || '').trim().toLocaleLowerCase('vi');
}

function renderList() {
  const query = document.querySelector('#member-search').value.trim().toLocaleLowerCase('vi');
  const items = members().filter((member) =>
    !query || `${member.name} ${member.email}`.toLocaleLowerCase('vi').includes(query));
  if (!items.length) {
    listBox.innerHTML = '<div class="member-list-empty">Chưa có thành viên phù hợp.<br>Thêm người chăm sóc để chia sẻ hồ sơ.</div>';
    return;
  }
  if (!selectedEmail || !items.some((item) => item.email === selectedEmail)) selectedEmail = items[0].email;
  listBox.innerHTML = items.map((member) => `
    <button type="button" class="member-list-item ${member.email === selectedEmail ? 'is-active' : ''}" data-member-email="${esc(member.email)}">
      <span class="member-list-item__avatar">${esc((member.name || member.email).slice(0, 1).toUpperCase())}</span>
      <span class="member-list-item__body"><strong>${esc(member.name || member.email)}</strong>${member.name ? `<span>${esc(member.email)}</span>` : ''}<span>${member.petIds.length} thú cưng</span></span>
    </button>`).join('');
  listBox.querySelectorAll('[data-member-email]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedEmail = button.dataset.memberEmail;
      draft = null;
      render();
    });
  });
}

function renderDetail() {
  const member = members().find((item) => item.email === selectedEmail);
  if (!member) {
    detailBox.innerHTML = '<div class="member-empty-detail"><div><strong>Chọn thành viên</strong>Thêm hoặc chọn một thành viên để quản lý quyền theo từng thú cưng.</div></div>';
    return;
  }
  if (!draft || draft.email !== member.email) {
    draft = {
      email: member.email,
      name: member.name,
      status: member.status,
      originalEmail: member.email,
      assignments: PetMembers.permissionsFor(member.email)
    };
  }
  const count = Object.values(draft.assignments).filter((item) => item.assigned).length;
  detailBox.innerHTML = `
    <div class="member-detail-head">
      <div class="member-detail-head__identity">
        <span class="member-list-item__avatar">${esc((draft.name || draft.email).slice(0, 1).toUpperCase())}</span>
        <div><h2>${esc(draft.name || draft.email)}</h2><p>${draft.name ? `${esc(draft.email)} · ` : ''}${count} thú cưng được chia sẻ</p></div>
      </div>
      <div class="member-detail-actions">
        <button type="button" class="btn btn--outline btn--sm" data-delete-member>Xóa thành viên</button>
      </div>
    </div>
    <form class="member-edit-form" id="member-edit-form">
      <label class="field">Tên hiển thị <span class="muted">(không bắt buộc)</span><input name="name" value="${esc(draft.name)}" placeholder="Để trống sẽ dùng email"></label>
      <label class="field">Email<input name="email" type="email" value="${esc(draft.email)}" required></label>
      <button type="submit" class="btn btn--outline">Cập nhật thông tin</button>
    </form>
    <div class="member-tools" aria-label="Thao tác quyền nhanh">
      <button type="button" class="member-preset" data-preset="viewer">Readonly</button>
      <button type="button" class="member-preset" data-preset="editor">Editor</button>
      <button type="button" class="member-preset" data-bulk="check">Tick tất cả quyền</button>
      <button type="button" class="member-preset" data-bulk="uncheck">Bỏ tick tất cả</button>
      <button type="button" class="member-preset" data-bulk="assign">Chia sẻ tất cả thú cưng</button>
      <button type="button" class="member-preset" data-bulk="unassign">Bỏ chia sẻ tất cả</button>
    </div>
    <div class="member-matrix-wrap">
      <table class="member-matrix">
        <thead><tr><th>Thú cưng</th><th>Xem</th><th>Thêm</th><th>Sửa</th><th>Xóa</th><th>Thao tác hàng</th></tr></thead>
        <tbody>${pets.map((pet) => matrixRow(pet)).join('')}</tbody>
      </table>
    </div>
    <div class="member-detail-foot">
      <span>Thay đổi chưa lưu sẽ mất khi rời trang.</span>
      <button type="button" class="btn btn--outline" id="member-reset">Hoàn tác</button>
      <button type="button" class="btn btn--primary" id="member-save">Lưu quyền</button>
    </div>`;
  bindDetail();
}

function matrixRow(pet) {
  const assignment = draft.assignments[pet.id];
  return `<tr data-pet-row="${esc(pet.id)}">
    <td><div class="member-row-pet-toggle">
      <input type="checkbox" data-assigned aria-label="Chia sẻ hồ sơ ${esc(pet.name)}" ${assignment.assigned ? 'checked' : ''}>
      <div class="member-pet"><span class="member-pet__avatar" style="background:${esc(pet.backgroundColor)}">${esc(pet.name.slice(0, 1))}</span><div><strong>${esc(pet.name)}</strong><span>${esc(pet.breed)}</span></div></div>
    </div></td>
    ${['view', 'create', 'update', 'delete'].map((key) =>
      `<td><input type="checkbox" data-permission="${key}" aria-label="${permissionLabel(key)} ${esc(pet.name)}" ${assignment.permissions[key] ? 'checked' : ''} ${assignment.assigned ? '' : 'disabled'}></td>`).join('')}
    <td class="member-row-actions"><button type="button" data-row-all="all">Tất cả</button><button type="button" data-row-all="none">Bỏ hết</button></td>
  </tr>`;
}

function bindDetail() {
  const infoForm = document.querySelector('#member-edit-form');
  infoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!infoForm.reportValidity()) return;
    const name = infoForm.elements.name.value.trim();
    const email = memberEmail(infoForm.elements.email.value);
    if (email !== draft.originalEmail && members().some((member) => member.email === email)) {
      showToast('Email này đã được dùng cho một thành viên khác.');
      return;
    }
    draft.name = name;
    draft.email = email;
    showToast('Đã cập nhật thông tin tạm thời. Bấm Lưu quyền để ghi nhận.');
  });
  document.querySelectorAll('[data-assigned]').forEach((input) => {
    input.addEventListener('change', () => {
      const row = input.closest('[data-pet-row]');
      const assignment = draft.assignments[row.dataset.petRow];
      assignment.assigned = input.checked;
      if (input.checked && !Object.values(assignment.permissions).some(Boolean)) assignment.permissions = { ...rolePresets.viewer };
      row.querySelectorAll('[data-permission]').forEach((permission) => { permission.disabled = !input.checked; });
    });
  });
  document.querySelectorAll('[data-permission]').forEach((input) => {
    input.addEventListener('change', () => {
      draft.assignments[input.closest('[data-pet-row]').dataset.petRow].permissions[input.dataset.permission] = input.checked;
    });
  });
  document.querySelectorAll('[data-row-all]').forEach((button) => {
    button.addEventListener('click', () => {
      const assignment = draft.assignments[button.closest('[data-pet-row]').dataset.petRow];
      assignment.assigned = true;
      button.closest('tr').querySelector('[data-assigned]').checked = true;
      Object.keys(assignment.permissions).forEach((key) => {
        assignment.permissions[key] = button.dataset.rowAll === 'all';
        const input = button.closest('tr').querySelector(`[data-permission="${key}"]`);
        input.checked = assignment.permissions[key];
        input.disabled = false;
      });
    });
  });
  document.querySelectorAll('[data-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      const preset = rolePresets[button.dataset.preset];
      Object.values(draft.assignments).forEach((assignment) => {
        if (!assignment.assigned) return;
        assignment.role = button.dataset.preset;
        assignment.permissions = { ...preset };
      });
      renderDetail();
    });
  });
  document.querySelectorAll('[data-bulk]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.bulk;
      Object.values(draft.assignments).forEach((assignment) => {
        if (action === 'assign') assignment.assigned = true;
        if (action === 'unassign') assignment.assigned = false;
        if (action === 'check' && assignment.assigned) assignment.permissions = { view: true, create: true, update: true, delete: true };
        if (action === 'uncheck') assignment.permissions = { view: false, create: false, update: false, delete: false };
      });
      renderDetail();
    });
  });
  document.querySelector('#member-reset').addEventListener('click', () => { draft = null; renderDetail(); });
  document.querySelector('#member-save').addEventListener('click', saveMember);
  document.querySelector('[data-delete-member]').addEventListener('click', () => {
    if (!window.confirm(`Xóa ${draft.name || draft.email} khỏi quyền quản lý tất cả thú cưng?`)) return;
    try {
      PetMembers.removeEverywhere(draft.originalEmail);
      selectedEmail = '';
      draft = null;
      render();
      showToast('Đã xóa thành viên.');
    } catch (error) {
      console.error('[MyPet] Không thể xóa thành viên.', error);
      showToast('Không thể xóa thành viên. Hãy kiểm tra lưu trữ trình duyệt.');
    }
  });
}

function saveMember() {
  for (const [petId, assignment] of Object.entries(draft.assignments)) {
    if (assignment.assigned && !assignment.permissions.view) {
      showToast(`Thành viên phải có quyền xem ${PetDemoData.findById(petId).name}.`);
      return;
    }
    assignment.role = roleFromPermissions(assignment.permissions);
  }
  try {
    if (draft.email !== draft.originalEmail) PetMembers.removeEverywhere(draft.originalEmail);
    PetMembers.replaceAssignments(draft.email, draft.name, draft.assignments);
    selectedEmail = draft.email;
    draft.originalEmail = draft.email;
    draft = null;
    render();
    showToast('Đã lưu phân quyền thành viên.');
  } catch (error) {
    console.error('[MyPet] Không thể lưu phân quyền thành viên.', error);
    showToast('Không thể lưu phân quyền. Hãy bật lưu trữ trang web rồi thử lại.');
  }
}

function roleFromPermissions(permissions) {
  if (permissions.view && !permissions.create && !permissions.update && !permissions.delete) return 'viewer';
  if (permissions.view && permissions.create && permissions.update && !permissions.delete) return 'editor';
  return 'custom';
}

function permissionLabel(permission) {
  return { view: 'Xem', create: 'Thêm', update: 'Sửa', delete: 'Xóa' }[permission];
}

function render() {
  renderList();
  renderDetail();
}

document.querySelector('#member-search').addEventListener('input', renderList);
document.querySelector('#member-add').addEventListener('click', () => {
  memberForm.reset();
  document.querySelector('#member-form-error').textContent = '';
  dialog.showModal();
});
document.querySelector('#member-dialog-close').addEventListener('click', () => dialog.close());
document.querySelector('#member-dialog-cancel').addEventListener('click', () => dialog.close());
memberForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!memberForm.reportValidity()) return;
  const email = memberEmail(memberForm.elements.email.value);
  if (members().some((member) => member.email === email)) {
    document.querySelector('#member-form-error').textContent = 'Email này đã là thành viên.';
    return;
  }
  selectedEmail = email;
  draft = {
    email,
    name: memberForm.elements.name.value.trim(),
    status: 'invited',
    originalEmail: '',
    assignments: Object.fromEntries(pets.map((pet) => [pet.id, {
      assigned: true,
      role: 'viewer',
      status: 'invited',
      permissions: { view: true, create: false, update: false, delete: false }
    }]))
  };
  try {
    PetMembers.replaceAssignments(email, draft.name, draft.assignments);
    dialog.close();
    render();
    showToast('Đã thêm thành viên. Hãy điều chỉnh quyền rồi bấm Lưu quyền.');
  } catch (error) {
    console.error('[MyPet] Không thể thêm thành viên.', error);
    document.querySelector('#member-form-error').textContent = 'Không thể lưu thành viên trong trình duyệt này.';
  }
});

render();
