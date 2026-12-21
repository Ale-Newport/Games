import type { LocalizedText } from '../../../core/i18n';
import type { SheetSource } from './sheets';

// Preserve the original sheet and its answer indices for historical runs.
// The ranking bands are editorial estimates, including the added elements.
export function reviewedSheet(s: SheetSource): SheetSource {
  const id = s.id + '-v3';
  switch (s.id) {
    case 'element':
      return {
        ...s,
        id,
        b: 'bromine|bromo',
        d: [
          s.d,
          'yttrium|itrio',
          'zirconium|circonio/zirconio',
          'cadmium|cadmio',
          'barium|bario',
          'neodymium|neodimio',
          'manganese|manganeso',
          'polonium|polonio',
          'francium|francio',
          'americium|americio',
          'europium|europio',
          'neptunium|neptunio',
          'curium|curio',
          'californium|californio',
          'einsteinium|einsteinio/einstenio',
        ].join(';'),
        e: [
          s.e,
          'scandium|escandio',
          'niobium|niobio',
          'technetium|tecnecio',
          'ruthenium|rutenio',
          'indium|indio',
          'tellurium|telurio',
          'rubidium|rubidio',
          'strontium|estroncio',
          'lanthanum|lantano',
          'cerium|cerio',
          'praseodymium|praseodimio',
          'samarium|samario',
          'gadolinium|gadolinio',
          'terbium|terbio',
          'dysprosium|disprosio',
          'holmium|holmio',
          'erbium|erbio',
          'thulium|tulio',
          'ytterbium|iterbio',
          'lutetium|lutecio',
          'hafnium|hafnio',
          'tantalum|tantalio/tántalo',
          'rhenium|renio',
          'thallium|talio',
          'actinium|actinio',
          'protactinium|protactinio',
          'berkelium|berkelio',
          'fermium|fermio',
          'mendelevium|mendelevio',
          'nobelium|nobelio',
          'lawrencium|lawrencio/laurencio',
          'rutherfordium|rutherfordio',
          'dubnium|dubnio',
          'seaborgium|seaborgio',
          'bohrium|bohrio',
          'hassium|hasio/hassio',
          'meitnerium|meitnerio',
          'darmstadtium|darmstatio/darmstadtio',
          'roentgenium|roentgenio',
          'copernicium|copernicio',
          'flerovium|flerovio',
          'livermorium|livermorio',
        ].join(';'),
        f: [s.f, 'nihonium|nihonio', 'moscovium|moscovio', 'tennessine|teneso/tennesso'].join(';'),
        fact: {
          en: 'The last four names approved in 2016 were nihonium, moscovium, tennessine and oganesson.',
          es: 'Los cuatro nombres aprobados en 2016 corresponden al nihonio, el moscovio, el teneso y el oganesón.',
        },
      };
    case 'insect':
      return { ...s, id, b: 'fruit fly|mosca de la fruta;silkworm|gusano de seda' };
    case 'south-american-country':
      return {
        ...s,
        id,
        q: {
          en: 'Name a sovereign country in South America',
          es: 'Nombra un país soberano de América del Sur',
        },
        a: 'brazil|brasil;argentina|argentina;colombia|colombia',
        b: 'peru|perú;chile|chile',
        c: 'venezuela|venezuela;ecuador|ecuador',
        d: 'bolivia|bolivia;uruguay|uruguay',
        e: 'paraguay|paraguay;guyana|guyana',
        f: 'suriname/surinam|surinam/suriname',
        fact: {
          en: 'Bolivia and Paraguay are the two landlocked countries in South America.',
          es: 'Bolivia y Paraguay son los dos países de América del Sur sin salida al mar.',
        },
      };
    case 'weather':
      return { ...s, id, b: 'rainbow|arcoíris' };
    case 'sea-creature':
      return {
        ...s,
        id,
        b: 'seahorse|caballito de mar/hipocampo',
        q: { en: 'Name a real marine animal', es: 'Nombra un animal marino real' },
      };
    default:
      return s;
  }
}

// Shown only after a legacy prompt, in the chosen question language.
export const legacyNotes: Partial<Record<string, LocalizedText>> = {
  element: {
    en: 'Legacy scoring includes two mistakes. Water is a compound and kryptonite is fictional.',
    es: 'La puntuación antigua conserva dos errores. El agua es un compuesto y la kriptonita es ficticia.',
  },
  insect: {
    en: 'Legacy scoring includes spiders and scorpions. Both are arachnids.',
    es: 'La puntuación antigua incluye arañas y escorpiones. Ambos son arácnidos.',
  },
  'south-american-country': {
    en: 'Legacy scoring includes Mexico, in North America, and several territories. The current list has 12 sovereign countries.',
    es: 'La puntuación antigua incluye México, en América del Norte, y varios territorios. La lista actual reúne 12 países soberanos.',
  },
  weather: {
    en: 'The old list accepts a fictional shark tornado.',
    es: 'La lista antigua admite un tornado de tiburones ficticio.',
  },
  'sea-creature': {
    en: 'Legacy scoring includes two mythical creatures, the mermaid and the kraken.',
    es: 'La puntuación antigua incluye dos criaturas míticas, la sirena y el kraken.',
  },
};
