/* =========================================================
   MYPET – CÀI ĐẶT GIAO DIỆN (prefs.js)
   Nạp ĐẦU TIÊN trong <head> của mọi trang, TRƯỚC file CSS:
     <script src="assets/js/core/prefs.js"></script>
   → trang hiện đúng màu ngay từ đầu, không bị nháy trắng rồi mới tối.

   Lưu trong trình duyệt: localStorage 'mypet_ui' = {
     theme:  'sang' | 'toi' | 'may'   ("Theo máy": theo chế độ sáng / tối của điện thoại, máy tính)
     font:   'nho' | 'vua' | 'lon'
     motion: true = giảm chuyển động (tắt hiệu ứng trượt, mờ dần, banner tự chạy)
     accent: 'xanh' | 'bien' | 'tim' | 'hong'   (màu chủ đạo: nút, link, mục đang chọn)
     homeOrder:  thứ tự các khối giữa trang chủ (id trong HOME_BLOCKS)
     homeHidden: các khối trang chủ đang ẩn
     quickOff:   true = ẩn thanh Lối tắt dưới banner
     shortcuts:  3–5 lối tắt hiện trên trang chủ (id trong SHORTCUTS)
     views:      kiểu xem từng trang danh sách, VD { petshop: 'hang', 'thu-y': 'luoi' } }
   Gắn lên thẻ <html> để CSS đọc (xem đầu assets/css/style.css):
     data-theme="light" | "dark"   data-font="nho" | "lon" (Vừa: không gắn)   data-motion="giam"
     data-accent="bien" | "tim" | "hong" (Xanh MyPet: không gắn)
   Nút chọn: trang Tài khoản › "Cài đặt chung" (account.html?muc=cai-dat-chung; xử lý bấm ở account.js mục 8).
   Bố cục trang chủ: home.js đọc homeOrder / homeHidden / quickOff / shortcuts.
   Lưới / Hàng dọc: nút trên từng trang danh sách, hàm layoutToggle() trong layout.js đọc / ghi views.
   Bật "giảm chuyển động" thì banner trang chủ / Đại sứ không phủ kín màn hình (xem script nhỏ trong <head> index.html).
   BACKEND: sau này lưu theo tài khoản (PATCH /api/me/preferences) để đổi máy vẫn giữ cài đặt.
   ========================================================= */
const UIPrefs = (() => {
  const KEY = 'mypet_ui';
  const ACCENTS = ['xanh', 'bien', 'tim', 'hong'];
  // Các khối giữa trang chủ: ẩn / đổi thứ tự được. Banner luôn ở đầu; "Gia nhập cộng đồng" + chân trang luôn ở cuối.
  // id = thuộc tính data-home-block của khối trong index.html
  const HOME_BLOCKS = [
    { id: 'thu-y', label: 'Cơ sở thú y' },
    { id: 'that-lac', label: 'Thú cưng thất lạc gần bạn' },
    { id: 'khai-bao', label: 'Khai báo thông tin (PetID)' },
    { id: 'cong-dong', label: 'Cùng nhau vì thú cưng' },
    { id: 'bai-viet', label: 'Bài viết cho người nuôi' }
  ];
  // Lối tắt dưới banner trang chủ (người dùng chọn 3–5 mục). icon = id trong bộ icon của layout.js
  const SHORTCUTS = [
    { id: 'dat-lich', label: 'Đặt lịch khám thú y', href: 'vet-booking.html', icon: 'i-calendar' },
    { id: 'thu-y', label: 'Cơ sở thú y', href: 'vets.html', icon: 'i-pin' },
    { id: 'that-lac', label: 'Tìm thú cưng thất lạc', href: 'lost.html', icon: 'i-search' },
    { id: 'mua-sam', label: 'Mua sắm phụ kiện', href: 'petshop.html', icon: 'i-bag' },
    { id: 'kien-thuc', label: 'Kiến thức nuôi thú cưng', href: 'knowledge.html', icon: 'i-book' },
    { id: 'nhan-nuoi', label: 'Nhận nuôi thú cưng', href: 'adopt.html', icon: 'i-heart' },
    { id: 'thu-cung', label: 'Thú cưng của tôi', href: 'pet-profile-experimental.html', icon: 'i-paw' },
    { id: 'nhat-duoc', label: 'Tôi nhặt được thú cưng', href: 'found-report.html', icon: 'i-flag' },
    { id: 'dai-su', label: 'Đại sứ MyPet', href: 'ambassadors.html', icon: 'i-user' }
  ];
  const SHORTCUT_MIN = 3;
  const SHORTCUT_MAX = 5;
  const DEFAULTS = {
    theme: 'sang', font: 'vua', motion: false, accent: 'xanh',
    homeOrder: HOME_BLOCKS.map((b) => b.id), homeHidden: [], quickOff: false,
    shortcuts: SHORTCUTS.slice(0, 5).map((s) => s.id),   // 5 lối tắt có sẵn từ đầu
    views: {}
  };
  const root = document.documentElement;
  const darkOS = matchMedia('(prefers-color-scheme: dark)');      // máy đang để chế độ tối?
  const reduceOS = matchMedia('(prefers-reduced-motion: reduce)'); // máy đang bật "giảm chuyển động"?

  // Đọc cài đặt; dữ liệu lạ / hỏng thì dùng mặc định cho mục đó
  function get() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* hỏng: dùng mặc định */ }
    const p = { ...DEFAULTS, ...saved };
    const list = (v) => (Array.isArray(v) ? v : []);
    const blockIds = HOME_BLOCKS.map((b) => b.id);
    // Thứ tự khối: bỏ id lạ, khối nào chưa có (VD sau này thêm khối mới) thì xếp cuối
    p.homeOrder = [...new Set([...list(p.homeOrder).filter((id) => blockIds.includes(id)), ...blockIds])];
    p.homeHidden = list(p.homeHidden).filter((id) => blockIds.includes(id));
    const sc = [...new Set(list(p.shortcuts).filter((id) => SHORTCUTS.some((s) => s.id === id)))];
    p.shortcuts = sc.length >= SHORTCUT_MIN && sc.length <= SHORTCUT_MAX ? sc : [...DEFAULTS.shortcuts];
    p.views = p.views && typeof p.views === 'object' ? { ...p.views } : {};
    if (!ACCENTS.includes(p.accent)) p.accent = DEFAULTS.accent;
    return p;
  }
  function apply(p = get()) {
    const dark = p.theme === 'toi' || (p.theme === 'may' && darkOS.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    if (p.font === 'nho' || p.font === 'lon') root.dataset.font = p.font; else delete root.dataset.font;
    if (p.motion) root.dataset.motion = 'giam'; else delete root.dataset.motion;
    if (p.accent !== 'xanh') root.dataset.accent = p.accent; else delete root.dataset.accent;
  }
  // Chỉ ghi đè mục được truyền vào, VD UIPrefs.set({ theme: 'toi' })
  function set(patch) {
    const p = { ...get(), ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* trình duyệt chặn lưu: vẫn đổi cho trang này */ }
    apply(p);
    return p;
  }
  // "Khôi phục mặc định": xóa hết cài đặt đã lưu (màu, cỡ chữ, chuyển động, trang chủ, kiểu xem danh sách)
  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ }
    apply();
    return get();
  }
  const onChange = (mq, fn) => (mq.addEventListener ? mq.addEventListener('change', fn) : mq.addListener(fn));   // Safari cũ chỉ có addListener

  apply();
  onChange(darkOS, () => apply());                                              // đang "Theo máy" mà máy đổi sáng / tối → đổi theo
  window.addEventListener('storage', (e) => { if (e.key === KEY) apply(); });   // đổi ở tab khác → tab này đổi theo

  const reduced = () => get().motion || reduceOS.matches;
  return {
    get, set, apply, reset,
    reduced,                                       // true → không chạy hiệu ứng (banner tự chạy, trượt…)
    scroll: () => (reduced() ? 'auto' : 'smooth'), // dùng cho window.scrollTo({ behavior: UIPrefs.scroll() })
    // Kiểu xem trang danh sách: 'luoi' (mặc định) | 'hang'. key = tên trang, VD 'petshop'
    view: (key) => (get().views[key] === 'hang' ? 'hang' : 'luoi'),
    setView: (key, v) => set({ views: { ...get().views, [key]: v } }),
    HOME_BLOCKS, SHORTCUTS, SHORTCUT_MIN, SHORTCUT_MAX
  };
})();
