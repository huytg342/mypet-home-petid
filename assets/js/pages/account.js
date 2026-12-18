/* =========================================================
   TÀI KHOẢN – account.html: mục "Thông tin cá nhân" + "Đơn nhận nuôi" (?muc=don-nhan-nuoi) + "Cài đặt chung" (?muc=cai-dat-chung)
   Nạp sau: data.js → layout.js (Account, avatarHTML, paintAccountHeader, $, $$, esc, icon, showToast)
   → adopt-data.js (AdoptApps, ADOPT_PETS… cho mục Đơn nhận nuôi).
   Dữ liệu đọc / ghi bằng Account.get() / Account.save() trong layout.js: DÙNG CHUNG với
   form tạo hồ sơ thú cưng (dòng "Chủ nuôi"), form Đại sứ, form Đặt lịch (sửa ở đây thì các form kia điền theo).
   Bản demo lưu trong trình duyệt. Chỗ cần máy chủ có ghi chú "BACKEND".
   1. Tiện ích          4. Các ô có nút Sửa             7. Chọn mục (?muc=…) + Đơn nhận nuôi
   2. Chưa đăng nhập    5. Đổi số điện thoại (mã OTP)   8. Cài đặt chung (giao diện)
   3. Ảnh đại diện      6. Quét QR PetID
   ========================================================= */

/* ---------- 1. TIỆN ÍCH ---------- */
const phoneDigits = (v) => String(v || '').replace(/[\s.-]/g, '').replace(/^\+84/, '0');
const isPhone = (v) => /^0\d{9}$/.test(phoneDigits(v));
const prettyPhone = (v) => phoneDigits(v).replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');   // 0912345678 → 0912 345 678
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const vnDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '');                    // 1995-08-20 → 20/08/1995
const todayISO = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const GENDERS = { nam: 'Nam', nu: 'Nữ', khac: 'Khác', 'khong-noi': 'Không muốn nói' };
const EMPTY = '<span class="acc-empty">Chưa cập nhật</span>';
const show = (v) => (v ? esc(v) : EMPTY);

// Báo lỗi ngay dưới ô: viền đỏ + chữ đỏ (ô chữ lỗi được nối với ô nhập bằng aria-describedby → trình đọc màn hình đọc được)
function setErr(input, msg) {
  const box = document.getElementById(input.getAttribute('aria-describedby'));
  if (box) box.textContent = msg || '';
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

/* ---------- 2. CHƯA ĐĂNG NHẬP → chỉ hiện khối "Bạn chưa đăng nhập" ---------- */
// BACKEND: bản thật chuyển thẳng sang login.html rồi quay lại trang này sau khi đăng nhập.
if (!Account.loggedIn()) {
  $('#acc-gate').hidden = false;
} else {
  $('#acc').hidden = false;

  /* ---------- 3. ẢNH ĐẠI DIỆN + TÊN (menu trái, ô Thông tin cơ bản, header) ---------- */
  const paintMe = () => {
    const me = Account.get();
    $('#acc-me').innerHTML = `${avatarHTML(me, 'avatar-me avatar-me--xl')}
      <span class="acc-me__text"><strong>${esc(me.ownerName || 'Chưa có tên')}</strong>
      <span>${esc(me.ownerPhone || 'Chưa có số điện thoại')}</span></span>`;
    $('#acc-photo').innerHTML = avatarHTML(me, 'avatar-me avatar-me--photo');
    $('#photo-remove').hidden = !me.ownerAvatar;
    paintAccountHeader();
  };

  // Cắt giữa cho vuông, thu về 192×192 rồi lưu dạng chữ (data URL, khoảng 15 KB) để tải lại trang vẫn còn ảnh.
  // BACKEND: tải ảnh gốc lên máy chủ (POST /api/me/avatar), chỉ lưu link ảnh.
  function squareImage(file, size = 192) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const s = Math.min(img.naturalWidth, img.naturalHeight);
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = size;
          canvas.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, size, size);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        } catch (e) { reject(e); }
        URL.revokeObjectURL(url);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(); };
      img.src = url;
    });
  }
  $('#photo-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    e.target.value = '';   // chọn lại đúng ảnh cũ vẫn chạy
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { showToast('Chỉ nhận ảnh PNG, JPG hoặc WebP.'); return; }
    squareImage(file)
      .then((src) => { Account.save({ ownerAvatar: src }); paintMe(); showToast('Đã đổi ảnh đại diện.'); })
      .catch(() => showToast('Không đọc được ảnh này, bạn thử ảnh khác.'));
  });
  $('#photo-remove').addEventListener('click', () => {
    Account.save({ ownerAvatar: '' });
    paintMe();
    $('#photo-input').focus();   // nút Xóa vừa ẩn → đưa con trỏ về nút Đổi ảnh
    showToast('Đã xóa ảnh đại diện.');
  });

  /* ---------- 4. CÁC Ô CÓ NÚT SỬA ----------
     Mỗi ô (data-card) có: fields = tên các ô nhập (cũng là tên trường dữ liệu),
     view = các dòng hiện khi xem, check = báo lỗi từng ô ('' = hợp lệ), clean = chuẩn hóa trước khi lưu. */
  const CARDS = {
    basic: {
      fields: ['ownerName', 'ownerBirthday', 'ownerGender'],
      view: (d) => [
        ['Họ và tên', show(d.ownerName)],
        ['Ngày sinh', show(vnDate(d.ownerBirthday))],
        ['Giới tính', show(GENDERS[d.ownerGender])]
      ],
      check: (v) => ({
        ownerName: !v.ownerName ? 'Vui lòng nhập họ và tên.' : v.ownerName.length < 2 ? 'Họ tên quá ngắn.' : '',
        ownerBirthday: v.ownerBirthday && (v.ownerBirthday > todayISO() || v.ownerBirthday < '1900-01-01') ? 'Ngày sinh chưa hợp lệ.' : ''
      })
    },
    contact: {
      fields: ['ownerEmail'],
      view: (d) => [
        ['Số điện thoại', d.ownerPhone
          ? `${esc(d.ownerPhone)} <span class="acc-ok">${icon('i-check', 'icon icon--xs')}Đã xác minh</span> <button type="button" class="acc-link" data-phone-open>Đổi số</button>`
          : `${EMPTY} <button type="button" class="acc-link" data-phone-open>Thêm số</button>`],
        ['Email', d.ownerEmail
          ? `${esc(d.ownerEmail)} <span class="acc-tag">Chưa xác minh</span> <button type="button" class="acc-link" data-verify-email>Gửi link xác minh</button>`
          : EMPTY]
      ],
      check: (v) => ({ ownerEmail: v.ownerEmail && !isEmail(v.ownerEmail) ? 'Email chưa đúng định dạng, VD: ten@gmail.com' : '' })
    },
    address: {
      fields: ['ownerProvince', 'ownerWard', 'ownerStreet'],
      view: (d) => [['Địa chỉ', show([d.ownerStreet, d.ownerWard, d.ownerProvince].filter(Boolean).join(', '))]],
      check: (v) => ({
        ownerProvince: v.ownerProvince ? '' : 'Vui lòng nhập tỉnh / thành phố.',
        ownerWard: v.ownerWard ? '' : 'Vui lòng nhập phường / xã.'
      })
    },
    emergency: {
      fields: ['emergencyName', 'emergencyPhone', 'emergencyRelation'],
      view: (d) => (d.emergencyName
        ? [['Họ và tên', esc(d.emergencyName)], ['Số điện thoại', esc(d.emergencyPhone)], ['Quan hệ', show(d.emergencyRelation)]]
        : [['Người liên hệ', '<span class="acc-empty">Chưa có. Nên thêm 1 người phòng khi bé thất lạc.</span>']]),
      // Không bắt buộc; nhưng đã điền thì cần đủ họ tên + SĐT, và SĐT phải là của người khác
      check: (v) => {
        const any = v.emergencyName || v.emergencyPhone || v.emergencyRelation;
        const mine = phoneDigits(Account.get().ownerPhone);
        return {
          emergencyName: any && !v.emergencyName ? 'Vui lòng nhập họ tên người liên hệ.' : '',
          emergencyPhone: !any ? ''
            : !v.emergencyPhone ? 'Vui lòng nhập số điện thoại.'
            : !isPhone(v.emergencyPhone) ? 'Số điện thoại cần 10 chữ số, bắt đầu bằng 0.'
            : mine && phoneDigits(v.emergencyPhone) === mine ? 'Nên là số của người khác, không phải số của bạn.' : ''
        };
      },
      clean: (v) => ({ ...v, emergencyPhone: v.emergencyPhone ? prettyPhone(v.emergencyPhone) : '' })
    }
  };

  const repaint = {};   // repaint.contact() … vẽ lại phần xem của từng ô
  $$('[data-card]').forEach((card) => {
    const name = card.dataset.card;
    const cfg = CARDS[name];
    const form = $('[data-form]', card);
    const view = $('[data-view]', card);
    const editBtn = $('[data-edit]', card);
    const title = $('h2', card).textContent.toLowerCase();

    const paint = () => {
      view.innerHTML = cfg.view(Account.get()).map(([dt, dd]) => `<dt>${dt}</dt><dd>${dd}</dd>`).join('');
    };
    repaint[name] = paint;

    // Đổ dữ liệu đang lưu vào form, xóa báo lỗi cũ
    function fill() {
      const d = Account.get();
      cfg.fields.forEach((k) => {
        const el = form.elements[k];
        if (el instanceof RadioNodeList) { [...el].forEach((r) => { r.checked = r.value === d[k]; }); return; }
        el.value = d[k] || '';
        setErr(el, '');
      });
    }
    function setEditing(on) {
      form.hidden = !on;
      view.hidden = on;
      editBtn.hidden = on;
      if (on) { fill(); $('input, select', form).focus(); } else editBtn.focus();
    }
    editBtn.addEventListener('click', () => setEditing(true));
    $('[data-cancel]', form).addEventListener('click', () => setEditing(false));
    form.addEventListener('keydown', (e) => { if (e.key === 'Escape') setEditing(false); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = {};
      cfg.fields.forEach((k) => { v[k] = (form.elements[k].value || '').trim(); });
      const errors = cfg.check(v);
      let first = null;
      Object.entries(errors).forEach(([k, msg]) => {
        setErr(form.elements[k], msg);
        if (msg && !first) first = form.elements[k];
      });
      if (first) { first.focus(); return; }
      Account.save(cfg.clean ? cfg.clean(v) : v);   // BACKEND: PATCH /api/me
      paint();
      paintMe();
      paintQr();
      setEditing(false);
      showToast(`Đã lưu ${title}.`);
    });
    paint();
  });
  $('#f-birthday').max = todayISO();

  /* ---------- 5. ĐỔI SỐ ĐIỆN THOẠI (mã OTP) ----------
     SĐT là tài khoản đăng nhập nên phải xác minh số mới: nhập số → gửi mã 6 số → nhập mã → đổi. */
  const contactCard = $('[data-card="contact"]');
  const flow = $('#phone-flow');
  const step1 = $('#phone-step1');
  const step2 = $('#phone-step2');
  const newPhone = $('#f-newphone');
  const otpInput = $('#f-otp');
  const resend = $('#otp-resend');
  let timer;
  let pending = '';

  function setPhoneFlow(on) {
    flow.hidden = !on;
    clearInterval(timer);
    if (on) {
      step1.hidden = false;
      step2.hidden = true;
      newPhone.value = '';
      setErr(newPhone, '');
      newPhone.focus();
    } else {
      $('[data-phone-open]', contactCard).focus();
    }
  }
  // Đếm ngược 60 giây rồi mới cho "Gửi lại mã"
  function countdown() {
    let left = 60;
    resend.disabled = true;
    clearInterval(timer);
    const tick = () => {
      resend.textContent = left > 0 ? `Gửi lại sau ${left} giây` : 'Gửi lại mã';
      if (left <= 0) { resend.disabled = false; clearInterval(timer); }
      left -= 1;
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  // Nút trong phần xem được vẽ lại mỗi lần lưu → bắt sự kiện ở cả ô Liên hệ
  contactCard.addEventListener('click', (e) => {
    if (e.target.closest('[data-phone-open]')) setPhoneFlow(true);
    if (e.target.closest('[data-phone-cancel]')) setPhoneFlow(false);
    if (e.target.closest('[data-verify-email]')) showToast('Bản thật: MyPet gửi link xác minh tới email này (cần backend).');
  });
  flow.addEventListener('keydown', (e) => { if (e.key === 'Escape') setPhoneFlow(false); });

  step1.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = newPhone.value.trim();
    const mine = phoneDigits(Account.get().ownerPhone);
    const msg = !v ? 'Vui lòng nhập số điện thoại mới.'
      : !isPhone(v) ? 'Số điện thoại cần 10 chữ số, bắt đầu bằng 0.'
      : phoneDigits(v) === mine ? 'Đây đang là số của bạn.' : '';
    setErr(newPhone, msg);
    if (msg) { newPhone.focus(); return; }
    pending = prettyPhone(v);
    // BACKEND: POST /api/otp/send { phone }
    $('#otp-to').textContent = pending;
    step1.hidden = true;
    step2.hidden = false;
    otpInput.value = '';
    setErr(otpInput, '');
    otpInput.focus();
    countdown();
  });
  otpInput.addEventListener('input', () => { otpInput.value = otpInput.value.replace(/\D/g, '').slice(0, 6); });
  resend.addEventListener('click', () => { countdown(); showToast(`Đã gửi lại mã tới ${pending} (demo).`); });
  step2.addEventListener('submit', (e) => {
    e.preventDefault();
    if (otpInput.value.length !== 6) { setErr(otpInput, 'Vui lòng nhập đủ 6 số.'); otpInput.focus(); return; }
    // BACKEND: POST /api/me/phone { phone, code } → máy chủ kiểm tra mã đúng rồi mới đổi
    Account.save({ ownerPhone: pending });
    repaint.contact();
    paintMe();
    paintQr();
    setPhoneFlow(false);
    showToast(`Đã đổi số điện thoại thành ${pending}.`);
  });

  /* ---------- 6. QUÉT QR PETID: chọn thông tin được hiện, bật / tắt là lưu ngay ----------
     Mặc định giống ghi chú ở trang tạo hồ sơ thú cưng: ẩn số điện thoại. */
  const QR_DEFAULT = { qrShowPhone: false, qrShowArea: true, qrShowFullName: false };
  const qrSettings = () => {
    const d = Account.get();
    return Object.fromEntries(Object.entries(QR_DEFAULT).map(([k, def]) => [k, typeof d[k] === 'boolean' ? d[k] : def]));
  };
  function paintQr() {
    const d = Account.get();
    const s = qrSettings();
    const name = s.qrShowFullName ? d.ownerName : Account.firstName(d.ownerName);
    const area = [d.ownerWard, d.ownerProvince].filter(Boolean).join(', ');
    $('#qr-preview').innerHTML = [
      'Tên, ảnh và ghi chú của bé',
      `Chủ nuôi: <strong>${name ? esc(name) : '[tên của bạn]'}</strong>`,
      s.qrShowArea ? `Khu vực: <strong>${area ? esc(area) : '[chưa có địa chỉ]'}</strong>` : '',
      s.qrShowPhone
        ? `Điện thoại: <strong>${d.ownerPhone ? esc(d.ownerPhone) : '[chưa có số]'}</strong>`
        : 'Nút <strong>Báo cho chủ nuôi</strong> (số điện thoại của bạn được ẩn)'
    ].filter(Boolean).join('<br>');
  }
  $$('#qr-opts input').forEach((box) => {
    box.checked = qrSettings()[box.name];
    box.addEventListener('change', () => {
      Account.save({ [box.name]: box.checked });   // BACKEND: PATCH /api/me/qr-privacy
      paintQr();
      showToast('Đã lưu cài đặt quét QR.');
    });
  });

  paintMe();
  paintQr();

  /* ---------- 7. CHỌN MỤC (?muc=…) + ĐƠN NHẬN NUÔI ----------
     account.html → Thông tin cá nhân · account.html?muc=don-nhan-nuoi → Đơn nhận nuôi.
     Mỗi mục là 1 khối <div class="acc-main" data-muc="…"> trong account.html; muốn thêm mục: thêm khối + 1 dòng vào MUC.
     Đơn được nộp ở adopt-apply.html, lưu bằng AdoptApps (adopt-data.js). BACKEND: GET /api/me/adoption-applications */
  const MUC = { 'don-nhan-nuoi': 'Đơn nhận nuôi', 'cai-dat-chung': 'Cài đặt chung' };
  const mucQS = new URLSearchParams(location.search).get('muc');
  const muc = MUC[mucQS] ? mucQS : '';
  $$('[data-muc]').forEach((box) => { box.hidden = box.dataset.muc !== muc; });
  $$('[data-muc-link]').forEach((a) => {
    if (a.dataset.mucLink !== muc) { a.removeAttribute('aria-current'); return; }
    a.setAttribute('aria-current', 'page');
    const nav = a.parentElement;
    nav.scrollLeft = a.offsetLeft - nav.offsetLeft - 16;   // điện thoại: menu là hàng tab vuốt ngang → cuộn tới tab đang mở
  });
  if (muc) {
    document.title = `${MUC[muc]} – Tài khoản MyPet`;
    $('#acc-crumbs').innerHTML = `<a href="index.html">Trang chủ</a> › <a href="account.html">Tài khoản</a> › <span aria-current="page">${MUC[muc]}</span>`;
  }

  const STEP_IDS = ADOPT_APP_STEPS.map((s) => s.id);   // cho-xem-xet → dang-trao-doi → duoc-chap-nhan → da-hoan-tat
  const appsBox = $('#adopt-apps');

  // 1 thẻ đơn: bé + bên cho nuôi + trạng thái + thanh 4 bước + việc tiếp theo + nút
  function appCard(a) {
    const p = adoptPet(a.petId);
    const poster = ADOPT_POSTERS[p.poster];
    const closed = a.status === ADOPT_APP_CLOSED.id;
    const at = STEP_IDS.indexOf(a.status);
    const url = `adopt-detail.html?id=${p.id}`;
    const canWithdraw = !closed && a.status !== 'da-hoan-tat';
    return `
      <article class="panel app-card${closed ? ' is-closed' : ''}" aria-labelledby="app-${a.id}">
        <div class="app-card__top">
          <span class="app-card__img ph" style="background:${p.bg}" aria-hidden="true">Ảnh</span>
          <div class="app-card__info">
            <h2 id="app-${a.id}"><a href="${url}">${esc(p.name)}</a> <span class="muted">· ${esc(p.kind)} · ${p.age}</span></h2>
            <p class="muted">Gửi tới ${esc(poster.name)} · Nộp ngày ${new Date(a.createdAt).toLocaleDateString('vi-VN')} · Mã đơn ${esc(a.id)}</p>
          </div>
          <span class="app-badge app-badge--${closed ? 'closed' : a.status}">${closed ? ADOPT_APP_CLOSED.label : ADOPT_APP_STEPS[at].label}</span>
        </div>
        ${closed ? `<p class="app-next">${esc(a.closedReason || 'Đơn đã đóng.')}</p>` : `
        <ol class="app-track" aria-label="Tiến trình đơn">
          ${ADOPT_APP_STEPS.map((s, i) => `<li class="${i < at ? 'is-done' : ''}"${i === at ? ' aria-current="step"' : ''}><span>${i + 1}</span>${s.label}</li>`).join('')}
        </ol>
        <p class="app-next"><strong>Tiếp theo:</strong> ${ADOPT_APP_STEPS[at].next}</p>`}
        <div class="app-card__btns">
          <a class="btn btn--outline btn--sm" href="${url}">Xem tin</a>
          ${closed ? '' : '<button type="button" class="btn btn--outline btn--sm" data-app-chat>Nhắn tin</button>'}
          ${canWithdraw ? `<button type="button" class="acc-link acc-link--muted" data-app-withdraw="${a.id}">Rút đơn</button>` : ''}
          ${canWithdraw ? `<button type="button" class="acc-link app-demo" data-app-next="${a.id}">Demo: sang bước tiếp</button>` : ''}
        </div>
      </article>`;
  }
  function paintApps() {
    // Đơn đang chạy lên trước, đơn đã đóng xuống cuối (trong mỗi nhóm: mới nộp lên trước)
    const list = AdoptApps.all().filter((a) => adoptPet(a.petId))
      .sort((x, y) => (x.status === ADOPT_APP_CLOSED.id) - (y.status === ADOPT_APP_CLOSED.id));
    appsBox.innerHTML = list.length ? list.map(appCard).join('') : `
      <div class="empty-state">
        <strong>Bạn chưa nộp đơn nhận nuôi nào</strong>
        <p class="muted">Mỗi tin nhận nuôi ghi rõ chi phí, nhu cầu chăm sóc và điều kiện trước khi bạn nộp đơn.</p>
        <a class="btn btn--primary btn--sm" href="adopt.html">Xem các bé đang chờ nhận nuôi</a>
      </div>`;
  }
  appsBox.addEventListener('click', (e) => {
    const withdraw = e.target.closest('[data-app-withdraw]');
    const next = e.target.closest('[data-app-next]');
    if (e.target.closest('[data-app-chat]')) showToast('Nhắn tin với bên cho nuôi sẽ làm ở giai đoạn sau.');
    if (withdraw) {
      if (!confirm('Rút đơn nhận nuôi này? Bên cho nuôi sẽ được báo là bạn đã rút đơn. Sau này bạn vẫn nộp lại được.')) return;
      // BACKEND: POST /api/adoption-applications/{id}/withdraw
      AdoptApps.update(withdraw.dataset.appWithdraw, { status: ADOPT_APP_CLOSED.id, closedReason: 'Bạn đã rút đơn.', closedAt: new Date().toISOString() });
      paintApps();
      $('#apps-title').focus();   // nút vừa bấm đã mất → đưa con trỏ về tiêu đề mục
      showToast('Đã rút đơn.');
    }
    if (next) {   // chỉ có ở bản demo: giả làm bên cho nuôi chuyển đơn sang bước sau
      const id = next.dataset.appNext;
      const i = STEP_IDS.indexOf(AdoptApps.all().find((a) => a.id === id).status);
      AdoptApps.update(id, { status: STEP_IDS[i + 1] });
      paintApps();
      $(`#app-${id} a`).focus();
      showToast(`Demo: đơn chuyển sang "${ADOPT_APP_STEPS[i + 1].label}".`);
    }
  });
  if (muc === 'don-nhan-nuoi') paintApps();

  /* ---------- 8. CÀI ĐẶT CHUNG (?muc=cai-dat-chung) ----------
     8a. Giao diện: Chế độ màu, Màu chủ đạo, Cỡ chữ (chọn 1, nút đang chọn có aria-pressed="true"), Giảm chuyển động.
     8b. Trang chủ: ẩn / hiện + kéo thả đổi thứ tự khối (bàn phím: phím ↑ ↓ ở tay nắm), chọn 3–5 lối tắt.
     8c. Khôi phục mặc định.
     Bấm là đổi ngay + lưu bằng UIPrefs (assets/js/core/prefs.js) → áp cho mọi trang, mọi tab đang mở.
     BACKEND: lưu theo tài khoản (PATCH /api/me/preferences) để đổi máy vẫn giữ. */
  const uiBox = $('#ui-prefs');
  const motionBox = $('input[name="uiMotion"]', uiBox);
  function paintUIPrefs() {
    const p = UIPrefs.get();
    $$('[data-ui-set]', uiBox).forEach((b) => b.setAttribute('aria-pressed', String(p[b.dataset.uiSet] === b.dataset.val)));
    motionBox.checked = Boolean(p.motion);
  }
  uiBox.addEventListener('click', (e) => {
    const choice = e.target.closest('[data-ui-set]');
    if (!choice) return;
    UIPrefs.set({ [choice.dataset.uiSet]: choice.dataset.val });
    paintUIPrefs();
  });
  motionBox.addEventListener('change', () => {
    UIPrefs.set({ motion: motionBox.checked });
    showToast(motionBox.checked ? 'Đã bật giảm chuyển động.' : 'Đã tắt giảm chuyển động.');
  });
  paintUIPrefs();

  /* 8b. Trang chủ. Danh sách khối + lối tắt: UIPrefs.HOME_BLOCKS / UIPrefs.SHORTCUTS (prefs.js); home.js xếp trang chủ theo đây */
  const homeList = $('#home-blocks');
  const scList = $('#sc-list');
  const scMsg = $('#sc-msg');
  const blockName = (id) => UIPrefs.HOME_BLOCKS.find((b) => b.id === id).label;
  const showSwitch = (attr, on, name) => `
    <label class="switch-row hblock__show"><input type="checkbox" ${attr} aria-label="Hiện khối ${esc(name)} trên trang chủ"${on ? ' checked' : ''}><span>${on ? 'Hiện' : 'Ẩn'}</span></label>`;
  const SPACER = '<span class="hblock__grip hblock__grip--none" aria-hidden="true"></span>';   // dòng cố định: chừa chỗ cho thẳng hàng
  function paintHome() {
    const p = UIPrefs.get();
    homeList.innerHTML = `
      <li class="hblock hblock--fixed">${SPACER}<span class="hblock__name">Banner</span><span class="hblock__note">Luôn ở đầu trang</span></li>
      <li class="hblock hblock--fixed${p.quickOff ? ' is-off' : ''}">${SPACER}<span class="hblock__name">Lối tắt</span>${showSwitch('data-quick', !p.quickOff, 'Lối tắt')}</li>
      ${p.homeOrder.map((id) => {
        const on = !p.homeHidden.includes(id);
        const name = esc(blockName(id));
        return `
      <li class="hblock${on ? '' : ' is-off'}" data-id="${id}">
        <button type="button" class="hblock__grip" aria-label="Đổi chỗ khối ${name}: kéo lên / xuống, hoặc bấm phím mũi tên lên / xuống">${icon('i-grip')}</button>
        <span class="hblock__name">${name}</span>${showSwitch(`data-show="${id}"`, on, blockName(id))}
      </li>`;
      }).join('')}
      <li class="hblock hblock--fixed">${SPACER}<span class="hblock__name">Gia nhập cộng đồng + chân trang</span><span class="hblock__note">Luôn ở cuối</span></li>`;
    $('#sc-count').textContent = `${p.shortcuts.length}/${UIPrefs.SHORTCUT_MAX}`;
    scList.innerHTML = UIPrefs.SHORTCUTS.map((s) => `
      <label class="hsc__chip"><input type="checkbox" value="${s.id}"${p.shortcuts.includes(s.id) ? ' checked' : ''}><span>${icon(s.icon, 'icon icon--sm')}${esc(s.label)}</span></label>`).join('');
  }
  // Lưu thứ tự đang thấy trên màn hình + báo cho trình đọc màn hình
  function saveOrder(id) {
    const order = $$('li[data-id]', homeList).map((li) => li.dataset.id);
    UIPrefs.set({ homeOrder: order });
    $('#home-live').textContent = `Khối ${blockName(id)} đang ở vị trí ${order.indexOf(id) + 1} trên ${order.length}.`;
  }
  /* KÉO THẢ đổi thứ tự (người dùng yêu cầu, thay cho nút ↑ ↓):
     - Chuột: bấm giữ ở bất kỳ đâu trên dòng (trừ công tắc) rồi kéo lên / xuống.
     - Màn hình cảm ứng: kéo ở tay nắm 6 chấm (vuốt chỗ khác trên dòng vẫn cuộn trang bình thường).
     - Bàn phím: Tab tới tay nắm, bấm phím ↑ ↓.
     Chỉ đổi chỗ giữa 5 khối, không vượt qua Banner / Lối tắt / Gia nhập cộng đồng.
     Khi đổi chỗ thì DỜI DÒNG BÊN CẠNH chứ không dời dòng đang kéo → dòng đang kéo không bị gỡ khỏi trang, vẫn bám theo chuột. */
  let drag = null;
  homeList.addEventListener('pointerdown', (e) => {
    const li = e.target.closest('li[data-id]');
    if (!li || e.button !== 0 || e.target.closest('.hblock__show')) return;     // bấm công tắc Hiện / Ẩn: không kéo
    if (e.pointerType !== 'mouse' && !e.target.closest('.hblock__grip')) return;
    e.preventDefault();                                   // không bôi đen chữ khi kéo
    drag = { li, startY: e.clientY, moved: false };
    try { homeList.setPointerCapture(e.pointerId); } catch (err) { /* con trỏ đã nhả: bỏ qua */ }   // chuột ra khỏi danh sách vẫn kéo tiếp được
  });
  homeList.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const { li } = drag;
    if (!drag.moved) {
      if (Math.abs(e.clientY - drag.startY) < 4) return;   // rung tay nhẹ: chưa tính là kéo
      drag.moved = true;
      li.classList.add('is-dragging');
      homeList.classList.add('is-sorting');
    }
    // Chuột đi quá nửa dòng bên dưới / bên trên → dòng đó nhảy sang phía bên kia dòng đang kéo
    let next = li.nextElementSibling;
    while (next && next.dataset.id && e.clientY > next.getBoundingClientRect().top + next.offsetHeight / 2) {
      li.before(next);
      drag.startY += next.offsetHeight;
      next = li.nextElementSibling;
    }
    let prev = li.previousElementSibling;
    while (prev && prev.dataset.id && e.clientY < prev.getBoundingClientRect().top + prev.offsetHeight / 2) {
      li.after(prev);
      drag.startY -= prev.offsetHeight;
      prev = li.previousElementSibling;
    }
    li.style.transform = `translateY(${e.clientY - drag.startY}px)`;   // dòng đang kéo bám theo chuột
  });
  function endDrag() {
    if (!drag) return;
    const { li, moved } = drag;
    drag = null;
    if (!moved) return;
    li.classList.remove('is-dragging');
    li.style.transform = '';
    homeList.classList.remove('is-sorting');
    saveOrder(li.dataset.id);
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => homeList.addEventListener(t, endDrag));
  // Bàn phím: tay nắm + phím ↑ ↓ (dời dòng bên cạnh → con trỏ vẫn ở tay nắm, bấm tiếp được)
  homeList.addEventListener('keydown', (e) => {
    const grip = e.target.closest('.hblock__grip');
    if (!grip || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const li = grip.closest('li');
    const other = e.key === 'ArrowUp' ? li.previousElementSibling : li.nextElementSibling;
    if (!other || !other.dataset.id) return;   // đã ở đầu / cuối 5 khối
    if (e.key === 'ArrowUp') li.after(other); else li.before(other);
    saveOrder(li.dataset.id);
  });
  // Công tắc Hiện / Ẩn (khối giữa trang + thanh Lối tắt). Chỉ sửa đúng dòng đó, không vẽ lại cả danh sách
  homeList.addEventListener('change', (e) => {
    const box = e.target;
    const on = box.checked;
    if (box.matches('[data-quick]')) UIPrefs.set({ quickOff: !on });
    else if (box.dataset.show) {
      const hidden = UIPrefs.get().homeHidden.filter((x) => x !== box.dataset.show);
      UIPrefs.set({ homeHidden: on ? hidden : [...hidden, box.dataset.show] });
    } else return;
    box.closest('.hblock').classList.toggle('is-off', !on);
    box.nextElementSibling.textContent = on ? 'Hiện' : 'Ẩn';
  });
  // Lối tắt: giữ trong khoảng 3–5 mục; chọn quá / bỏ quá thì trả ô vừa bấm về như cũ và báo lý do
  scList.addEventListener('change', (e) => {
    const picked = $$('input:checked', scList).map((i) => i.value);
    const { SHORTCUT_MIN: min, SHORTCUT_MAX: max } = UIPrefs;
    if (picked.length > max || picked.length < min) {
      e.target.checked = !e.target.checked;
      scMsg.textContent = picked.length > max ? `Tối đa ${max} lối tắt: bỏ chọn một mục trước khi chọn mục mới.` : `Cần ít nhất ${min} lối tắt.`;
      return;
    }
    scMsg.textContent = '';
    UIPrefs.set({ shortcuts: picked });
    $('#sc-count').textContent = `${picked.length}/${max}`;
  });
  paintHome();
  // Link "Tùy chỉnh trang chủ" ở trang chủ → cuộn thẳng tới khung Trang chủ
  if (muc === 'cai-dat-chung' && location.hash === '#trang-chu') $('#trang-chu').scrollIntoView();

  /* 8c. Khôi phục mặc định: xóa hết cài đặt giao diện + trang chủ + kiểu xem danh sách (hỏi lại trước) */
  $('#ui-reset').addEventListener('click', () => {
    if (!confirm('Khôi phục cài đặt mặc định?\nChế độ màu, màu chủ đạo, cỡ chữ, chuyển động, bố cục trang chủ và kiểu xem danh sách sẽ về như ban đầu.')) return;
    UIPrefs.reset();
    paintUIPrefs();
    paintHome();
    scMsg.textContent = '';
    showToast('Đã khôi phục cài đặt mặc định.');
  });
  window.addEventListener('storage', (e) => { if (e.key === 'mypet_ui') { paintUIPrefs(); paintHome(); } });   // đổi ở tab khác
}
