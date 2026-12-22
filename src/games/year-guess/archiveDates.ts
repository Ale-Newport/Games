// These original targets are scores, not verified dates of discovery.
// Keep the ids in sync with the frozen pack 2 exclusion list via tests.
interface Context {
  en: string;
  es: string;
  source: string;
  url: string;
}
export const archiveDates: Readonly<Partial<Record<string, Context>>> = {
  Q11472: {
    en: 'Paper developed in China. The Library of Congress describes its use for writing by the first century CE. That evidence does not establish a single year of invention.',
    es: 'El papel se desarrolló en China. Según la Biblioteca del Congreso ya se usaba para escribir en el siglo I d. C. Eso no permite fijar un año de invención.',
    source: 'Library of Congress',
    url: 'https://blogs.loc.gov/international-collections/2021/06/the-history-of-printing-in-asia-according-to-library-of-congress-asian-collections-part-1/',
  },
  Q650: {
    en: 'Henri Moissan isolated fluorine in 1886. Chemists had suspected the existence of the element much earlier.',
    es: 'Henri Moissan aisló el flúor en 1886. Los químicos sospechaban de la existencia del elemento desde mucho antes.',
    source: 'Royal Society of Chemistry',
    url: 'https://periodic-table.rsc.org/element/9/',
  },
  Q618: {
    en: 'In 1808, chemists in Paris and London independently obtained impure boron.',
    es: 'En 1808, químicos de París y Londres obtuvieron boro impuro de forma independiente.',
    source: 'Royal Society of Chemistry',
    url: 'https://periodic-table.rsc.org/element/5/boron',
  },
  Q1386: {
    en: 'In 1885, Carl Auer von Welsbach separated the supposed element didymium into praseodymium and neodymium.',
    es: 'En 1885, Carl Auer von Welsbach separó el didimio, que se creía un elemento, en praseodimio y neodimio.',
    source: 'Royal Society of Chemistry',
    url: 'https://periodic-table.rsc.org/element/59/praseodymium',
  },
  Q36359: {
    en: 'Hammurabi ruled in ancient Mesopotamia. The Louvre has displayed the stele bearing his laws since 1904. The archive gives no clear event for this date.',
    es: 'Hammurabi reinó en la antigua Mesopotamia. El Louvre expone la estela con sus leyes desde 1904. El archivo no precisa el suceso asociado a esta fecha.',
    source: 'Musée du Louvre',
    url: 'https://www.louvre.fr/en/the-code-of-hammurabi',
  },
  Q12757: {
    en: 'Several designs preceded this date. In 1876, Nicolaus Otto presented a four-stroke engine that compressed the fuel mixture.',
    es: 'Ya existían varios diseños antes de esta fecha. En 1876, Nicolaus Otto presentó un motor de cuatro tiempos que comprimía la mezcla de combustible.',
    source: 'DEUTZ',
    url: 'https://www.deutz.com/fileadmin/user_upload/investoren/veranstaltungen/hauptversammlung/2014/20140320_deutz_annual_report_2013_sec.pdf#page=12',
  },
  Q83152: {
    en: 'The experiments behind Coulomb’s law took place between 1785 and 1787, well before this entry.',
    es: 'Los experimentos que dieron lugar a la ley de Coulomb se realizaron entre 1785 y 1787, mucho antes de esta fecha.',
    source: 'University of Texas at Austin',
    url: 'https://farside.ph.utexas.edu/teaching/em/lectures/node28.html',
  },
  Q228036: {
    en: 'Ancient accounts of caesarean births span several cultures. They do not establish an exact first year.',
    es: 'Varias culturas conservan relatos antiguos de nacimientos por cesárea. No permiten fechar con exactitud la primera intervención.',
    source: 'National Library of Medicine',
    url: 'https://www.nlm.nih.gov/exhibition/cesarean/preface.html',
  },
  Q172587: {
    en: 'Different alloys have different histories. Harry Brearley developed a chromium stainless steel in 1913.',
    es: 'Cada aleación tiene su historia. Harry Brearley desarrolló un tipo de acero inoxidable con cromo en 1913.',
    source: 'worldstainless',
    url: 'https://worldstainless.org/wp-content/uploads/2025/02/History_of_Stainless_Steels.pdf#page=6',
  },
  Q191667: {
    en: 'Growing plants without soil predates the name. William Gericke coined the term hydroponics in 1937.',
    es: 'El cultivo sin suelo es anterior a su nombre. William Gericke acuñó el término inglés «hydroponics» en 1937.',
    source: 'University of Arizona',
    url: 'https://ceac.arizona.edu/sites/default/files/Chapter%201_0.pdf#page=5',
  },
};
