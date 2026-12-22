// Keep scored dates and row offsets in events.json. These editorial notes
// specify which milestone the date represents. Only show links after locking.
interface Milestone {
  name: { en: string; es: string };
  clue: { en: string; es: string };
  detail?: { en: string; es: string };
  source: string;
  url: string;
}
export const milestones: Readonly<Partial<Record<string, Milestone>>> = {
  Q150995: {
    name: { en: 'Peace of Westphalia', es: 'Paz de Westfalia' },
    clue: {
      en: 'The treaties of Münster and Osnabrück ended the Thirty Years’ War.',
      es: 'Los tratados de Münster y Osnabrück pusieron fin a la guerra de los Treinta Años.',
    },
    source: 'UN Digital Library',
    url: 'https://digitallibrary.un.org/record/504689/files/Fromcivilstrife.pdf?ln=en#page=13',
  },
  Q21707860: {
    name: { en: 'Adoption of the Paris Agreement', es: 'Adopción del Acuerdo de París' },
    clue: {
      en: 'The climate conference in Paris adopted the agreement.',
      es: 'La conferencia sobre el clima celebrada en París adoptó el acuerdo.',
    },
    source: 'UN Treaty Collection',
    url: 'https://treaties.un.org/pages/ViewDetails.aspx?chapter=27&clang=_en&mtdsg_no=XXVII-7-d&src=treaty',
    detail: {
      en: 'It opened for signature in New York the following April.',
      es: 'Se abrió a la firma en Nueva York en abril del año siguiente.',
    },
  },
  Q838958: {
    name: { en: 'Adoption of the Rome Statute', es: 'Adopción del Estatuto de Roma' },
    clue: {
      en: 'A diplomatic conference adopted the statute of the International Criminal Court.',
      es: 'Una conferencia diplomática adoptó el estatuto de la Corte Penal Internacional.',
    },
    source: 'UN Treaty Collection',
    url: 'https://treaties.un.org/doc/source/publications/MTDSG/2004-vol.2-english.pdf#page=200',
  },
  Q182814: {
    name: { en: 'Signing of the Antarctic Treaty', es: 'Firma del Tratado Antártico' },
    clue: {
      en: 'Twelve countries signed the treaty in Washington.',
      es: 'Doce países firmaron el tratado en Washington.',
    },
    source: 'Secretariat of the Antarctic Treaty',
    url: 'https://www.ats.aq/e/antarctictreaty.html',
    detail: { en: 'It entered into force in 1961.', es: 'Entró en vigor en 1961.' },
  },
  Q186444: {
    name: {
      en: 'Opening for signature of the Nuclear Non-Proliferation Treaty',
      es: 'Apertura a la firma del Tratado de No Proliferación Nuclear',
    },
    clue: {
      en: 'The treaty opened for signature.',
      es: 'Se abrió el plazo para firmar el tratado.',
    },
    source: 'United Nations',
    url: 'https://www.un.org/en/conferences/treaty-on-the-non-proliferation-of-nuclear-weapons-npt-2026',
    detail: { en: 'It entered into force in 1970.', es: 'Entró en vigor en 1970.' },
  },
  Q324: {
    name: { en: 'Discovery of Uranus', es: 'Descubrimiento de Urano' },
    clue: {
      en: 'William Herschel spotted the seventh planet through a telescope.',
      es: 'William Herschel observó con un telescopio el séptimo planeta del sistema solar.',
    },
    source: 'NASA',
    url: 'https://science.nasa.gov/uranus/facts/',
    detail: {
      en: 'Herschel initially thought it might be a comet or a star.',
      es: 'Al principio, Herschel pensó que podía ser un cometa o una estrella.',
    },
  },
  Q332: {
    name: { en: 'Discovery of Neptune', es: 'Descubrimiento de Neptuno' },
    clue: {
      en: 'Johann Galle identified the eighth planet.',
      es: 'Johann Galle identificó el octavo planeta.',
    },
    source: 'NASA',
    url: 'https://science.nasa.gov/neptune/neptune-facts/',
    detail: {
      en: 'William Lassell spotted its moon Triton just seventeen days later.',
      es: 'Solo diecisiete días después, William Lassell observó su luna Tritón.',
    },
  },
  Q339: {
    name: { en: 'Discovery of Pluto', es: 'Descubrimiento de Plutón' },
    clue: {
      en: 'Clyde Tombaugh found Pluto at Lowell Observatory.',
      es: 'Clyde Tombaugh encontró Plutón en el observatorio Lowell.',
    },
    source: 'NASA',
    url: 'https://science.nasa.gov/resource/charon-discovery-image/',
  },
  Q611: {
    name: { en: 'The images that revealed Eris', es: 'Las imágenes que revelaron Eris' },
    clue: {
      en: 'The Samuel Oschin Telescope at Palomar took the discovery images.',
      es: 'El telescopio Samuel Oschin de Palomar tomó las imágenes del descubrimiento.',
    },
    source: 'NASA',
    url: 'https://science.nasa.gov/resource/eris-discovery-image/',
    detail: {
      en: 'The date is when the telescope took the images.',
      es: 'La fecha corresponde a la toma de las imágenes.',
    },
  },
  Q22133699: {
    name: { en: 'Planet Nine hypothesis', es: 'Hipótesis del Planeta Nueve' },
    clue: {
      en: 'Batygin and Brown presented evidence for a possible planet beyond Neptune.',
      es: 'Batygin y Brown presentaron indicios de un posible planeta más allá de Neptuno.',
    },
    source: 'NASA',
    url: 'https://science.nasa.gov/universe/exoplanets/far-beyond-pluto-a-possible-planet-nine-awaits-discovery/',
    detail: {
      en: 'The researchers inferred its possible presence from orbits.',
      es: 'Los investigadores dedujeron su posible existencia a partir de otras órbitas.',
    },
  },
  Q68: {
    name: { en: 'Construction of ENIAC', es: 'Construcción del ENIAC' },
    clue: {
      en: 'The team finished building this early electronic computer.',
      es: 'El equipo terminó de construir esta computadora electrónica pionera.',
    },
    source: 'Computer History Museum',
    url: 'https://www.computerhistory.org/revolution/birth-of-the-computer/4/78',
    detail: { en: 'Construction began in 1943.', es: 'La construcción comenzó en 1943.' },
  },
  Q1420: {
    name: { en: 'La Marquise', es: 'La Marquise' },
    clue: {
      en: 'De Dion, Bouton and Trépardoux built this steam car.',
      es: 'De Dion, Bouton y Trépardoux construyeron este automóvil de vapor.',
    },
    source: 'RM Sotheby’s',
    url: 'https://rmsothebys.com/auctions/hf11/lots/r153-1884-de-dionbouton-bouton-et-trepardoux-dosados-steam-runabout/',
  },
  Q11442: {
    name: { en: 'Rover safety bicycle', es: 'Bicicleta de seguridad Rover' },
    clue: {
      en: 'A Rover model combined a chain drive with a diamond frame.',
      es: 'Un modelo Rover combinó la transmisión por cadena con un cuadro en forma de rombo.',
    },
    source: 'Smithsonian',
    url: 'https://repository.si.edu/server/api/core/bitstreams/18eed3d2-9ec8-4ba5-8816-ef785b9413a2/content#page=25',
  },
  Q11035: {
    name: { en: 'Bell’s telephone patent', es: 'Patente del teléfono de Bell' },
    clue: {
      en: 'Alexander Graham Bell received his US patent for the telephone.',
      es: 'Alexander Graham Bell obtuvo su patente estadounidense del teléfono.',
    },
    source: 'Library of Congress',
    url: 'https://guides.loc.gov/chronicling-america-telephone-invention/introduction',
  },
  Q5372: {
    name: { en: 'The first basketball rules', es: 'Primeras reglas del baloncesto' },
    clue: {
      en: 'James Naismith wrote the original rules at Springfield.',
      es: 'James Naismith escribió las reglas originales en Springfield.',
    },
    source: 'Springfield College',
    url: 'https://springfield.edu/about/birthplace-of-basketball',
    detail: {
      en: 'He wrote them in December. They appeared in print the following January.',
      es: 'Las escribió en diciembre. Se publicaron en enero del año siguiente.',
    },
  },
  Q1734: {
    name: { en: 'Invention of volleyball', es: 'Invención del voleibol' },
    clue: {
      en: 'William Morgan devised the game that became volleyball.',
      es: 'William Morgan ideó el juego que se convertiría en el voleibol.',
    },
    source: 'FIVB',
    url: 'https://www.fivb.com/beach-volleyball/the-game/history/',
  },
  Q466: {
    name: { en: 'The origin of the Web', es: 'Origen de la Web' },
    clue: {
      en: 'Tim Berners-Lee invented the World Wide Web at CERN.',
      es: 'Tim Berners-Lee inventó la World Wide Web en el CERN.',
    },
    source: 'CERN',
    url: 'https://home.cern/science/computing/the-birth-of-the-web/',
  },
  Q6368: {
    name: { en: 'The first web browser', es: 'Primer navegador web' },
    clue: {
      en: 'At CERN, Tim Berners-Lee implemented a browser that could also edit pages.',
      es: 'En el CERN, Tim Berners-Lee creó un navegador que también permitía editar páginas.',
    },
    source: 'CERN',
    url: 'https://home.cern/world-wide-web-35',
  },
  Q402: {
    name: { en: 'Higgs boson discovery', es: 'Descubrimiento del bosón de Higgs' },
    clue: {
      en: 'The ATLAS and CMS experiments announced a new particle at CERN.',
      es: 'Los experimentos ATLAS y CMS anunciaron una nueva partícula en el CERN.',
    },
    source: 'CERN',
    url: 'https://home.cern/science/physics/higgs-boson/how/',
  },
  Q48584: {
    name: { en: 'Discovery of the Rosetta Stone', es: 'Hallazgo de la piedra de Rosetta' },
    clue: {
      en: 'Soldiers found the inscribed stone while rebuilding a fort at Rashid.',
      es: 'Unos soldados encontraron la piedra con inscripciones al reconstruir un fuerte en Rashid.',
    },
    source: 'British Museum',
    url: 'https://www.britishmuseum.org/sites/default/files/2022-10/Hieroglyphs_unlocking_ancient_Egypt_large_print_guide_The_British_Museum_2.pdf#page=42',
  },
  Q40355642: {
    name: { en: 'Central Mexico earthquake', es: 'Terremoto del centro de México' },
    clue: {
      en: 'The September quake struck near Matzaco.',
      es: 'El sismo de septiembre se produjo cerca de Matzaco.',
    },
    source: 'USGS',
    url: 'https://earthquake.usgs.gov/earthquakes/eventpage/us2000ar20',
  },
  Q1798567: {
    name: { en: 'Mexico City earthquake', es: 'Terremoto de Ciudad de México' },
    clue: {
      en: 'The September quake originated off the Pacific coast of Michoacán.',
      es: 'El sismo de septiembre se originó frente a la costa de Michoacán.',
    },
    source: 'USGS',
    url: 'https://earthquake.usgs.gov/earthquakes/eventpage/usp0002jwe',
  },
  Q211386: {
    name: { en: 'San Francisco earthquake', es: 'Terremoto de San Francisco' },
    clue: {
      en: 'The April quake ruptured the San Andreas fault in California.',
      es: 'El sismo de abril provocó una ruptura en la falla de San Andrés, en California.',
    },
    source: 'USGS',
    url: 'https://earthquake.usgs.gov/earthquakes/eventpage/iscgem16957905/impact',
  },
  Q26689701: {
    name: { en: 'Amatrice earthquake', es: 'Terremoto de Amatrice' },
    clue: {
      en: 'An August quake began a sequence in the central Apennines.',
      es: 'Un sismo de agosto inició una serie de terremotos en los Apeninos centrales.',
    },
    source: 'INGV',
    url: 'https://emergeo.ingv.it/emergenze-concluse/2016-terremoto-del-centro-italia',
  },
  Q27575005: {
    name: {
      en: 'October earthquakes in central Italy',
      es: 'Terremotos de octubre en Italia central',
    },
    clue: {
      en: 'The sequence continued with quakes at Visso and Norcia.',
      es: 'La serie sísmica continuó con los terremotos de Visso y Norcia.',
    },
    source: 'INGV',
    url: 'https://emergeo.ingv.it/emergenze-concluse/2016-terremoto-del-centro-italia',
  },
  Q867691: {
    name: { en: 'May earthquake in Java', es: 'Terremoto de mayo en Java' },
    clue: {
      en: 'The epicentre was east of Pundong, Indonesia.',
      es: 'El epicentro se situó al este de Pundong, en Indonesia.',
    },
    source: 'USGS',
    url: 'https://earthquake.usgs.gov/earthquakes/eventpage/usp000ej1c/origin/detail',
  },
  Q1348976: {
    name: { en: 'July earthquake and tsunami in Java', es: 'Terremoto y tsunami de julio en Java' },
    clue: {
      en: 'Waves struck the southern coast of western and central Java.',
      es: 'Las olas alcanzaron la costa sur de Java Occidental y Java Central.',
    },
    source: 'USGS',
    url: 'https://www.usgs.gov/publications/17-july-2006-tsunami-earthquake-west-java-indonesia',
  },
};
