// Added spellings and regional forms by prompt and primary English label.
// Each pair is English then Spanish, using the sheet slash separator.
export const additions: Readonly<
  Record<string, Readonly<Record<string, readonly [string, string]>>>
> = {
  bird: { goose: ['geese', ''] },
  fruit: { watermelon: ['', 'melón de agua'] },
  'african-country': {
    'south africa': ['republic of south africa', 'república de sudáfrica'],
    egypt: ['arab republic of egypt', 'república árabe de egipto'],
  },
  'kitchen-tool': { knife: ['knives', ''], fork: ['', 'tenedores'] },
  'winter-clothing': { scarf: ['scarves', ''] },
  'dog-breed': { 'german shepherd': ['alsatian', 'ovejero alemán/pastores alemanes'] },
  instrument: { drums: ['drum set/drum kit', 'batería de percusión'], violin: ['', 'violines'] },
  sport: { basketball: ['hoops', ''], soccer: ['association football', 'balompié'] },
  vegetable: { potato: ['potatoes', ''] },
  job: {
    teacher: ['schoolteacher', 'profesora/maestra/docente'],
    doctor: ['physician', 'médica/doctora'],
    firefighter: ['firemen', 'bombera'],
    'police officer': ['policemen/policewoman/policewomen', 'agente de policía'],
  },
  furniture: { 'chaise longue': ['chaise lounge', ''], divan: ['turkish divan', 'diván'] },
  'body-part': { foot: ['feet', ''], tooth: ['teeth', ''] },
  color: {
    red: ['', 'roja'],
    yellow: ['', 'amarilla'],
    black: ['', 'negra'],
    white: ['', 'blanca'],
  },
  'farm-animal': { pig: ['swine', 'cochino'] },
  'board-game': { chess: ['', 'juego de ajedrez'], checkers: ['', 'juego de damas'] },
  'planet-space': { moon: ['earth’s moon', 'luna terrestre'] },
  flower: { rose: ['roses', ''], tulip: ['', 'tulipanes'] },
  cheese: { parmesan: ['parmigiano reggiano', ''] },
  beach: { sunscreen: ['sunblock', 'bloqueador solar'], swimsuit: ['', 'malla'] },
  transport: { car: ['automobile', ''], bus: ['', 'ómnibus'], plane: ['', 'aeroplano/aviones'] },
  dessert: { cookie: ['biscuit', 'galletita'] },
  mammal: { wolf: ['wolves', ''], lion: ['', 'leones'] },
  drink: { juice: ['fruit juice', 'jugo de fruta/zumo de fruta'] },
  tree: { oak: ['oak tree', ''], pine: ['pine tree', ''] },
  spice: { pepper: ['', 'pimienta negra'] },
  'house-room': {
    office: ['home office', 'oficina en casa/office'],
    bathroom: ['restroom', 'cuarto de baño'],
  },
  language: { spanish: ['castilian', ''] },
  breakfast: { bacon: ['', 'panceta'] },
  mythical: { werewolf: ['werewolves', ''], dragon: ['', 'dragones'] },
  dinosaur: { 't rex': ['', 'tiranosaurio rex'] },
  camping: { flashlight: ['', 'linterna de mano'] },
  bread: { 'whole wheat': ['wholemeal bread/whole wheat bread', 'pan de trigo integral'] },
  'school-bag': { pencil: ['', 'lápices'], pen: ['ballpoint pen', ''] },
  sewing: { scissors: ['pair of scissors', ''] },
  playground: { tree: ['', 'árboles'], slide: ['', 'resbaladilla/toboganes'] },
  boats: { sailboat: ['', 'barco de vela'] },
  bathroom: { soap: ['bar of soap', 'jabones/pastilla de jabón'] },
};

// In older sets these aliases awarded a different band depending on language.
// Retain the specific labels chaise longue and trascocina for the other answers.
export function removeAlias(prompt: string, name: string) {
  if (prompt === 'furniture' && name === 'chaise longue') return 'divan';
  if (prompt === 'house-room' && name === 'scullery') return 'office';
  return undefined;
}
