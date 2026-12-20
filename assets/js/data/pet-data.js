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
 * @property {PetPublicVisibility} publicVisibility
 * @property {string} createdAt ISO 8601 date-time
 * @property {string} updatedAt ISO 8601 date-time
 */

/** @type {PetRecord[]} */
const PET_DEMO_DATA = [
  {
    id: 'milo', ownerId: 'owner-an', petId: 'MP-6FB9E274928FF98F670CFF6AA342BBB8',
    microchipNumber: '985141004567891', name: 'Milo', species: 'dog', breed: 'Golden Retriever',
    sex: 'male', birthDate: '2024-09-15', weightKg: 28, coatColor: 'Vàng kem',
    distinguishingMarks: ['Đốm trắng ở ngực', 'Tai chảy xệ'], status: 'active', verified: true, lost: false,
    backgroundColor: '#F4E3C8',
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2025-02-02T08:30:00+07:00', updatedAt: '2026-12-10T10:15:00+07:00'
  },
  {
    id: 'mochi', ownerId: 'owner-binh', petId: 'MP-2553A3E542D098B28E4C818FEA25CA21',
    microchipNumber: '981020036784512', name: 'Mochi', species: 'cat', breed: 'Anh lông ngắn',
    sex: 'female', birthDate: '2025-10-10', weightKg: 4.2, coatColor: 'Xám xanh',
    distinguishingMarks: ['Đuôi tròn', 'Mắt xanh lá'], status: 'active', verified: true, lost: false,
    backgroundColor: '#E6EEF8',
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2026-01-05T09:20:00+07:00', updatedAt: '2026-11-12T18:40:00+07:00'
  },
  {
    id: 'bong', ownerId: 'owner-binh', petId: 'MP-675BB5B75047379FF9113E89394F60C1',
    microchipNumber: null, name: 'Bông', species: 'rabbit', breed: 'Hà Lan',
    sex: 'female', birthDate: '2026-04-10', weightKg: 1.6, coatColor: 'Trắng xám',
    distinguishingMarks: ['Tai đen', 'Vệt nâu ở mũi'], status: 'active', verified: true, lost: false,
    backgroundColor: '#FBE7E1',
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2026-05-03T14:00:00+07:00', updatedAt: '2026-11-20T11:25:00+07:00'
  },
  {
    id: 'nala', ownerId: 'owner-an', petId: 'MP-F0BB5DE30D389AB81E29A8816144ACF2',
    microchipNumber: '941000029876543', name: 'Nala', species: 'dog', breed: 'Corgi',
    sex: 'female', birthDate: '2023-05-05', weightKg: 11, coatColor: 'Vàng trắng',
    distinguishingMarks: ['Chân ngắn', 'Ngực trắng'], status: 'active', verified: true, lost: true,
    backgroundColor: '#F7E8D5',
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2024-06-18T16:10:00+07:00', updatedAt: '2026-12-08T09:05:00+07:00'
  },
  {
    id: 'coco', ownerId: 'owner-an', petId: 'MP-81A79808AFBCA96DFE0E3B75CE953DB0',
    microchipNumber: null, name: 'Coco', species: 'cat', breed: 'Mướp',
    sex: 'male', birthDate: '2025-06-20', weightKg: 3.5, coatColor: 'Xám vằn',
    distinguishingMarks: ['Đuôi dài có vằn'], status: 'active', verified: false, lost: false,
    backgroundColor: '#E8EDF1',
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2025-07-01T13:45:00+07:00', updatedAt: '2026-10-30T15:20:00+07:00'
  },
  {
    id: 'luna', ownerId: 'owner-linh', petId: 'MP-2E5717F1FC92FF01F9C024FB3308EE23',
    microchipNumber: '643094100012345', name: 'Luna', species: 'cat', breed: 'Mèo ta',
    sex: 'female', birthDate: '2024-04-12', weightKg: 3.8, coatColor: 'Tam thể',
    distinguishingMarks: ['Vệt trắng trên mũi', 'Đuôi đen'], status: 'active', verified: true, lost: false,
    backgroundColor: '#F5E9E5',
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: true },
    createdAt: '2024-08-20T10:00:00+07:00', updatedAt: '2026-12-03T14:30:00+07:00'
  },
  {
    id: 'toto', ownerId: 'owner-linh', petId: 'MP-7EAD70AFC7E18306841DFF0314C2AB30',
    microchipNumber: '900085012345678', name: 'Toto', species: 'bird', breed: 'Vẹt Yến Phụng',
    sex: 'male', birthDate: '2025-03-08', weightKg: 0.055, coatColor: 'Xanh vàng',
    distinguishingMarks: ['Vạch đen quanh cổ', 'Đốm đỏ trên mỏ'], status: 'active', verified: true, lost: false,
    backgroundColor: '#EAF5E4',
    publicVisibility: { name: true, breed: true, coatColor: true, distinguishingMarks: true, microchipNumber: false },
    createdAt: '2025-06-10T09:30:00+07:00', updatedAt: '2026-11-28T08:45:00+07:00'
  }
];

const PET_SPECIES_LABELS = { dog: 'Chó', cat: 'Mèo', rabbit: 'Thỏ', bird: 'Chim', other: 'Khác' };
const PET_SEX_LABELS = { male: 'Đực', female: 'Cái', unknown: 'Chưa rõ' };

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
    findById: (id) => PET_DEMO_DATA.find((pet) => pet.id === id) || null,
    findByIdentifier: (value) => {
      const normalized = String(value).trim().toUpperCase();
      return PET_DEMO_DATA.find((pet) =>
        pet.status === 'active' && (pet.petId === normalized || pet.microchipNumber === normalized)) || null;
    },
    toProfileList: () => PET_DEMO_DATA.map(petToProfile)
  };
})();
