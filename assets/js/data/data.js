/* =========================================================
   DỮ LIỆU MẪU CHO TRANG CHỦ
   Khi có backend, thay các mảng này bằng dữ liệu lấy từ API
   (ví dụ: fetch('/api/clinics')).
   Giá trị null = chưa có dữ liệu thật → giao diện hiện [placeholder].
   ========================================================= */

/* ---------- Menu tầng 2 ---------- */
const NAV_ITEMS = [
  { id: 'petid', label: 'PetID', main: true, icon: 'i-qr' },
  { id: 'thuy', label: 'Thú y', main: true, icon: 'i-steth' },
  { id: 'kienthuc', label: 'Kiến thức', sepBefore: true, href: 'knowledge.html' },   // có href = link thẳng sang trang, không mở mega menu
  { id: 'congdong', label: 'Cộng đồng' }
  // Petshop cũng không mở mega menu: là link sang petshop.html (xem layout.js)
];

/* Nội dung mega menu của từng mục.
   type 'cols'  = các cột link + 1 thẻ nổi bật bên phải
   type 'cards' = 4 thẻ dịch vụ + 1 hàng link nhanh
   Mỗi link là chữ (chưa có trang → href="#") hoặc { label, href } khi đã có trang. */
const MEGA_MENUS = {
  petid: {
    type: 'cards',
    cards: [
      { title: 'Đăng ký PetID', desc: 'Tạo mã định danh và thẻ QR cho bé.', cta: 'Đăng ký', href: 'add-pet.html' },
      { title: 'Tra cứu PetID', desc: 'Nhập mã trên thẻ để tìm thông tin công khai.', cta: 'Tra cứu', href: 'petid-lookup.html' },
      { title: 'Chuyển chủ / Tặng', desc: 'Chuyển hồ sơ cho chủ mới, giữ nguyên lịch sử sức khỏe.', cta: 'Bắt đầu', href: 'pet-transfer.html' },
      { title: 'Hướng dẫn khai báo', desc: 'Các bước khai báo thú cưng với phường, xã.', cta: 'Xem hướng dẫn', href: 'pet-declaration-guide.html' }
    ],
    linksLabel: 'Hỏi nhanh:',
    links: ['PetID là gì?', 'Thẻ QR đeo ở đâu?', 'Mất thẻ thì sao?']
  },
  thuy: {
    type: 'cards',
    cards: [
      { title: 'Tìm cơ sở thú y', desc: 'Lọc theo dịch vụ, loài chữa được và đánh giá.', cta: 'Mở bản đồ', href: 'vets.html?view=map' },
      { title: 'Đặt lịch khám', desc: 'Chọn cơ sở, giờ khám và hồ sơ của bé.', cta: 'Đặt lịch', href: 'vet-booking.html' },
      { title: 'Cấp cứu 24/7', desc: 'Cơ sở đang mở cửa, gần bạn nhất.', cta: 'Tìm ngay', href: 'vets.html?emergency=1' },
      { title: 'Tiêm phòng', desc: 'Lịch tiêm theo tuổi, nhắc trước khi đến hạn.', cta: 'Xem lịch tiêm' }
    ],
    linksLabel: 'Theo dịch vụ:',
    links: [
      { label: 'Phòng khám', href: 'vets.html?type=phong-kham' },
      { label: 'Bệnh viện', href: 'vets.html?type=benh-vien' },
      { label: 'Tiêm phòng', href: 'vets.html?service=tiem-phong' },
      { label: 'Xét nghiệm', href: 'vets.html?service=xet-nghiem' },
      { label: 'Pet hotel', href: 'vets.html?stay=1' },
      { label: 'Spa / Grooming', href: 'vets.html?service=spa' },
      'Dinh dưỡng', 'Huấn luyện'
    ]
  },
  // Kiến thức không có mega menu: bấm "Kiến thức" là sang thẳng knowledge.html (xem NAV_ITEMS)
  congdong: {
    type: 'cards',
    cards: [
      { title: 'Nhận nuôi', desc: 'Thú cưng đang cần chủ mới quanh bạn.', cta: 'Tìm bé', href: 'adopt.html' },
      { title: 'Thất lạc & tìm thấy', desc: 'Báo mất hoặc báo tìm thấy, kèm vị trí.', cta: 'Xem tin', href: 'lost.html' },
      { title: 'Chiến dịch cộng đồng', desc: 'Cùng chung tay vì quyền lợi động vật.', cta: 'Tham gia' },
      { title: 'Đại sứ MyPet', desc: 'Những người lan tỏa việc nuôi có trách nhiệm.', cta: 'Gặp đại sứ', href: 'ambassadors.html' }
    ],
    linksLabel: 'Khác:',
    links: ['Mua / bán vật nuôi', 'Hỏi đáp', 'Nhóm theo khu vực']
  }
};

/* ---------- Cơ sở thú y (trang chủ + 3 trang Dịch vụ thú y) ----------
   Cơ sở 1–4: tên, địa chỉ, số điện thoại lấy từ trang chủ mypet.com.vn.
     Trường nào không ghi (null) là dữ liệu CHƯA CÓ — cần MyPet bổ sung và xác minh.
     Giao diện hiện [placeholder] và không coi là "có" khi lọc.
   Cơ sở 5–6 (sample: true): DỮ LIỆU MẪU để xem trước giờ mở cửa, nhãn Cấp cứu 24/7,
     bảng dịch vụ… Trên giao diện có nhãn "Dữ liệu mẫu". XÓA khi có dữ liệu thật.

   id            số trên link: vet-detail.html?id=1
   type          'benh-vien' | 'phong-kham' (tên hiển thị ở FILTER_OPTIONS.types)
   district      khu vực, dùng cho bộ lọc "Khu vực"
   services      tên dịch vụ, viết giống FILTER_OPTIONS.services[].label
   species       loài tiếp nhận, viết giống FILTER_OPTIONS.species[].label
   hours         giờ mở cửa 7 ngày [Thứ Hai … Chủ Nhật]: '08:00-20:00' hoặc 'Nghỉ'
   emergency247  nhận cấp cứu 24/7 (đã xác minh)
   inpatient     có chỗ lưu trú cho thú cưng (nội trú / khách sạn thú cưng)
   rating        điểm đánh giá thật – chỉ hiện khi khác null
   serviceGroups bảng dịch vụ theo nhóm ở trang chi tiết
   prices        bảng giá cho form đặt lịch: { 'id dịch vụ': [giá thấp nhất, giá cao nhất] } (đồng),
                 id lấy ở FILTER_OPTIONS.services. null = cơ sở chưa gửi bảng giá → form ghi "chưa cập nhật giá"
   x, y          vị trí trên BẢN ĐỒ MINH HỌA (%), không phải tọa độ thật */
const CLINIC_EMPTY = {
  type: null, phone: null, services: [], species: null, rating: null, reviewCount: null, distanceKm: null,
  hours: null, emergency247: null, inpatient: null, verified: null, intro: null, doctors: null, equipment: null,
  serviceGroups: null, emergencyNote: null, website: null, social: null, prices: null, sample: false, x: null, y: null
};

const CLINICS = [
  // services: mypet.com.vn ghi "Khám chữa bệnh" → xếp vào nhóm "Khám tổng quát" của bộ lọc
  { id: 1, name: 'Bệnh viện thú y PetHealth Cầu Giấy', type: 'benh-vien', province: 'Hà Nội', district: 'Cầu Giấy',
    address: '455 Nguyễn Khang, Yên Hoà, Cầu Giấy, Hà Nội', phone: '0975639882', services: ['Khám tổng quát'], x: 40, y: 40 },
  { id: 2, name: 'Bệnh viện thú y PetHealth Long Biên', type: 'benh-vien', province: 'Hà Nội', district: 'Long Biên',
    address: '443 Nguyễn Văn Cừ, Ngọc Lâm, Long Biên, Hà Nội', phone: '0933428882', services: ['Khám tổng quát'], x: 74, y: 34 },
  { id: 3, name: 'Bệnh viện thú y PetHealth Bắc Từ Liêm', type: 'benh-vien', province: 'Hà Nội', district: 'Bắc Từ Liêm',
    address: '286 Trần Cung, Cổ Nhuế, Bắc Từ Liêm, Hà Nội', phone: '0986947882', services: ['Khám tổng quát'], x: 30, y: 20 },
  { id: 4, name: 'Bệnh viện thú y PetHealth Mỹ Đình', type: 'benh-vien', province: 'Hà Nội', district: 'Từ Liêm',
    address: '87 ngõ 59 Dương Khuê, Từ Liêm, Hà Nội', phone: '0936005882', services: ['Khám tổng quát'], x: 24, y: 52 },

  // ----- DỮ LIỆU MẪU (xóa khi có dữ liệu thật) -----
  { id: 5, sample: true, name: '[Phòng khám thú y mẫu A]', type: 'phong-kham', province: 'Hà Nội', district: 'Đống Đa',
    address: '[Số nhà, tên đường], Đống Đa, Hà Nội',
    services: ['Khám tổng quát', 'Tiêm phòng', 'Xét nghiệm & Siêu âm'], species: ['Chó', 'Mèo'],
    hours: ['08:00-20:00', '08:00-20:00', '08:00-20:00', '08:00-20:00', '08:00-20:00', '08:00-20:00', '08:00-12:00'],
    emergency247: true, inpatient: false, verified: true,
    intro: '[Giới thiệu ngắn do cơ sở cung cấp: năm thành lập, thế mạnh, cam kết với khách hàng.]',
    doctors: ['[BS. Họ tên] · Nội khoa', '[BS. Họ tên] · Ngoại khoa'],
    equipment: ['Máy siêu âm', 'Máy xét nghiệm máu', 'Phòng cách ly'],
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám tổng quát', 'Khám da liễu', 'Cấp cứu 24/7'] },
      { group: 'Phòng bệnh', items: ['Tiêm phòng', 'Tẩy giun, phòng ve rận'] },
      { group: 'Chẩn đoán', items: ['Xét nghiệm máu', 'Siêu âm'] }
    ],
    emergencyNote: 'Ngoài giờ mở cửa vẫn nhận ca cấp cứu. Gọi trước để bác sĩ trực chuẩn bị.',
    prices: { 'kham-tong-quat': [100000, 150000], 'tiem-phong': [150000, 350000], 'xet-nghiem': [200000, 600000] },   // GIÁ MẪU
    x: 52, y: 56 },
  { id: 6, sample: true, name: '[Phòng khám thú y mẫu B]', type: 'phong-kham', province: 'Hà Nội', district: 'Hai Bà Trưng',
    address: '[Số nhà, tên đường], Hai Bà Trưng, Hà Nội',
    services: ['Khám tổng quát', 'Tiêm phòng', 'Phẫu thuật', 'Spa & Làm đẹp'], species: ['Chó', 'Mèo', 'Thú nhỏ khác'],
    hours: ['07:30-21:00', '07:30-21:00', '07:30-21:00', '07:30-21:00', '07:30-21:00', '07:30-21:00', '07:30-21:00'],
    emergency247: false, inpatient: true, verified: true,
    intro: '[Giới thiệu ngắn do cơ sở cung cấp.]',
    doctors: ['[BS. Họ tên] · Phẫu thuật', '[BS. Họ tên] · Nội khoa'],
    equipment: ['Phòng mổ vô trùng', 'Khu lưu trú có camera'],
    serviceGroups: [
      { group: 'Khám & điều trị', items: ['Khám tổng quát', 'Phẫu thuật triệt sản'] },
      { group: 'Phòng bệnh', items: ['Tiêm phòng'] },
      { group: 'Chăm sóc & lưu trú', items: ['Tắm, cắt tỉa lông', 'Lưu trú theo ngày'] }
    ],
    emergencyNote: 'Không nhận cấp cứu ngoài giờ. Ngoài giờ, hãy tìm cơ sở có nhãn Cấp cứu 24/7.',
    prices: { 'kham-tong-quat': [120000, 180000], 'tiem-phong': [180000, 400000], 'spa': [150000, 400000] },        // GIÁ MẪU
    x: 62, y: 70 }
].map((c) => ({ ...CLINIC_EMPTY, ...c }));

/* Lựa chọn của bộ lọc (trang chủ + trang Dịch vụ thú y).
   id: dùng trên link, VD vets.html?service=tiem-phong · label: chữ hiện trên giao diện */
const FILTER_OPTIONS = {
  types: [{ id: 'phong-kham', label: 'Phòng khám thú y' }, { id: 'benh-vien', label: 'Bệnh viện thú y' }],
  services: [
    { id: 'kham-tong-quat', label: 'Khám tổng quát' },
    { id: 'tiem-phong', label: 'Tiêm phòng' },
    { id: 'phau-thuat', label: 'Phẫu thuật' },
    { id: 'xet-nghiem', label: 'Xét nghiệm & Siêu âm' },
    { id: 'spa', label: 'Spa & Làm đẹp' }
  ],
  species: [{ id: 'cho', label: 'Chó' }, { id: 'meo', label: 'Mèo' }, { id: 'thu-nho', label: 'Thú nhỏ khác' }],
  distances: [1, 3, 5, 10],
  provinces: ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng']
};

/* Chi tiết từng dịch vụ – hiện khi người nuôi tích dịch vụ trong form đặt lịch (vet-booking.html).
   Quy trình + chuẩn bị là phần CHUNG cho mọi cơ sở; giá thì riêng từng cơ sở (CLINICS[].prices).
   NỘI DUNG NHÁP: bác sĩ MyPet cần duyệt lại trước khi đưa lên bản thật.
   time      thời gian dự kiến · prep: cần chuẩn bị gì · steps: các bước
   unit      đơn vị tính giá (VD 'mũi' → "150.000đ / mũi"), bỏ trống = tính theo lượt
   afterExam true = không báo giá trước, form ghi "Báo giá sau khi khám" */
const SERVICE_GUIDE = {
  'kham-tong-quat': {
    time: '~30 phút',
    prep: 'Mang sổ tiêm hoặc sổ khám cũ, thuốc bé đang dùng (nếu có).',
    steps: ['Cân, đo nhiệt độ', 'Bác sĩ hỏi tình trạng, thói quen ăn uống, bệnh sử', 'Khám tai, mắt, răng, da lông, nghe tim phổi', 'Tư vấn, kê đơn nếu cần (thuốc tính riêng)']
  },
  'tiem-phong': {
    time: '~20 phút', unit: 'mũi',
    prep: 'Mang sổ tiêm. Bé cần khỏe; nếu bé đang ốm, bỏ ăn hoặc sốt, hãy báo cơ sở để dời lịch.',
    steps: ['Khám nhanh, đo nhiệt độ để chắc bé đủ khỏe', 'Bác sĩ tư vấn loại vaccine hợp với tuổi và lịch tiêm', 'Tiêm và ghi vào sổ tiêm', 'Ở lại theo dõi một lúc, cơ sở hẹn lịch mũi tiếp theo']
  },
  'phau-thuat': {
    time: 'Tùy ca', afterExam: true,
    prep: 'Bác sĩ khám và xét nghiệm trước mổ. Cơ sở sẽ dặn thời gian cho bé nhịn ăn, uống.',
    steps: ['Khám, xét nghiệm trước mổ', 'Báo giá, ký cam kết phẫu thuật', 'Gây mê, phẫu thuật', 'Theo dõi hồi tỉnh, hướng dẫn chăm sóc, hẹn tái khám']
  },
  'xet-nghiem': {
    time: '~30–60 phút',
    prep: 'Hỏi cơ sở trước xem bé có cần nhịn ăn không (một số xét nghiệm máu, siêu âm bụng cần).',
    steps: ['Bác sĩ khám, chỉ định loại xét nghiệm cần làm', 'Lấy mẫu máu / nước tiểu hoặc siêu âm', 'Chờ kết quả (có loại phải hẹn hôm sau)', 'Bác sĩ đọc kết quả, tư vấn hướng điều trị']
  },
  'spa': {
    time: '~1–2 tiếng',
    prep: 'Báo trước nếu bé sợ nước, hay cắn, hoặc đang có bệnh ngoài da.',
    steps: ['Kiểm tra da lông trước khi làm', 'Tắm, sấy, chải lông', 'Cắt tỉa lông, cắt móng, vệ sinh tai', 'Báo lại tình trạng da lông cho bạn']
  }
};

/* ---------- Thú cưng thất lạc (chưa có dữ liệu thật) ---------- */
const LOST_PETS = [
  { name: null, kind: null, place: null, time: null },
  { name: null, kind: null, place: null, time: null },
  { name: null, kind: null, place: null, time: null }
];

/* ---------- Bài viết (lấy từ trang chủ mypet.com.vn) ----------
   Trang chủ hiện 4 bài này; trang Kiến thức dùng chung (knowledge-data.js nối thêm bài mẫu).
   id        số trên link: article.html?id=1
   species   'cho' | 'meo' | 'khac' (xem KT_SPECIES trong knowledge-data.js)
   topic     chủ đề (KT_TOPICS) · ages: độ tuổi phù hợp (KT_AGES), [] = mọi độ tuổi
   sections  tiêu đề các mục trong bài (lấy từ mô tả). Thân bài chưa có → trang hiện [placeholder]
   products  id sản phẩm Petshop liên quan (PRODUCTS trong shop-data.js) */
const POSTS = [
  { id: 1, tag: 'Chó & mèo', title: 'Chải lông cho chó mèo: xây dựng thói quen dễ chịu', desc: 'Bắt đầu nhẹ nhàng, chọn dụng cụ phù hợp và chia buổi chải ngắn.',
    species: ['cho', 'meo'], topic: 'hanh-vi', ages: [], sections: ['Bắt đầu nhẹ nhàng', 'Chọn dụng cụ phù hợp', 'Chia buổi chải ngắn'], products: [8] },
  { id: 2, tag: 'Chó', title: 'Đón chó con về nhà: chuẩn bị gì trong tuần đầu?', desc: 'Góc nghỉ riêng, đồ dùng cơ bản và lịch sinh hoạt cho tuần đầu.',
    species: ['cho'], topic: 'moi-nuoi', ages: ['con-non'], sections: ['Góc nghỉ riêng', 'Đồ dùng cơ bản', 'Lịch sinh hoạt tuần đầu'], products: [7, 12] },
  { id: 3, tag: 'Chó & mèo', title: 'Góc ngủ an toàn và thoải mái cho thú cưng', desc: 'Vị trí yên tĩnh, bề mặt dễ vệ sinh và kích thước vừa với cơ thể.',
    species: ['cho', 'meo'], topic: 'moi-nuoi', ages: [], sections: ['Vị trí yên tĩnh', 'Bề mặt dễ vệ sinh', 'Kích thước vừa với cơ thể'], products: [7] },
  { id: 4, tag: 'Mèo', title: 'Mèo mới về nhà: giúp bé làm quen nhẹ nhàng', desc: 'Một căn phòng yên tĩnh và quyền tự khám phá là điểm khởi đầu tốt.',
    species: ['meo'], topic: 'moi-nuoi', ages: [], sections: ['Một căn phòng yên tĩnh', 'Để bé tự khám phá'], products: [3, 10] }
];
