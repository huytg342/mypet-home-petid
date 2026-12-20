const PETID_DEMO_PETS = [
  {
    petId: 'MP-6FB9E274928FF98F670CFF6AA342BBB8',
    microchipNumber: '985141004567891',
    name: 'Milo',
    species: 'Chó',
    breed: 'Golden Retriever',
    distinguishingMarks: 'Đốm trắng ở ngực, tai chảy xệ',
    verified: true,
    lost: false,
    publicVisibility: { microchipNumber: false }
  },
  {
    petId: 'MP-2553A3E542D098B28E4C818FEA25CA21',
    microchipNumber: '981020036784512',
    name: 'Mochi',
    species: 'Mèo',
    breed: 'Anh lông ngắn',
    distinguishingMarks: 'Đuôi tròn, mắt xanh lá',
    verified: true,
    lost: false,
    publicVisibility: { microchipNumber: false }
  },
  {
    petId: 'MP-675BB5B75047379FF9113E89394F60C1',
    microchipNumber: null,
    name: 'Bông',
    species: 'Thỏ',
    breed: 'Hà Lan',
    distinguishingMarks: 'Tai đen, vệt nâu ở mũi',
    verified: true,
    lost: false,
    publicVisibility: { microchipNumber: false }
  },
  {
    petId: 'MP-F0BB5DE30D389AB81E29A8816144ACF2',
    microchipNumber: '941000029876543',
    name: 'Nala',
    species: 'Chó',
    breed: 'Corgi',
    distinguishingMarks: 'Chân ngắn, ngực trắng',
    verified: true,
    lost: true,
    publicVisibility: { microchipNumber: false }
  },
  {
    petId: 'MP-81A79808AFBCA96DFE0E3B75CE953DB0',
    microchipNumber: null,
    name: 'Coco',
    species: 'Mèo',
    breed: 'Mướp',
    distinguishingMarks: 'Đuôi dài có vằn',
    verified: false,
    lost: false,
    publicVisibility: { microchipNumber: false }
  }
];

async function lookupPetId(code) {
  const pet = PETID_DEMO_PETS.find((item) =>
    item.petId === code || item.microchipNumber === code);
  if (!pet) return { status: 'unavailable' };
  return { status: 'found', pet };
}
