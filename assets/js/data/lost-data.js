/* =========================================================
   DỮ LIỆU MẪU – THẤT LẠC & TÌM THẤY
   Tên bé, địa điểm, thời gian là [placeholder] vì chưa có dữ liệu thật.
   Vị trí chỉ hiện gần đúng (phường/quận) để bảo vệ chủ nuôi.
   Khi có backend: fetch('/api/lost-posts?status=&species=&area=&radius=').
   ========================================================= */

// status: 'lost' (bé bị mất) | 'found' (được tìm thấy) | 'home' (đã đoàn tụ)
const LOST_POSTS = [
  { id: 1, status: 'lost', species: 'cho', name: '[Tên bé]', desc: 'Chó Poodle nâu, vòng cổ đỏ', area: '[Phường], Cầu Giấy', time: '[N] giờ trước', petid: true, bg: '#F4E9D8', x: 30, y: 40 },
  { id: 2, status: 'found', species: 'meo', name: 'Mèo chưa rõ tên', desc: 'Mèo mướp xám, rất dạn người', area: '[Phường], Đống Đa', time: '[N] giờ trước', petid: false, bg: '#E6EEF8', x: 55, y: 55 },
  { id: 3, status: 'lost', species: 'meo', name: '[Tên bé]', desc: 'Mèo Anh lông ngắn xám xanh', area: '[Phường], Ba Đình', time: '[N] ngày trước', petid: true, bg: '#EEF3E6', x: 42, y: 30 },
  { id: 4, status: 'home', species: 'cho', name: '[Tên bé]', desc: 'Chó Corgi, đã về nhà sau [N] ngày', area: '[Phường], Tây Hồ', time: '[N] ngày trước', petid: true, bg: '#DFF2E8', x: 38, y: 18 },
  { id: 5, status: 'lost', species: 'cho', name: '[Tên bé]', desc: 'Chó Phốc sóc trắng, nhút nhát', area: '[Phường], Thanh Xuân', time: '[N] ngày trước', petid: false, bg: '#FBE7E1', x: 48, y: 72 },
  { id: 6, status: 'found', species: 'cho', name: 'Chó chưa rõ tên', desc: 'Chó ta vàng, có vòng cổ xanh', area: '[Phường], Hoàng Mai', time: '[N] ngày trước', petid: false, bg: '#F6EFD9', x: 66, y: 80 },
  { id: 7, status: 'lost', species: 'khac', name: '[Tên bé]', desc: 'Vẹt xanh lá, biết nói vài từ', area: '[Phường], Hai Bà Trưng', time: '[N] ngày trước', petid: false, bg: '#EAF5E4', x: 62, y: 60 },
  { id: 8, status: 'home', species: 'meo', name: '[Tên bé]', desc: 'Mèo tam thể, đã về nhà nhờ quét PetID', area: '[Phường], Long Biên', time: '[N] ngày trước', petid: true, bg: '#EDE6F5', x: 78, y: 35 }
];

const LOST_STATUS = {
  lost: { label: 'Bé bị mất', cls: 'st--lost' },
  found: { label: 'Được tìm thấy', cls: 'st--found' },
  home: { label: 'Đã đoàn tụ', cls: 'st--home' }
};

// Hồ sơ thú cưng của người dùng (để điền sẵn khi báo mất). Bản thật lấy từ tài khoản.
const MY_PETS = PetDemoData.all().slice(0, 1).map((pet) => ({
  id: pet.id,
  name: pet.name,
  info: `${PET_SPECIES_LABELS[pet.species]} · ${pet.breed} · ${petAgeAt(pet.birthDate)} · PetID ${pet.petId}`,
  traits: [
    PET_SPECIES_LABELS[pet.species],
    pet.breed,
    pet.coatColor,
    `${String(pet.weightKg).replace('.', ',')} kg`,
    'Đã gắn thẻ PetID'
  ]
}));

// Các lần có người báo đã thấy bé (trang chi tiết)
const SIGHTINGS = [
  { when: '[Giờ], hôm nay', where: 'Gần [địa điểm], Cầu Giấy', note: 'Thấy bé chạy về hướng công viên.' },
  { when: '[Giờ], hôm qua', where: '[Đường], Cầu Giấy', note: 'Bé đứng gần cửa hàng tiện lợi, không cho lại gần.' }
];
