import { consonants, finalSounds } from '.';

const { finals, sameSound, notFinals, toneSections } = finalSounds;

describe('final sounds', () => {
  it('has the five live and three dead finals of the source', () => {
    expect(finals.filter(({ type }) => type === 'live').map(({ letter }) => letter)).toEqual(['ง', 'น', 'ม', 'ย', 'ว']);
    expect(finals.filter(({ type }) => type === 'dead').map(({ letter }) => letter)).toEqual(['ก', 'ด', 'บ']);
  });

  it("names each final in Burmese by its letter's name with အသတ်, as the consonant chart spells the name", () => {
    finals.forEach(({ letter, pronunciation }) => {
      const letterName = consonants.find(({ character }) => character === letter)?.words[0]?.pronunciation ?? '';

      expect(pronunciation, letter).toMatch(/အသတ်$/);
      expect(letterName.startsWith(pronunciation.replace(/အသတ်$/, '')), letter).toBe(true);
    });
  });

  it('places every consonant once: as a final, sounding like one, or never a final', () => {
    const placed = [...finals.map(({ letter }) => letter), ...sameSound.flatMap(({ letters }) => letters), ...notFinals];

    expect([...placed].sort()).toEqual(consonants.map(({ character }) => character).sort());
    sameSound.forEach(({ final }) => expect(finals.map(({ letter }) => letter)).toContain(final));
  });

  it('marks the eight finals and the extra live finals as mostly used, not the other groups', () => {
    expect(finalSounds.types.live.mostlyUsed && finalSounds.types.dead.mostlyUsed).toBe(true);
    expect(sameSound.filter(({ mostlyUsed }) => mostlyUsed).map(({ final }) => final)).toEqual(['น']);
  });

  it("gives only the dead-final rules the owner's Burmese hint, by tone", () => {
    const hints = toneSections.flatMap(({ rules }) => rules.filter(({ burmese }) => burmese));

    expect(hints.map(({ tone, burmese }) => [tone, burmese])).toEqual([
      ['low', 'း မပါအသံ'],
      ['high', 'း အသံ'],
      ['falling', '့ အသံ'],
    ]);
  });

  it('states the rules without example words', () => {
    toneSections.forEach((section) => expect(Object.keys(section).sort(), section.id).not.toContain('words'));
  });
});
