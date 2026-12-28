function normalizeText(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function matchesSearch(item, search) {
  const haystack = normalizeText([item.name, item.neighborhood, item.address, ...(item.notes ?? [])].filter(Boolean).join(' '));
  return normalizeText(search)
    .split(' ')
    .every((word) => haystack.includes(word));
}

function filterMasses(masses, { day, neighborhood, search = '' }) {
  return masses
    .filter(
      (mass) =>
        mass.day === day && (!neighborhood || mass.neighborhood === neighborhood) && matchesSearch(mass, search)
    )
    .sort(
      (a, b) => (a.time ?? '99').localeCompare(b.time ?? '99') || a.name.localeCompare(b.name, 'pt-BR')
    );
}

/** Groups already filtered masses by time; masses without a time come last. */
function groupMassesByTime(masses) {
  const groups = [];

  for (const mass of masses) {
    const last = groups[groups.length - 1];

    if (last && last.time === mass.time) {
      last.masses.push(mass);
    } else {
      groups.push({ time: mass.time, masses: [mass] });
    }
  }

  return groups;
}

/** Places whose text names no specific day (days === null) are kept for every day. */
function filterConfessions(confessions, { day, neighborhood, search = '' }) {
  return confessions
    .filter(
      (place) =>
        (place.days === null || place.days.includes(day)) &&
        (!neighborhood || place.neighborhood === neighborhood) &&
        matchesSearch(place, search)
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

function listNeighborhoods(items) {
  return [...new Set(items.map((item) => item.neighborhood).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR')
  );
}

module.exports = { filterConfessions, filterMasses, groupMassesByTime, listNeighborhoods };
