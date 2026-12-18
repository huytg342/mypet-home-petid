/* =========================================================
   NHẬN NUÔI – phía người xin nhận nuôi
   adopt.html (danh sách) · adopt-detail.html (chi tiết 1 bé) · adopt-apply.html (form 3 bước)
   Nạp sau: data.js → layout.js (Account, $, $$, esc, icon, showToast) → adopt-data.js
   Mỗi phần chỉ chạy khi trang có <main data-adopt="list | detail | apply">.
   1. Dùng chung   2. Danh sách   3. Chi tiết   4. Form nộp đơn
   ========================================================= */

/* ---------- 1. DÙNG CHUNG ---------- */
const ADOPT_PAGE = $('#main').dataset.adopt;
const AQS = new URLSearchParams(location.search);

const aStatus = (p) => ADOPT_PET_STATUS[p.status];
const aBadge = (p, extra = '') => `<span class="ast ast--${aStatus(p).cls} ${extra}">${aStatus(p).short}</span>`;
const aArea = (p) => `${p.ward.replace(/^Phường /, '')}, ${p.province}`;   // "Phường Cầu Giấy" + "Hà Nội" → "Cầu Giấy, Hà Nội"
const detailUrl = (p) => `adopt-detail.html?id=${p.id}`;
const applyUrl = (p) => `adopt-apply.html?id=${p.id}`;
const loginUrl = (next) => `login.html?next=${encodeURIComponent(next)}`;   // đăng nhập xong quay lại đúng trang
const vnDay = (iso) => new Date(iso).toLocaleDateString('vi-VN');           // → 17/12/2026

// Thẻ 1 bé trong danh sách
function aCard(p) {
  const ticks = [p.vaccinated && 'Đã tiêm', p.neutered && 'Đã triệt sản', p.petid && 'Có PetID'].filter(Boolean);
  return `
    <a class="acard" href="${detailUrl(p)}">
      <span class="acard__img ph" style="background:${p.bg}">Ảnh ${esc(p.name)}${aBadge(p)}</span>
      <span class="acard__body">
        <strong class="acard__name">${esc(p.name)}</strong>
        <span class="acard__meta">${esc(p.kind)} · ${p.sex} · ${p.age}</span>
        <span class="acard__meta">${icon('i-pin', 'icon icon--xs')}${esc(aArea(p))}</span>
        ${ticks.length ? `<span class="acard__ticks">${ticks.map((t) => `<span>✓ ${t}</span>`).join('')}</span>` : ''}
        <span class="acard__cost">≈ ${p.monthlyTotal}/tháng · ${p.fee ? `Phí hỗ trợ ${adoptMoney(p.fee)}` : 'Không phí hỗ trợ'}</span>
      </span>
    </a>`;
}

/* ---------- 2. DANH SÁCH (adopt.html) ----------
   Mặc định chỉ hiện bé "Sẵn sàng tìm chủ"; tick ô "Hiện cả…" để xem bé đang điều trị / đã có chủ.
   Loài + khu vực ghi lên link (?loai=meo&khu-vuc=Hà Nội) để gửi link cho người khác vẫn giữ bộ lọc. */
if (ADOPT_PAGE === 'list') {
  const panel = $('#f-panel');
  const areaSel = $('#f-area');
  const state = { species: 'all', area: '', allStatus: false };
  if (['cho', 'meo', 'khac'].includes(AQS.get('loai'))) state.species = AQS.get('loai');
  if ([...areaSel.options].some((o) => o.value && o.value === AQS.get('khu-vuc'))) state.area = AQS.get('khu-vuc');
  areaSel.value = state.area;

  const checked = (name) => $$(`input[name="${name}"]:checked`, panel).map((i) => i.value);
  const ageGroup = (months) => (months < 12 ? 'non' : months <= 84 ? 'lon' : 'gia');
  function matches(p) {
    if (!state.allStatus && p.status !== 'san-sang') return false;
    if (state.species !== 'all' && p.species !== state.species) return false;
    if (state.area && p.province !== state.area) return false;
    const ages = checked('age');
    if (ages.length && !ages.includes(ageGroup(p.ageMonths))) return false;
    const sexes = checked('sex');
    if (sexes.length && !sexes.includes(p.sex)) return false;
    if (checked('health').some((k) => !p[k])) return false;              // vaccinated / neutered / petid
    if (checked('fit').some((k) => p.temper[k] !== 'co')) return false;  // kids / dogs / cats
    if (checked('fee').length && p.fee) return false;
    return true;
  }

  function paint() {
    const list = ADOPT_PETS.filter(matches);
    $('#a-grid').innerHTML = list.length ? list.map(aCard).join('') : `
      <div class="empty-state">
        <strong>Chưa có bé phù hợp</strong>
        <p class="muted">Thử bỏ bớt bộ lọc hoặc chọn khu vực khác.</p>
        <button type="button" class="btn btn--outline btn--sm" data-clear>Xóa bộ lọc</button>
      </div>`;
    $('#a-count').textContent = `${list.length} bé${state.allStatus ? '' : ' đang sẵn sàng tìm chủ'}`;
    const extra = $$('input:checked', panel).length;   // số ô đang tick trong "Bộ lọc"
    $('#f-count').hidden = !extra;
    $('#f-count').textContent = extra;
    $('#f-clear').hidden = !(extra || state.species !== 'all' || state.area || state.allStatus);
    $$('#f-species .seg__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.species === state.species)));
    const qs = new URLSearchParams();
    if (state.species !== 'all') qs.set('loai', state.species);
    if (state.area) qs.set('khu-vuc', state.area);
    try { history.replaceState(null, '', qs.toString() ? `?${qs}` : location.pathname); } catch (e) { /* file:// có thể chặn: bỏ qua */ }
  }

  $('#f-species').addEventListener('click', (e) => {
    const b = e.target.closest('[data-species]');
    if (!b) return;
    state.species = b.dataset.species;
    paint();
  });
  areaSel.addEventListener('change', () => { state.area = areaSel.value; paint(); });
  $('#f-all-status').addEventListener('change', (e) => { state.allStatus = e.target.checked; paint(); });
  panel.addEventListener('change', paint);
  $('#f-more').addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    $('#f-more').setAttribute('aria-expanded', String(!panel.hidden));
  });
  function clearAll() {
    Object.assign(state, { species: 'all', area: '', allStatus: false });
    areaSel.value = '';
    $('#f-all-status').checked = false;
    $$('input', panel).forEach((i) => { i.checked = false; });
    paint();
    $('#f-species .seg__btn').focus();   // nút Xóa vừa ẩn → đưa con trỏ về đầu bộ lọc
  }
  $('#f-clear').addEventListener('click', clearAll);
  $('#a-grid').addEventListener('click', (e) => { if (e.target.closest('[data-clear]')) clearAll(); });
  layoutToggle($('#a-view'), $('#a-grid'), 'nhan-nuoi');   // nút Lưới / Hàng dọc cạnh số kết quả (layout.js)
  paint();
}

/* ---------- 3. CHI TIẾT 1 BÉ (adopt-detail.html?id=…) ---------- */
if (ADOPT_PAGE === 'detail') {
  const p = adoptPet(AQS.get('id'));
  if (!p) {
    $('#d-missing').hidden = false;
    $('#d-crumb').textContent = 'Không tìm thấy';
  } else {
    const st = aStatus(p);
    const poster = ADOPT_POSTERS[p.poster];
    const mine = AdoptApps.activeFor(p.id);
    document.title = `Nhận nuôi ${p.name} – MyPet`;
    $('#d-crumb').textContent = p.name;
    $('#d-page').hidden = false;

    // Nút nộp đơn – 4 trường hợp: bé chưa sẵn sàng · đã nộp rồi · chưa đăng nhập · nộp được
    const cta = (() => {
      if (p.status !== 'san-sang') return {
        btn: '<button type="button" class="btn btn--primary btn--block" disabled>Nộp đơn nhận nuôi</button>',
        note: `${esc(p.name)} ${p.status === 'da-co-chu' ? 'đã có chủ mới.' : 'đang điều trị, bên cho nuôi chưa nhận đơn.'} <a href="adopt.html">Xem các bé khác →</a>`
      };
      if (mine) return {
        btn: '<a class="btn btn--primary btn--block" href="account.html?muc=don-nhan-nuoi">Xem đơn của bạn</a>',
        note: `Bạn đã nộp đơn cho ${esc(p.name)} ngày ${vnDay(mine.createdAt)}.`
      };
      if (!Account.loggedIn()) return {
        btn: `<a class="btn btn--primary btn--block" href="${loginUrl(applyUrl(p))}">Nộp đơn nhận nuôi</a>`,
        note: 'Cần đăng nhập bằng số điện thoại đã xác minh.'
      };
      return { btn: `<a class="btn btn--primary btn--block" href="${applyUrl(p)}">Nộp đơn nhận nuôi</a>`, note: '' };
    })();
    const applicants = p.applicants + (mine ? 1 : 0);

    $('#d-title').textContent = `Nhận nuôi ${p.name}`;   // tiêu đề trang cho trình đọc màn hình (tên hiện to nằm trong tab Tổng quan)

    // Ảnh: 1 ảnh lớn (nhãn trạng thái ở góc → tab nào cũng thấy) + 3 ảnh nhỏ + video.
    // Bản demo là ô giữ chỗ; bản thật bấm ảnh nhỏ → đổi ảnh lớn.
    $('#d-gallery').innerHTML = `
      <div class="agallery__main ph" style="background:${p.bg}">Ảnh ${esc(p.name)}<span class="ast ast--${st.cls} ast--lg">${st.label}</span></div>
      <div class="agallery__thumbs">${['Ảnh 2', 'Ảnh 3', 'Ảnh 4', '▶ Video'].map((t) => `<span class="ph" style="background:${p.bg}">${t}</span>`).join('')}</div>`;

    // Nội dung 6 tab (id khớp với tp-… trong adopt-detail.html)
    const fit = (k) => ADOPT_TEMPER[p.temper[k]];
    const TABS = {
      'tong-quan': `
        <h2 class="ainfo__name">${esc(p.name)}</h2>
        <p class="ainfo__kind">${esc(p.kind)} · ${p.sex} · ${p.age} · ${p.weight}</p>
        <p class="ainfo__area">${icon('i-pin', 'icon icon--sm')}${esc(aArea(p))}</p>
        <ul class="ainfo__ticks">
          <li class="${p.vaccinated ? 'is-ok' : ''}">${p.vaccinated ? '✓ Đã tiêm phòng' : '○ Chưa tiêm phòng'}</li>
          <li class="${p.neutered ? 'is-ok' : ''}">${p.neutered ? '✓ Đã triệt sản' : '○ Chưa triệt sản'}</li>
          <li class="${p.petid ? 'is-ok' : ''}">${p.petid ? '✓ Có PetID: sổ tiêm chuyển theo bé' : '○ Chưa có PetID: chủ mới tạo sau khi đón bé'}</li>
        </ul>
        <div class="poster">
          <span class="poster__logo" aria-hidden="true">${icon('i-paw')}</span>
          <span class="poster__text">
            <span class="muted">Đăng bởi · ${poster.kind}</span>
            <strong>${esc(poster.name)}${poster.verified ? ' <span class="a-ok">✓ Đã xác minh</span>' : ''}</strong>
            ${poster.rehomed ? `<span class="muted">${poster.rehomed} bé đã tìm được chủ</span>` : ''}
          </span>
        </div>`,
      'chi-phi': `
        <table class="cost">
          <tbody>${p.monthly.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${v}</td></tr>`).join('')}</tbody>
          <tfoot><tr><th scope="row">Tổng khoảng</th><td>${p.monthlyTotal} / tháng</td></tr></tfoot>
        </table>
        <p class="know__note">Chưa gồm chi phí khám chữa khi bé ốm.</p>`,
      'y-te': `
        <ul class="know__list">${p.medical.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>
        <p class="fee"><strong>${p.fee ? `Phí hỗ trợ đề xuất: ${adoptMoney(p.fee)}` : 'Không có phí hỗ trợ'}</strong>${p.fee ? `<span>Gồm: ${esc(p.feeNote)}</span>` : ''}</p>
        ${p.fee ? '<p class="know__note">Hai bên tự thỏa thuận khi trao đổi; MyPet không thu hộ khoản này. Nên nhận biên nhận khi thanh toán.</p>' : ''}`,
      've-sinh': `
        <dl class="know__dl">
          <dt>Rụng lông</dt><dd><span class="dots" aria-hidden="true">${'●'.repeat(p.care.shed)}${'○'.repeat(3 - p.care.shed)}</span> ${ADOPT_SHED[p.care.shed]}</dd>
          <dt>Chải lông / tắm</dt><dd>${esc(p.care.groom)}</dd>
          <dt>Đi vệ sinh</dt><dd>${esc(p.care.toilet)}</dd>
          <dt>Vận động</dt><dd>${esc(p.care.move)}</dd>
        </dl>`,
      'tinh-cach': `
        <p>${esc(p.temper.note)}</p>
        <dl class="know__dl">
          <dt>Hợp trẻ nhỏ</dt><dd>${fit('kids')}</dd>
          <dt>Hợp mèo khác</dt><dd>${fit('cats')}</dd>
          <dt>Hợp chó khác</dt><dd>${fit('dogs')}</dd>
          <dt>Ăn uống / thuốc riêng</dt><dd>${esc(p.temper.diet)}</dd>
        </dl>`,
      'cau-chuyen': `<p class="astory">${esc(p.story)}</p>`
    };
    Object.entries(TABS).forEach(([k, html]) => { $(`#tp-${k}`).innerHTML = html; });

    // Khối cố định dưới các tab: nút nộp đơn + Lưu + Chia sẻ + số người đã nộp
    $('#d-dock').innerHTML = `
      <div class="adock__row">
        ${cta.btn}
        <button type="button" class="a-act" id="d-save" aria-pressed="false">${icon('i-heart', 'icon icon--sm')}<span>Lưu</span></button>
        <button type="button" class="a-act" id="d-share">Chia sẻ</button>
      </div>
      <p class="muted">${applicants ? `${applicants} người đã nộp đơn` : 'Chưa có ai nộp đơn'}</p>
      ${cta.note ? `<p class="muted">${cta.note}</p>` : ''}`;

    // Đổi tab: bấm chuột, hoặc phím ← → / Home / End khi đang đứng ở hàng tab
    const tabBar = $('.atabs');
    const tabs = $$('[role="tab"]', tabBar);
    // Hàng tab hẹp hơn 6 tab (laptop nhỏ, điện thoại): mờ mép bên còn tab khuất để người xem biết còn tab
    const paintEdges = () => {
      tabBar.classList.toggle('fade-l', tabBar.scrollLeft > 2);
      tabBar.classList.toggle('fade-r', tabBar.scrollLeft + tabBar.clientWidth < tabBar.scrollWidth - 2);
    };
    tabBar.addEventListener('scroll', paintEdges);
    window.addEventListener('resize', paintEdges);
    paintEdges();
    function selectTab(tab, focus) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        $(`#${t.getAttribute('aria-controls')}`).classList.toggle('is-on', on);
      });
      if (focus) tab.focus({ preventScroll: true });
      // Cuộn hàng tab (chỉ ngang, trang không nhảy) để tab vừa chọn và 1 phần tab kế bên hiện rõ
      const left = tab.offsetLeft - tabBar.offsetLeft;
      const right = left + tab.offsetWidth;
      if (left < tabBar.scrollLeft + 40) tabBar.scrollLeft = left - 40;
      else if (right > tabBar.scrollLeft + tabBar.clientWidth - 40) tabBar.scrollLeft = right - tabBar.clientWidth + 40;
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => selectTab(t));
      t.addEventListener('keydown', (e) => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        selectTab(tabs[(to + tabs.length) % tabs.length], true);
      });
    });

    // Điện thoại: thanh nút dính đáy màn hình (CSS chỉ hiện ở ≤ 760px)
    const bar = $('#d-cta-bar');
    bar.innerHTML = `<span class="cta-bar__name"><strong>${esc(p.name)}</strong>${aBadge(p)}</span>${cta.btn}`;
    bar.hidden = false;
    document.body.classList.add('has-cta-bar');

    // Lưu tin (demo: nhớ trong trình duyệt) + Chia sẻ (sao chép link)
    const SAVED = 'mypet_adopt_saved';
    const getSaved = () => { try { return JSON.parse(localStorage.getItem(SAVED)) || []; } catch (e) { return []; } };
    const saveBtn = $('#d-save');
    const paintSave = () => {
      const on = getSaved().includes(p.id);
      saveBtn.setAttribute('aria-pressed', String(on));
      $('span', saveBtn).textContent = on ? 'Đã lưu' : 'Lưu';
    };
    saveBtn.addEventListener('click', () => {
      const list = getSaved();
      const on = !list.includes(p.id);
      try { localStorage.setItem(SAVED, JSON.stringify(on ? [...list, p.id] : list.filter((x) => x !== p.id))); } catch (e) { /* bỏ qua */ }
      paintSave();
      showToast(on ? `Đã lưu tin của ${p.name}.` : 'Đã bỏ lưu.');
    });
    paintSave();
    $('#d-share').addEventListener('click', () => {
      (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject())
        .then(() => showToast('Đã sao chép link tin này.'))
        .catch(() => showToast('Không sao chép được, bạn copy link trên thanh địa chỉ nhé.'));
    });
  }
}

/* ---------- 4. FORM NỘP ĐƠN (adopt-apply.html?id=…) ---------- */
if (ADOPT_PAGE === 'apply') {
  const p = adoptPet(AQS.get('id'));
  const gate = $('#ap-gate');
  const showGate = (html) => { gate.innerHTML = html; gate.hidden = false; };
  const mine = p && AdoptApps.activeFor(p.id);
  if (p) {
    $('#ap-crumb-pet').textContent = p.name;
    $('#ap-crumb-pet').href = detailUrl(p);
    document.title = `Nộp đơn nhận nuôi ${p.name} – MyPet`;
  } else {
    $('#ap-crumb-pet').textContent = 'Không tìm thấy';
  }

  if (!p) {
    showGate(`<h1 class="a-h2">Không tìm thấy bé này</h1><p>Tin có thể đã bị gỡ hoặc đường link bị sai.</p>
      <a class="btn btn--primary btn--sm" href="adopt.html">Xem các bé đang chờ nhận nuôi</a>`);
  } else if (!Account.loggedIn()) {
    showGate(`<h1 class="a-h2">Đăng nhập để nộp đơn nhận nuôi ${esc(p.name)}</h1>
      <p>Bên cho nuôi cần liên hệ được với bạn, nên MyPet chỉ nhận đơn từ tài khoản có số điện thoại đã xác minh.</p>
      <a class="btn btn--primary btn--sm" href="${loginUrl(applyUrl(p))}">Đăng nhập</a>
      <p class="muted">Bản demo: nhập số điện thoại đúng định dạng và mật khẩu bất kỳ, xong sẽ quay lại trang này.</p>`);
  } else if (p.status !== 'san-sang') {
    showGate(`<h1 class="a-h2">${esc(p.name)} chưa nhận đơn</h1><p>Trạng thái hiện tại: <strong>${aStatus(p).label}</strong>.</p>
      <a class="btn btn--primary btn--sm" href="adopt.html">Xem các bé khác</a>`);
  } else if (mine) {
    showGate(`<h1 class="a-h2">Bạn đã nộp đơn cho ${esc(p.name)}</h1><p>Nộp ngày ${vnDay(mine.createdAt)}, mã đơn ${esc(mine.id)}. Mỗi bé chỉ cần 1 đơn.</p>
      <a class="btn btn--primary btn--sm" href="account.html?muc=don-nhan-nuoi">Xem đơn của bạn</a>`);
  } else {
    setupApply(p);
  }
}

function setupApply(p) {
  const form = $('#ap-form');
  const steps = $$('.rstep', form);
  const poster = ADOPT_POSTERS[p.poster];
  let current = 0;
  let media = [];   // tên các file ảnh / video đã chọn

  $('#ap-page').hidden = false;
  $('#ap-title').textContent = `Nộp đơn nhận nuôi ${p.name}`;

  /* 4a. Cột phải: thẻ bé + điều kiện bắt buộc (dính bên phải khi cuộn) */
  $('#ap-pet').innerHTML = `
    <span class="preview__img ph" style="background:${p.bg}">Ảnh ${esc(p.name)}${aBadge(p)}</span>
    <h2 class="preview__name">${esc(p.name)}</h2>
    <p class="muted">${esc(p.kind)} · ${p.sex} · ${p.age} · ${esc(aArea(p))}</p>
    <div class="req-mini"><strong>Điều kiện bắt buộc</strong><ul>${p.reqs.map((r) => `<li>${esc(REQ[r].text)}</li>`).join('')}</ul></div>
    <dl>
      <dt>Chi phí</dt><dd>≈ ${p.monthlyTotal} / tháng</dd>
      <dt>Phí hỗ trợ</dt><dd>${p.fee ? `${adoptMoney(p.fee)} (hai bên thỏa thuận)` : 'Không có'}</dd>
      <dt>Đăng bởi</dt><dd>${esc(poster.name)}</dd>
    </dl>
    <a class="a-link" href="${detailUrl(p)}">Xem lại tin của ${esc(p.name)} →</a>`;

  /* 4b. Phần riêng theo từng bé */
  $('#sc-list').innerHTML = p.reqs.map((r) => `<label class="check check--a"><input type="checkbox" name="req-${r}"><span>${esc(REQ[r].self)}</span></label>`).join('');
  $('#ap-cost-hint').textContent = `(chi phí của ${p.name} ≈ ${p.monthlyTotal})`;
  $('#ap-safety-q').textContent = {
    meo: 'Ban công / cửa sổ có lưới an toàn',
    cho: 'Cổng / sân rào kín, bé không bị thả rông',
    khac: 'Chuồng / lồng chắc chắn, an toàn cho bé'
  }[p.species];
  $('#ap-neuter').hidden = p.neutered;   // bé đã triệt sản thì không cần cam kết này
  $('#ap-poster').textContent = poster.name;
  $('#ap-fee-note').innerHTML = `${icon('i-shield', 'icon icon--sm')}<span>${p.fee
    ? `Phí hỗ trợ của ${esc(p.name)}: <strong>${adoptMoney(p.fee)}</strong> (bên cho nuôi đề xuất, gồm ${esc(p.feeNote)}). Hai bên tự thỏa thuận khi trao đổi, MyPet không thu hộ. Nên nhận biên nhận khi thanh toán.`
    : `${esc(p.name)} không có phí hỗ trợ.`}</span>`;
  const withId = ADOPT_MY_PETS.filter((x) => x.petid);
  $('#ap-petids').innerHTML = withId.map((x) => `<label class="opt"><input type="checkbox" name="petids" value="${x.id}"><span>${esc(x.name)} · ${esc(x.info)}</span></label>`).join('');
  $('#ap-petid-wrap').hidden = !withId.length;

  // Điền sẵn từ hồ sơ người dùng (account.html)
  const me = Account.get();
  const pre = { fullName: me.ownerName, birthYear: (me.ownerBirthday || '').slice(0, 4), phone: me.ownerPhone, province: me.ownerProvince, ward: me.ownerWard };
  let filled = 0;
  Object.entries(pre).forEach(([k, v]) => { if (v) { form.elements[k].value = v; filled += 1; } });
  $('#ap-prefill').hidden = !filled;

  // Đi thuê → hiện thêm ô "Chủ nhà / ban quản lý đã đồng ý"
  $$('input[name="owner"]', form).forEach((r) => r.addEventListener('change', () => {
    $('#ap-landlord').hidden = form.elements.owner.value !== 'Đi thuê';
  }));

  // Ảnh / video góc nuôi: tối đa 3; bản demo chỉ hiện tên file. BACKEND: tải lên kho ảnh khi gửi đơn.
  $('#ap-media').addEventListener('change', (e) => {
    const files = [...e.target.files];
    if (files.length > 3) showToast('Chỉ nhận tối đa 3 ảnh / video, đã lấy 3 file đầu.');
    media = files.slice(0, 3).map((f) => f.name);
    $('#ap-media-list').innerHTML = media.map((n) => `<li>${esc(n)}</li>`).join('');
  });

  /* 4c. Kiểm tra từng câu hỏi (.q). Câu có data-msg là bắt buộc:
     radio → chọn 1 · checkbox → tick HẾT (điều kiện bắt buộc, cam kết) · ô chữ → không trống + data-check / data-min */
  $$('.q', form).forEach((q, i) => {
    const err = $(':scope > .f-err', q);
    if (!err) return;
    err.id = `ap-err-${i}`;
    $$('input, textarea, select', q).forEach((el) => el.setAttribute('aria-describedby', err.id));
  });
  const CHECKS = {
    phone: (v) => /^0\d{9}$/.test(v.replace(/[\s.-]/g, '').replace(/^\+84/, '0')),
    year: (v) => /^\d{4}$/.test(v) && Number(v) >= 1920 && Number(v) <= new Date().getFullYear()
  };
  function qError(q) {
    if (!q.dataset.msg || q.closest('[hidden]')) return '';   // câu không bắt buộc / đang ẩn
    const fields = $$('input, textarea, select', q);
    const radios = fields.filter((f) => f.type === 'radio');
    const boxes = fields.filter((f) => f.type === 'checkbox');
    if (radios.length) return radios.some((r) => r.checked) ? '' : q.dataset.msg;
    if (boxes.length) return boxes.every((b) => b.checked) ? '' : q.dataset.msg;
    const v = fields[0].value.trim();
    if (!v) return q.dataset.msg;
    if (q.dataset.check && !CHECKS[q.dataset.check](v)) return q.dataset.bad;
    if (q.dataset.min && v.length < Number(q.dataset.min)) return q.dataset.bad;
    return '';
  }
  function showQ(q, msg) {
    const err = $(':scope > .f-err', q);
    if (err) err.textContent = msg;
    q.classList.toggle('has-err', !!msg);
    $$('input, textarea, select', q).forEach((el) => el.setAttribute('aria-invalid', msg ? 'true' : 'false'));
  }
  function stepOk() {
    let first = null;
    $$('.q', steps[current]).forEach((q) => {
      const msg = qError(q);
      showQ(q, msg);
      if (msg && !first) first = q;
    });
    if (first) ($('input:not(:checked), textarea', first) || $('input', first)).focus();
    return !first;
  }
  // Sửa xong ô đang báo lỗi → lỗi tự biến mất
  const recheck = (e) => { const q = e.target.closest('.q'); if (q && q.classList.contains('has-err')) showQ(q, qError(q)); };
  form.addEventListener('input', recheck);
  form.addEventListener('change', recheck);

  /* 4d. Chuyển bước */
  function showStep(i, focus = true) {
    current = i;
    steps.forEach((s, n) => { s.hidden = n !== i; });
    $$('#ap-stepper li').forEach((li, n) => {
      li.classList.toggle('is-done', n < i);
      if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('#ap-back').hidden = i === 0;
    $('#ap-next').hidden = i === steps.length - 1;
    $('#ap-submit').hidden = i !== steps.length - 1;
    if (i === steps.length - 1) paintSummary();
    if (focus) {
      const legend = $(':scope > legend', steps[i]);
      legend.tabIndex = -1;
      legend.focus();   // trình đọc màn hình đọc tên bước mới; trang cuộn tới đầu bước
    }
  }
  const next = () => { if (stepOk()) showStep(current + 1); };
  $('#ap-next').addEventListener('click', next);
  $('#ap-back').addEventListener('click', () => showStep(current - 1));

  // Bước cuối (Cam kết & gửi): tóm tắt để người xin xem lại trước khi gửi
  const val = (k) => (form.elements[k] ? String(form.elements[k].value || '').trim() : '');
  function paintSummary() {
    const rows = [
      ['Họ tên', `${val('fullName')} · sinh năm ${val('birthYear')}`],
      ['Liên hệ', `${val('phone')} · ${val('ward')}, ${val('province')}`],
      ['Công việc', val('job')],
      ['Chi mỗi tháng', val('budget')],
      ['Khi bé ốm', val('vetBudget')],
      ['Chỗ ở', `${val('home')} · ${val('owner')}${val('owner') === 'Đi thuê' ? ' (chủ nhà đã đồng ý)' : ''}`],
      ['An toàn', `${$('#ap-safety-q').textContent}: ${val('safety')}`],
      ['Ở nhà một mình', val('alone')],
      ['Khi vắng nhà', val('away')],
      ['Ảnh / video', media.length ? `${media.length} file` : 'Chưa gửi'],
      ['PetID đính kèm', $$('input[name="petids"]:checked', form).map((i) => ADOPT_MY_PETS.find((x) => x.id === i.value).name).join(', ') || 'Không']
    ];
    $('#ap-summary').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v || '—')}</dd>`).join('');
  }
  // Phần PetID (không bắt buộc) nằm cùng bước với bản tóm tắt → tick / bỏ tick thì vẽ lại tóm tắt
  form.addEventListener('change', () => { if (current === steps.length - 1) paintSummary(); });

  /* 4e. Gửi đơn */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (current !== steps.length - 1) { next(); return; }   // nhấn Enter ở bước 1–2 = bấm Tiếp tục
    if (!stepOk()) return;
    const answers = {};
    ['fullName', 'birthYear', 'phone', 'province', 'ward', 'job', 'budget', 'vetBudget', 'home', 'owner', 'safety',
      'alone', 'away', 'behavior', 'experience', 'pastPets', 'social', 'message'].forEach((k) => { answers[k] = val(k); });
    answers.petids = $$('input[name="petids"]:checked', form).map((i) => i.value);
    answers.media = media;
    const app = {
      id: `NN-${Date.now().toString(36).slice(-6).toUpperCase()}`,
      petId: p.id, status: 'cho-xem-xet', createdAt: new Date().toISOString(), answers
    };
    // BACKEND: POST /api/adoptions/{petId}/applications (kèm ảnh / video) → báo cho bên cho nuôi
    AdoptApps.add(app);

    form.hidden = true;
    const done = $('#ap-done');
    done.innerHTML = `
      <span class="done-icon">${icon('i-check', 'icon icon--lg')}</span>
      <h1 id="ap-done-title">Đã gửi đơn nhận nuôi ${esc(p.name)}</h1>
      <p>Mã đơn <strong>${app.id}</strong> · Trạng thái: <span class="st-pill">${ADOPT_APP_STEPS[0].label}</span></p>
      <p>${esc(poster.name)} sẽ đọc đơn và liên hệ bạn qua số ${esc(answers.phone)}. Bạn theo dõi trạng thái đơn trong trang Tài khoản.</p>
      <div class="btn-row">
        <a class="btn btn--primary" href="account.html?muc=don-nhan-nuoi">Xem đơn của tôi</a>
        <a class="btn btn--outline" href="adopt.html">Xem thêm bé khác</a>
      </div>`;
    done.hidden = false;
    done.focus();
  });

  showStep(0, false);
}
