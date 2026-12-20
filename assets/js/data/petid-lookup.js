async function lookupPetId(code) {
  const pet = PetDemoData.findByIdentifier(code);
  if (!pet) return { status: 'unavailable' };
  return { status: 'found', pet: {
    name: pet.name,
    species: PET_SPECIES_LABELS[pet.species],
    breed: pet.breed,
    distinguishingMarks: pet.distinguishingMarks.join(', '),
    microchipNumber: pet.microchipNumber,
    verified: pet.verified,
    lost: pet.lost,
    publicVisibility: pet.publicVisibility
  } };
}
