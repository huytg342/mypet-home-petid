/**
 * @typedef {'dog'|'cat'|'rabbit'|'bird'|'other'} PetSpecies
 * @typedef {'male'|'female'|'unknown'} PetSex
 * @typedef {'active'|'transferred'|'archived'|'deceased'} PetStatus
 *
 * @typedef {Object} PetPublicVisibility
 * @property {boolean} name
 * @property {boolean} breed
 * @property {boolean} coatColor
 * @property {boolean} distinguishingMarks
 * @property {boolean} microchipNumber
 *
 * @typedef {Object} PetRecord
 * @property {string} id
 * @property {string} ownerId
 * @property {string} petId Pattern: ^MP-[0-9A-F]{32}$
 * @property {string|null} microchipNumber Pattern: ^[0-9]{15}$, ISO 11784/11785
 * @property {string} name
 * @property {PetSpecies} species
 * @property {string} breed
 * @property {PetSex} sex
 * @property {string} birthDate ISO 8601 date
 * @property {number|null} weightKg
 * @property {string} coatColor
 * @property {string[]} distinguishingMarks
 * @property {PetStatus} status
 * @property {boolean} verified
 * @property {boolean} lost
 * @property {string} backgroundColor
 * @property {string} adoptionDate
 * @property {{condition:string, allergies:string, medication:string, updatedAt:string}} health
 * @property {{name:string, role:string, phone:string, email:string}}[] contacts
 * @property {{name:string, date:string, nextDate:string|null, clinic:string, verified:boolean}[]} vaccinations
 * @property {PetPublicVisibility} publicVisibility
 * @property {string} createdAt ISO 8601 date-time
 * @property {string} updatedAt ISO 8601 date-time
 */

/**
 * @typedef {Object} PetMemberPermissions
 * @property {boolean} view
 * @property {boolean} create
 * @property {boolean} update
 * @property {boolean} delete
 *
 * @typedef {Object} PetMember
 * @property {string} id
 * @property {string} email
 * @property {string} name
 * @property {'owner'|'editor'|'viewer'|'custom'} role
 * @property {'active'|'invited'} status
 * @property {PetMemberPermissions} permissions
 */

/** @type {PetRecord[]} */
const PET_DEMO_DATA = [
  {
    id: 'milo', ownerId: 'owner-an', petId: 'MP-6FB9E274928FF98F670CFF6AA342BBB8',
    microchipNumber: '985141004567891', name: 'Milo', species: 'dog', breed: 'Golden Retriever',
    sex: 'male', birthDate: '2024-09-15', weightKg: 28, coatColor: 'Vàng kem',
    distinguishingMarks: ['Đốm trắng ở ngực', 'Tai chảy xệ'], status: 'active', verified: true, lost: false,
    backgroundColor: '#F4E3C8',
    adoptionDate: '2025-02-02',
    health: { condition: 'Khỏe mạnh', allergies: 'Không ghi nhận', medication: 'Phòng ve, rận hàng tháng', updatedAt: '2026-12-10' },
    contacts: [
      { name: 'Nguyễn Văn An', role: 'Chủ nuôi', phone: '0912 345 678', email: 'an.nguyen@example.com' },
      { name: 'Lan Anh', role: 'Người chăm sóc', phone: '0902 111 222', email: 'lan.anh@example.com' }
    ],
    vaccinations: [
      { name: 'Vắc xin dại', date: '2025-12-21', nextDate: '2026-12-21', clinic: 'PetHealth Cầu Giấy', verified: true },
      { name: 'Vắc xin 5 bệnh', date: '2026-08-02', nextDate: '2027-08-02', clinic: 'PetHealth Cầu Giấy', verified: true }
    ],
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2025-02-02T08:30:00+07:00', updatedAt: '2026-12-10T10:15:00+07:00'
  },
  {
    id: 'mochi', ownerId: 'owner-an', petId: 'MP-2553A3E542D098B28E4C818FEA25CA21',
    microchipNumber: '981020036784512', name: 'Mochi', species: 'cat', breed: 'Anh lông ngắn',
    sex: 'female', birthDate: '2025-10-10', weightKg: 4.2, coatColor: 'Xám xanh',
    distinguishingMarks: ['Đuôi tròn', 'Mắt xanh lá'], status: 'active', verified: true, lost: false,
    backgroundColor: '#E6EEF8',
    adoptionDate: '2025-12-20',
    health: { condition: 'Khỏe mạnh', allergies: 'Không ghi nhận', medication: 'Tẩy giun mỗi 3 tháng', updatedAt: '2026-11-12' },
    contacts: [{ name: 'Nguyễn Văn An', role: 'Chủ nuôi', phone: '0912 345 678', email: 'an.nguyen@example.com' }],
    vaccinations: [
      { name: 'Vắc xin 4 bệnh mèo', date: '2026-08-10', nextDate: '2027-08-10', clinic: 'AT Pet Care', verified: true }
    ],
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2026-01-05T09:20:00+07:00', updatedAt: '2026-11-12T18:40:00+07:00'
  },
  {
    id: 'bong', ownerId: 'owner-an', petId: 'MP-675BB5B75047379FF9113E89394F60C1',
    microchipNumber: null, name: 'Bông', species: 'rabbit', breed: 'Hà Lan',
    sex: 'female', birthDate: '2026-04-10', weightKg: 1.6, coatColor: 'Trắng xám',
    distinguishingMarks: ['Tai đen', 'Vệt nâu ở mũi'], status: 'active', verified: true, lost: false,
    backgroundColor: '#FBE7E1',
    adoptionDate: '2026-05-03',
    health: { condition: 'Ổn định', allergies: 'Không ghi nhận', medication: 'Bổ sung vitamin C qua chế độ ăn', updatedAt: '2026-11-20' },
    contacts: [{ name: 'Nguyễn Văn An', role: 'Chủ nuôi', phone: '0912 345 678', email: 'an.nguyen@example.com' }],
    vaccinations: [{ name: 'Tẩy ký sinh trùng', date: '2026-11-15', nextDate: '2027-02-15', clinic: 'Phòng khám Exotic', verified: false }],
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2026-05-03T14:00:00+07:00', updatedAt: '2026-11-20T11:25:00+07:00'
  },
  {
    id: 'nala', ownerId: 'owner-an', petId: 'MP-F0BB5DE30D389AB81E29A8816144ACF2',
    microchipNumber: '941000029876543', name: 'Nala', species: 'dog', breed: 'Corgi',
    sex: 'female', birthDate: '2023-05-05', weightKg: 11, coatColor: 'Vàng trắng',
    distinguishingMarks: ['Chân ngắn', 'Ngực trắng'], status: 'active', verified: true, lost: true,
    backgroundColor: '#F7E8D5',
    adoptionDate: '2023-08-01',
    health: { condition: 'Đang theo dõi khớp', allergies: 'Không ghi nhận', medication: 'Bổ trợ khớp theo chỉ định', updatedAt: '2026-12-08' },
    contacts: [
      { name: 'Nguyễn Văn An', role: 'Chủ nuôi', phone: '0912 345 678', email: 'an.nguyen@example.com' },
      { name: 'Minh Tuấn', role: 'Người chăm sóc', phone: '0933 444 555', email: 'minh.tuan@example.com' }
    ],
    vaccinations: [
      { name: 'Vắc xin dại', date: '2026-06-18', nextDate: '2027-06-18', clinic: 'Sami Pet Clinic', verified: true },
      { name: 'Vắc xin 5 bệnh', date: '2026-06-18', nextDate: '2027-06-18', clinic: 'Sami Pet Clinic', verified: true }
    ],
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2024-06-18T16:10:00+07:00', updatedAt: '2026-12-08T09:05:00+07:00'
  },
  {
    id: 'coco', ownerId: 'owner-an', petId: 'MP-81A79808AFBCA96DFE0E3B75CE953DB0',
    microchipNumber: null, name: 'Coco', species: 'cat', breed: 'Mướp',
    sex: 'male', birthDate: '2025-06-20', weightKg: 3.5, coatColor: 'Xám vằn',
    distinguishingMarks: ['Đuôi dài có vằn'], status: 'active', verified: false, lost: false,
    backgroundColor: '#E8EDF1',
    adoptionDate: '2025-07-01',
    health: { condition: 'Khỏe mạnh', allergies: 'Chưa xác định', medication: 'Chưa có', updatedAt: '2026-10-30' },
    contacts: [{ name: 'Nguyễn Văn An', role: 'Chủ nuôi', phone: '0912 345 678', email: 'an.nguyen@example.com' }],
    vaccinations: [{ name: 'Vắc xin 4 bệnh mèo', date: '2026-06-20', nextDate: '2027-06-20', clinic: 'Tự khai báo', verified: false }],
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2025-07-01T13:45:00+07:00', updatedAt: '2026-10-30T15:20:00+07:00'
  },
  {
    id: 'luna', ownerId: 'owner-an', petId: 'MP-2E5717F1FC92FF01F9C024FB3308EE23',
    microchipNumber: '643094100012345', name: 'Luna', species: 'cat', breed: 'Mèo ta',
    sex: 'female', birthDate: '2024-04-12', weightKg: 3.8, coatColor: 'Tam thể',
    distinguishingMarks: ['Vệt trắng trên mũi', 'Đuôi đen'], status: 'active', verified: true, lost: false,
    backgroundColor: '#F5E9E5',
    adoptionDate: '2024-08-20',
    health: { condition: 'Khỏe mạnh', allergies: 'Dị ứng nhẹ với nước rửa hương nặng', medication: 'Dùng sữa tắm không hương', updatedAt: '2026-12-03' },
    contacts: [{ name: 'Nguyễn Văn An', role: 'Chủ nuôi', phone: '0912 345 678', email: 'an.nguyen@example.com' }],
    vaccinations: [
      { name: 'Vắc xin 4 bệnh mèo', date: '2026-04-12', nextDate: '2027-04-12', clinic: 'Paws Animal Clinic', verified: true },
      { name: 'Vắc xin dại', date: '2026-04-12', nextDate: '2027-04-12', clinic: 'Paws Animal Clinic', verified: true }
    ],
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: true },
    createdAt: '2024-08-20T10:00:00+07:00', updatedAt: '2026-12-03T14:30:00+07:00'
  },
  {
    id: 'toto', ownerId: 'owner-an', petId: 'MP-7EAD70AFC7E18306841DFF0314C2AB30',
    microchipNumber: '900085012345678', name: 'Toto', species: 'bird', breed: 'Vẹt Yến Phụng',
    sex: 'male', birthDate: '2025-03-08', weightKg: 0.055, coatColor: 'Xanh vàng',
    distinguishingMarks: ['Vạch đen quanh cổ', 'Đốm đỏ trên mỏ'], status: 'active', verified: true, lost: false,
    backgroundColor: '#EAF5E4',
    adoptionDate: '2025-06-10',
    health: { condition: 'Khỏe mạnh', allergies: 'Không ghi nhận', medication: 'Khoáng và vitamin chim định kỳ', updatedAt: '2026-11-28' },
    contacts: [{ name: 'Nguyễn Văn An', role: 'Chủ nuôi', phone: '0912 345 678', email: 'an.nguyen@example.com' }],
    vaccinations: [{ name: 'Kiểm tra sức khỏe chim cảnh', date: '2026-10-08', nextDate: '2027-04-08', clinic: 'Cơ sở chim cảnh', verified: true }],
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2025-06-10T09:30:00+07:00', updatedAt: '2026-11-28T08:45:00+07:00'
  }
];

const PET_SPECIES_LABELS = { dog: 'Chó', cat: 'Mèo', rabbit: 'Thỏ', bird: 'Chim', other: 'Khác' };
const PET_SEX_LABELS = { male: 'Đực', female: 'Cái', unknown: 'Chưa rõ' };
const PET_DEMO_CURRENT_OWNER_ID = 'owner-an';

function petAgeAt(birthDate, now = new Date()) {
  const birth = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return 'Chưa rõ';
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth();
  if (now.getDate() < birth.getDate()) months -= 1;
  if (months >= 12) return `${Math.floor(months / 12)} tuổi`;
  return months > 0 ? `${months} tháng` : 'Vừa sinh';
}

function petToProfile(pet) {
  return {
    id: pet.id,
    name: pet.name,
    species: PET_SPECIES_LABELS[pet.species],
    breed: pet.breed,
    age: petAgeAt(pet.birthDate),
    weight: pet.weightKg === null ? 'Chưa cập nhật' : `${String(pet.weightKg).replace('.', ',')} kg`,
    code: pet.petId,
    bg: pet.backgroundColor,
    hasId: pet.petId !== null,
    cta: 'Đặt lịch khám',
    ctaHref: `vet-booking.html?pet=${pet.id}`
  };
}

function petOwner(pet) {
  return pet.contacts.find((contact) => contact.role === 'Chủ nuôi') || pet.contacts[0] || null;
}

function petSharing(pet) {
  const members = PetMembers.list(pet).filter((member) => member.role !== 'owner');
  return {
    owner: petOwner(pet),
    memberCount: members.length,
    invitedCount: members.filter((member) => member.status === 'invited').length,
    members
  };
}

function petHistory(pet) {
  const history = [
    {
      id: `${pet.id}-adopted`,
      type: 'adoption',
      date: pet.adoptionDate,
      title: 'Nhận nuôi',
      detail: `${pet.name} được bàn giao cho chủ hiện tại.`
    },
    {
      id: `${pet.id}-created`,
      type: 'petid',
      date: pet.createdAt.slice(0, 10),
      title: 'Tạo hồ sơ PetID',
      detail: `Kích hoạt mã ${pet.petId}.`
    },
    {
      id: `${pet.id}-health`,
      type: 'health',
      date: pet.health.updatedAt,
      title: 'Cập nhật sức khỏe',
      detail: `${pet.health.condition} · ${pet.health.medication}`
    },
    ...pet.vaccinations.map((item, index) => ({
      id: `${pet.id}-vaccine-${index}`,
      type: 'vaccine',
      date: item.date,
      title: item.name,
      detail: `${item.clinic} · ${item.verified ? 'Đã xác nhận' : 'Tự khai báo'}`
    }))
  ];
  try {
    const adoptionPosts = JSON.parse(localStorage.getItem('mypet_adopt_posts') || '[]');
    adoptionPosts.filter((post) => post.petId === pet.id).forEach((post) => {
      history.push({
        id: post.id,
        type: 'adoption-post',
        date: post.createdAt.slice(0, 10),
        title: 'Đăng tin cho nhận nuôi',
        detail: post.status === 'active' ? 'Tin đang hiển thị trong phiên demo.' : 'Tin đã đóng.'
      });
    });
    const transferRequests = JSON.parse(localStorage.getItem('mypet_transfer_requests') || '[]');
    transferRequests.filter((request) => request.petId === pet.id).forEach((request) => {
      history.push({
        id: request.id,
        type: 'transfer',
        date: request.createdAt.slice(0, 10),
        title: 'Yêu cầu chuyển chủ',
        detail: `Chờ ${request.receiverName} xác nhận · ${request.status === 'pending' ? 'Đang chờ' : 'Hoàn tất'}`
      });
    });
  } catch (error) {
    console.warn('[MyPet] Không thể đọc lịch sử hồ sơ demo.', error);
  }
  return history.sort((a, b) => b.date.localeCompare(a.date));
}

const PetDemoData = (() => {
  const petIdPattern = /^MP-[0-9A-F]{32}$/;
  const microchipPattern = /^[0-9]{15}$/;
  for (const pet of PET_DEMO_DATA) {
    if (!petIdPattern.test(pet.petId)) throw new TypeError(`PetID demo không hợp lệ: ${pet.petId}`);
    if (pet.microchipNumber !== null && !microchipPattern.test(pet.microchipNumber)) {
      throw new TypeError(`Microchip demo không hợp lệ: ${pet.microchipNumber}`);
    }
  }
  return {
    all: () => PET_DEMO_DATA.slice(),
    owned: () => PET_DEMO_DATA.filter((pet) => pet.ownerId === PET_DEMO_CURRENT_OWNER_ID),
    findById: (id) => PET_DEMO_DATA.find((pet) => pet.id === id) || null,
    findByIdentifier: (value) => {
      const normalized = String(value).trim().toUpperCase();
      return PET_DEMO_DATA.find((pet) =>
        pet.status === 'active' && (pet.petId === normalized || pet.microchipNumber === normalized)) || null;
    },
    toProfileList: () => PET_DEMO_DATA.map(petToProfile),
    ownership: (id) => {
      const pet = PET_DEMO_DATA.find((item) => item.id === id);
      return pet ? petSharing(pet) : null;
    },
    history: (id) => {
      const pet = PET_DEMO_DATA.find((item) => item.id === id);
      return pet ? petHistory(pet) : [];
    }
  };
})();

const PET_MEMBER_ROLE_PERMISSIONS = {
  owner: { view: true, create: true, update: true, delete: true },
  editor: { view: true, create: true, update: true, delete: false },
  viewer: { view: true, create: false, update: false, delete: false },
  custom: { view: true, create: false, update: false, delete: false }
};

const PetMembers = (() => {
  const KEY = 'mypet_pet_members_v1';
  const clonePermissions = (permissions) => ({ ...permissions });

  function readAll() {
    try {
      const stored = JSON.parse(localStorage.getItem(KEY) || '{}');
      return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
    } catch (error) {
      console.warn('[MyPet] Không thể đọc phân quyền thành viên demo.', error);
      return {};
    }
  }

  function defaults(pet) {
    const owner = pet.contacts[0];
    return [
      {
        id: `owner-${pet.ownerId}`,
        email: owner?.email || '',
        name: owner?.name || 'Chủ sở hữu',
        role: 'owner',
        status: 'active',
        permissions: clonePermissions(PET_MEMBER_ROLE_PERMISSIONS.owner)
      },
      ...pet.contacts.slice(1).map((contact, index) => ({
        id: `member-${pet.id}-${index}`,
        email: contact.email,
        name: contact.name,
        role: 'editor',
        status: 'active',
        permissions: clonePermissions(PET_MEMBER_ROLE_PERMISSIONS.editor)
      }))
    ];
  }

  function list(pet) {
    const stored = readAll()[pet.id];
    if (Array.isArray(stored)) return stored.map((member) => ({
      ...member,
      ...(member.role === 'owner' ? {
        id: `owner-${pet.ownerId}`,
        email: petOwner(pet)?.email || '',
        name: petOwner(pet)?.name || 'Chủ sở hữu',
        status: 'active',
        permissions: clonePermissions(PET_MEMBER_ROLE_PERMISSIONS.owner)
      } : { permissions: { ...member.permissions } })
    }));
    return defaults(pet);
  }

  function save(petId, members) {
    const all = readAll();
    all[petId] = members;
    localStorage.setItem(KEY, JSON.stringify(all));
  }

  function upsert(petIds, member) {
    petIds.forEach((petId) => {
      const pet = PetDemoData.findById(petId);
      if (!pet) return;
      const members = list(pet);
      const index = members.findIndex((item) => item.email.toLocaleLowerCase('vi') === member.email.toLocaleLowerCase('vi'));
      if (index >= 0 && members[index].role === 'owner') return;
      const saved = { ...member, permissions: clonePermissions(member.permissions) };
      if (index >= 0) members[index] = { ...members[index], ...saved, status: members[index].role === 'owner' ? 'active' : saved.status };
      else members.push(saved);
      save(petId, members);
    });
  }

  function remove(petId, memberId) {
    const pet = PetDemoData.findById(petId);
    if (!pet) return;
    save(petId, list(pet).filter((member) => member.id !== memberId || member.role === 'owner'));
  }

  function directory() {
    const members = new Map();
    PetDemoData.owned().forEach((pet) => {
      list(pet).forEach((member) => {
        if (member.role === 'owner' || !member.email) return;
        const key = member.email.toLocaleLowerCase('vi');
        if (!members.has(key)) {
          members.set(key, {
            id: member.id,
            email: member.email,
            name: member.name || '',
            status: member.status,
            petIds: []
          });
        }
        members.get(key).petIds.push(pet.id);
      });
    });
    return [...members.values()].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  }

  function permissionsFor(email) {
    return Object.fromEntries(PetDemoData.owned().map((pet) => {
      const member = list(pet).find((item) => item.email.toLocaleLowerCase('vi') === email.toLocaleLowerCase('vi'));
      return [pet.id, member ? { assigned: true, role: member.role, status: member.status, permissions: { ...member.permissions } } : {
        assigned: false,
        role: 'viewer',
        status: 'invited',
        permissions: { ...PET_MEMBER_ROLE_PERMISSIONS.viewer }
      }];
    }));
  }

  function replaceAssignments(email, name, assignments) {
    PetDemoData.owned().forEach((pet) => {
      const members = list(pet);
      const index = members.findIndex((item) => item.email.toLocaleLowerCase('vi') === email.toLocaleLowerCase('vi'));
      const assignment = assignments[pet.id];
      if (!assignment || !assignment.assigned) {
        if (index >= 0 && members[index].role !== 'owner') members.splice(index, 1);
      } else if (index < 0) {
        members.push({
          id: `member-${pet.id}-${Date.now().toString(16)}`,
          email,
          name,
          role: assignment.role,
          status: assignment.status || 'invited',
          permissions: { ...assignment.permissions }
        });
      } else if (members[index].role !== 'owner') {
        members[index] = { ...members[index], name, role: assignment.role, status: assignment.status || members[index].status, permissions: { ...assignment.permissions } };
      }
      save(pet.id, members);
    });
  }

  function removeEverywhere(email) {
    PetDemoData.owned().forEach((pet) => {
      save(pet.id, list(pet).filter((member) =>
        member.role === 'owner' || member.email.toLocaleLowerCase('vi') !== email.toLocaleLowerCase('vi')));
    });
  }

  return { list, save, upsert, remove, directory, permissionsFor, replaceAssignments, removeEverywhere, roles: PET_MEMBER_ROLE_PERMISSIONS };
})();
