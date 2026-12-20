/* =========================================================
   NHẬN NUÔI – DỮ LIỆU MẪU (adopt.html, adopt-detail.html, adopt-apply.html, account.html › Đơn nhận nuôi)
   Toàn bộ tin dưới đây là TIN MẪU để xem thử giao diện; tên bên cho nuôi để dạng [ … ].
   BACKEND: ADOPT_PETS → GET /api/adoptions; AdoptApps → API đơn nhận nuôi của tài khoản.
   ========================================================= */

// Trạng thái của bé trên tin đăng. short = chữ trên nhãn ảnh; cls = màu nhãn (adopt.css .ast--…)
const ADOPT_PET_STATUS = {
  'san-sang': { label: 'Sẵn sàng tìm chủ', short: 'Sẵn sàng', cls: 'ok' },
  'dieu-tri': { label: 'Đang điều trị / chưa sẵn sàng', short: 'Đang điều trị', cls: 'wait' },
  'da-co-chu': { label: 'Đã có chủ', short: 'Đã có chủ', cls: 'done' }
};

// Các bước của 1 đơn nhận nuôi (theo bảng trạng thái trong tài liệu ý tưởng). next = việc tiếp theo hiện cho người xin.
const ADOPT_APP_STEPS = [
  { id: 'cho-xem-xet', label: 'Chờ xem xét', next: 'Bên cho nuôi sẽ đọc đơn rồi liên hệ bạn qua SĐT / tin nhắn. Bạn có thể rút đơn nếu đổi ý.' },
  { id: 'dang-trao-doi', label: 'Đang trao đổi', next: 'Hai bên trao đổi, gọi video hoặc xem chỗ ở; thống nhất điều kiện và lịch bàn giao.' },
  { id: 'duoc-chap-nhan', label: 'Được chấp nhận', next: 'Chuẩn bị đón bé: bàn giao thực tế và nhận hồ sơ PetID (sổ tiêm, lịch sử khám).' },
  { id: 'da-hoan-tat', label: 'Đã hoàn tất', next: 'Cập nhật ảnh và tình hình của bé ở các mốc 7 ngày · 1 tháng · 3 tháng.' }
];
const ADOPT_APP_CLOSED = { id: 'da-dong', label: 'Đã đóng' };   // bị từ chối, bạn rút đơn, hoặc bé đã có chủ khác

const ADOPT_TEMPER = { co: 'Có', khong: 'Không', 'chua-ro': 'Chưa rõ' };
const ADOPT_SHED = ['', 'Ít', 'Vừa', 'Nhiều'];   // mức rụng lông 1–3

// Điều kiện bắt buộc dùng chung. text = hiện trên tin; self = câu người xin tự tick ở bước 1 (chặn cứng nếu chưa tick đủ)
const REQ = {
  luoi: { text: 'Ban công / cửa sổ có lưới an toàn', self: 'Nhà tôi có lưới an toàn ở ban công / cửa sổ, hoặc sẽ lắp xong trước khi nhận bé' },
  rao: { text: 'Nhà có cổng / sân rào kín, không thả rông', self: 'Nhà tôi có cổng / sân rào kín và tôi không thả rông bé' },
  dongY: { text: 'Chủ nhà / gia đình đồng ý cho nuôi', self: 'Chủ nhà (nếu ở thuê) và mọi người ở cùng đã đồng ý cho tôi nuôi bé' },
  tiemNha: { text: 'Thú cưng đang có trong nhà (nếu có) đã tiêm phòng đầy đủ', self: 'Thú cưng đang có trong nhà tôi (nếu có) đã tiêm phòng đầy đủ' },
  hn: { text: 'Chỉ giao trong Hà Nội', self: 'Tôi đang sống ở Hà Nội' },
  hcm: { text: 'Chỉ giao trong TP. Hồ Chí Minh', self: 'Tôi đang sống ở TP. Hồ Chí Minh' },
  dn: { text: 'Chỉ giao trong Đà Nẵng', self: 'Tôi đang sống ở Đà Nẵng' },
  oNha: { text: 'Có người ở nhà phần lớn thời gian trong ngày', self: 'Nhà tôi có người ở nhà phần lớn thời gian trong ngày' }
};

const ADOPT_POSTERS = {
  tramA: { name: '[Trạm cứu hộ A]', kind: 'Trạm cứu hộ', verified: true, rehomed: '[N]' },
  tramB: { name: '[Trạm cứu hộ B]', kind: 'Trạm cứu hộ', verified: true, rehomed: '[N]' },
  caNhan1: { name: '[Người cho nuôi C]', kind: 'Cá nhân', verified: true, rehomed: '' },
  caNhan2: { name: '[Người cho nuôi D]', kind: 'Cá nhân', verified: false, rehomed: '' }
};

/* Mỗi bé: các nhóm thông tin bên cho nuôi phải công khai (mục 2 tài liệu ý tưởng)
   species: cho | meo | khac   ageMonths: dùng để lọc độ tuổi   fee: phí hỗ trợ đề xuất (0 = không có), hai bên tự thỏa thuận
   monthly: chi phí định kỳ ước tính   medical: y tế đầu vào   care: vệ sinh & sinh hoạt   temper: sức khỏe & tính cách */
const ADOPT_PETS = [
  {
    id: 'muop', name: 'Mướp', species: 'meo', kind: 'Mèo ta', sex: 'Cái', age: '6 tháng', ageMonths: 6, weight: '2,8 kg',
    status: 'san-sang', province: 'Hà Nội', ward: 'Phường Cầu Giấy', bg: '#F4E3C8', poster: 'tramA', applicants: 4,
    vaccinated: true, neutered: true, petid: true,
    medical: ['Tiêm đủ 2 mũi', 'Đã triệt sản', 'Đã tẩy giun', 'Test FIV/FeLV âm tính'],
    monthly: [['Thức ăn hạt / pate', '200–250k'], ['Cát vệ sinh', '80–100k'], ['Tẩy giun, nhỏ gáy', '~30k']], monthlyTotal: '310–380k',
    fee: 300000, feeNote: '1 mũi tiêm nhắc + một phần phí triệt sản',
    care: { shed: 2, groom: '2 lần / tuần', toilet: 'Đã dùng khay cát', move: 'Chủ yếu trong nhà' },
    temper: { note: 'Nhát người lạ 2–3 ngày đầu, sau đó rất quấn người.', kids: 'co', cats: 'co', dogs: 'chua-ro', diet: 'Không' },
    reqs: ['luoi', 'dongY', 'hn'],
    story: 'Mướp được nhặt ở bãi gửi xe khi khoảng 1 tháng tuổi, đã được chăm và tiêm phòng đầy đủ tại trạm. Bé thích nằm cạnh cửa sổ và chơi cần câu lông.'
  },
  {
    id: 'vang', name: 'Vàng', species: 'cho', kind: 'Chó ta', sex: 'Đực', age: '2 tuổi', ageMonths: 24, weight: '14 kg',
    status: 'san-sang', province: 'Hà Nội', ward: 'Phường Hà Đông', bg: '#F6E7C1', poster: 'caNhan1', applicants: 2,
    vaccinated: true, neutered: false, petid: true,
    medical: ['Tiêm dại + 7 bệnh', 'Đã tẩy giun', 'Chưa triệt sản'],
    monthly: [['Thức ăn hạt', '400–500k'], ['Tẩy giun, phòng ve', '~60k'], ['Tắm, vệ sinh', '~50k']], monthlyTotal: '510–610k',
    fee: 0, feeNote: '',
    care: { shed: 2, groom: '1 lần / tuần', toilet: 'Đi vệ sinh khi được dắt ra ngoài', move: 'Cần dắt đi dạo 2 lần mỗi ngày' },
    temper: { note: 'Hiền, nghe lời, đã biết ngồi và chờ ăn.', kids: 'co', cats: 'khong', dogs: 'co', diet: 'Không' },
    reqs: ['rao', 'dongY', 'hn'],
    story: 'Gia đình chuyển vào chung cư không được nuôi chó nên cần tìm chủ mới cho Vàng. Bé quen ở nhà có sân và rất thích chạy chơi.'
  },
  {
    id: 'bong-hcm', name: 'Bông', species: 'meo', kind: 'Mèo Anh lông ngắn lai', sex: 'Cái', age: '3 tuổi', ageMonths: 36, weight: '4 kg',
    status: 'san-sang', province: 'TP. Hồ Chí Minh', ward: 'Phường Sài Gòn', bg: '#E6EEF8', poster: 'tramB', applicants: 6,
    vaccinated: true, neutered: true, petid: true,
    medical: ['Tiêm đủ 3 mũi', 'Đã triệt sản', 'Đã tẩy giun'],
    monthly: [['Thức ăn hạt / pate', '250–350k'], ['Cát vệ sinh', '100–120k'], ['Tẩy giun, nhỏ gáy', '~30k']], monthlyTotal: '380–500k',
    fee: 500000, feeNote: 'Phí triệt sản và 3 mũi tiêm',
    care: { shed: 3, groom: 'Mỗi ngày vào mùa thay lông', toilet: 'Đã dùng khay cát', move: 'Chủ yếu trong nhà' },
    temper: { note: 'Điềm tĩnh, thích được vuốt ve, không thích bị bế lâu.', kids: 'chua-ro', cats: 'co', dogs: 'khong', diet: 'Không' },
    reqs: ['luoi', 'dongY', 'tiemNha', 'hcm'],
    story: 'Bông được trạm tiếp nhận khi chủ cũ đi nước ngoài. Bé đã quen nếp sinh hoạt trong nhà, ăn uống ngoan.'
  },
  {
    id: 'mit', name: 'Mít', species: 'cho', kind: 'Poodle lai', sex: 'Đực', age: '5 tuổi', ageMonths: 60, weight: '6 kg',
    status: 'san-sang', province: 'TP. Hồ Chí Minh', ward: 'Phường Bến Thành', bg: '#EFE3D3', poster: 'caNhan2', applicants: 1,
    vaccinated: true, neutered: true, petid: false,
    medical: ['Tiêm dại + 7 bệnh', 'Đã triệt sản', 'Lấy cao răng 2026'],
    monthly: [['Thức ăn hạt', '250–300k'], ['Cắt tỉa lông', '~150k'], ['Tẩy giun, phòng ve', '~50k']], monthlyTotal: '450–500k',
    fee: 0, feeNote: '',
    care: { shed: 1, groom: 'Chải mỗi ngày, cắt tỉa 1–2 tháng / lần', toilet: 'Đi vệ sinh đúng tấm lót', move: 'Dắt đi dạo 1 lần mỗi ngày' },
    temper: { note: 'Quấn chủ, hay sủa khi có người lạ gõ cửa.', kids: 'co', cats: 'co', dogs: 'co', diet: 'Không' },
    reqs: ['dongY', 'oNha', 'hcm'],
    story: 'Chủ cũ lớn tuổi không còn đủ sức chăm nên nhờ đăng tin tìm nhà mới cho Mít.'
  },
  {
    id: 'tun', name: 'Tũn', species: 'meo', kind: 'Mèo mướp', sex: 'Đực', age: '2 tháng', ageMonths: 2, weight: '0,8 kg',
    status: 'dieu-tri', province: 'Hà Nội', ward: 'Phường Hoàn Kiếm', bg: '#F1E6DA', poster: 'tramA', applicants: 0,
    vaccinated: false, neutered: false, petid: false,
    medical: ['Đang điều trị nấm da (còn khoảng 2 tuần)', 'Chưa tiêm phòng'],
    monthly: [['Pate / sữa cho mèo con', '200–300k'], ['Cát vệ sinh', '80–100k']], monthlyTotal: '280–400k',
    fee: 0, feeNote: '',
    care: { shed: 1, groom: 'Chưa cần', toilet: 'Đang tập dùng khay cát', move: 'Trong nhà' },
    temper: { note: 'Hiếu động, thích leo trèo.', kids: 'chua-ro', cats: 'co', dogs: 'chua-ro', diet: 'Thuốc bôi nấm theo chỉ định' },
    reqs: ['luoi', 'dongY', 'hn'],
    story: 'Tũn được tìm thấy trong thùng các-tông cùng 2 anh chị em. Trạm sẽ nhận đơn khi bé khỏi nấm và tiêm mũi đầu.'
  },
  {
    id: 'kem', name: 'Kem', species: 'khac', kind: 'Thỏ Hà Lan', sex: 'Cái', age: '1 tuổi', ageMonths: 12, weight: '1,6 kg',
    status: 'san-sang', province: 'Đà Nẵng', ward: 'Phường Hải Châu', bg: '#FBE7E1', poster: 'caNhan1', applicants: 0,
    vaccinated: false, neutered: false, petid: false,
    medical: ['Khám tổng quát 11/2026: khỏe', 'Thỏ không cần tiêm như chó mèo'],
    monthly: [['Cỏ khô, rau, cám', '150–200k'], ['Lót chuồng', '~50k']], monthlyTotal: '200–250k',
    fee: 0, feeNote: '',
    care: { shed: 2, groom: '2 lần / tuần', toilet: 'Đã dùng khay trong chuồng', move: 'Cần thả chơi ngoài chuồng 2–3 giờ mỗi ngày' },
    temper: { note: 'Nhút nhát, sợ tiếng động lớn.', kids: 'khong', cats: 'khong', dogs: 'khong', diet: 'Không ăn rau có nước, không ăn đồ ngọt' },
    reqs: ['dongY', 'dn'],
    story: 'Kem cần một gia đình yên tĩnh, có chỗ cho bé chạy nhảy ngoài chuồng mỗi ngày.'
  },
  {
    id: 'muc', name: 'Mực', species: 'cho', kind: 'Chó ta', sex: 'Cái', age: '8 tuổi', ageMonths: 96, weight: '12 kg',
    status: 'san-sang', province: 'Hà Nội', ward: 'Phường Long Biên', bg: '#E3E1DD', poster: 'tramB', applicants: 0,
    vaccinated: true, neutered: true, petid: true,
    medical: ['Tiêm dại + 7 bệnh', 'Đã triệt sản', 'Xét nghiệm máu: chức năng thận hơi yếu'],
    monthly: [['Thức ăn hạt cho chó lớn tuổi', '400–500k'], ['Tái khám định kỳ', '~100k']], monthlyTotal: '500–600k',
    fee: 0, feeNote: '',
    care: { shed: 2, groom: '1 lần / tuần', toilet: 'Đi vệ sinh khi được dắt ra ngoài', move: 'Đi dạo chậm 2 lần mỗi ngày' },
    temper: { note: 'Rất hiền, thích nằm cạnh người.', kids: 'co', cats: 'co', dogs: 'co', diet: 'Hạt dành cho chó lớn tuổi, hạn chế muối' },
    reqs: ['rao', 'dongY', 'hn'],
    story: 'Mực đã ở trạm hơn 1 năm. Bé không còn nhanh nhẹn nhưng rất tình cảm, hợp với gia đình thích sự yên bình.'
  },
  {
    id: 'sua', name: 'Sữa', species: 'meo', kind: 'Mèo ta lông trắng', sex: 'Cái', age: '1 tuổi', ageMonths: 12, weight: '3,2 kg',
    status: 'da-co-chu', province: 'Hà Nội', ward: 'Phường Tây Hồ', bg: '#F2F6F9', poster: 'tramA', applicants: 5,
    vaccinated: true, neutered: true, petid: true,
    medical: ['Tiêm đủ 2 mũi', 'Đã triệt sản'],
    monthly: [['Thức ăn hạt / pate', '200–250k'], ['Cát vệ sinh', '80–100k']], monthlyTotal: '280–350k',
    fee: 200000, feeNote: 'Một phần phí triệt sản',
    care: { shed: 2, groom: '2 lần / tuần', toilet: 'Đã dùng khay cát', move: 'Chủ yếu trong nhà' },
    temper: { note: 'Thân thiện.', kids: 'co', cats: 'co', dogs: 'chua-ro', diet: 'Không' },
    reqs: ['luoi', 'dongY', 'hn'],
    story: 'Sữa đã về nhà mới, hồ sơ PetID đã chuyển sang chủ mới.'
  }
];

try {
  const localPosts = JSON.parse(localStorage.getItem('mypet_adopt_posts') || '[]');
  if (!Array.isArray(localPosts)) throw new TypeError('Dữ liệu tin nhận nuôi không hợp lệ.');
  localPosts.filter((post) => post.status === 'active').forEach((post) => {
    const pet = PetDemoData.findById(post.petId);
    if (!pet) return;
    ADOPT_PETS.unshift({
      id: post.id,
      name: pet.name,
      species: { dog: 'cho', cat: 'meo' }[pet.species] || 'khac',
      kind: pet.breed,
      sex: PET_SEX_LABELS[pet.sex],
      age: petAgeAt(pet.birthDate),
      ageMonths: Math.max(1, Math.floor((Date.now() - new Date(`${pet.birthDate}T00:00:00`).getTime()) / 2629800000)),
      weight: `${String(pet.weightKg).replace('.', ',')} kg`,
      status: 'san-sang',
      province: post.province,
      ward: post.ward,
      bg: pet.backgroundColor,
      poster: 'caNhan1',
      applicants: 0,
      vaccinated: pet.vaccinations.some((item) => item.verified),
      neutered: false,
      petid: true,
      medical: pet.vaccinations.map((item) => `${item.name} · ${item.date}`),
      monthly: [['Chăm sóc cơ bản', 'Tùy nhu cầu']],
      monthlyTotal: 'Xem tại hồ sơ',
      fee: post.fee || 0,
      feeNote: post.fee ? 'Phí hỗ trợ do bên cho nuôi ghi' : '',
      care: { shed: 2, groom: 'Theo hướng dẫn hồ sơ', toilet: 'Trao đổi khi liên hệ', move: 'Trao đổi khi liên hệ' },
      temper: { note: pet.health.condition, kids: 'chua-ro', cats: 'chua-ro', dogs: 'chua-ro', diet: pet.health.allergies },
      reqs: ['dongY'],
      story: post.story,
      adoptionPostRequirements: post.requirements,
      localDemo: true
    });
  });
} catch (error) {
  console.warn('[MyPet] Không thể tải tin nhận nuôi demo.', error);
}

// Thú cưng của người đang đăng nhập (để đính kèm PetID vào đơn). BACKEND: lấy từ tài khoản.
const ADOPT_MY_PETS = [
  { id: 'milo', name: 'Milo', info: 'Chó · Golden Retriever · 2 tuổi 3 tháng', petid: true },
  { id: 'mochi', name: 'Mochi', info: 'Mèo · Anh lông ngắn · 1 tuổi', petid: false }
];

// Đơn nhận nuôi của tài khoản – bản demo lưu trong trình duyệt (localStorage)
const AdoptApps = {
  KEY: 'mypet_adopt_apps',
  all() { try { return JSON.parse(localStorage.getItem(this.KEY)) || []; } catch (e) { return []; } },
  save(list) { try { localStorage.setItem(this.KEY, JSON.stringify(list)); } catch (e) { /* trình duyệt chặn lưu: bỏ qua */ } },
  add(app) { this.save([app, ...this.all()]); },
  update(id, patch) { this.save(this.all().map((a) => (a.id === id ? { ...a, ...patch } : a))); },
  // Đơn còn hiệu lực (chưa đóng) cho 1 bé → không cho nộp trùng
  activeFor(petId) { return this.all().find((a) => a.petId === petId && a.status !== ADOPT_APP_CLOSED.id); }
};

const adoptPet = (id) => ADOPT_PETS.find((p) => p.id === id);
const adoptMoney = (n) => `${n.toLocaleString('vi-VN')}đ`;   // 300000 → 300.000đ
