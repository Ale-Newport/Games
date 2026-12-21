import type { ExtraCategory } from './categories';

// Append only through a new deal version. These are sample answers for validation
// and bot play, not a closed dictionary. Regional vocabulary is intentional.
export const ALPHABET_TOPICS: ExtraCategory[] = [
  {
    id: 'herd',
    name: { en: 'Animals that live in herds', es: 'Animales que viven en manadas' },
    en: 'antelope;bison;buffalo;caribou;cattle;deer;elephant;gazelle;goat;horse;reindeer;sheep;wildebeest;yak;zebra',
    es: 'antílope;bisonte;búfalo;caballo;cabra;cebra;ciervo;elefante;gacela;ñu;oveja;reno;vaca;yak',
  },
  {
    id: 'roots',
    name: { en: 'Edible roots and tubers', es: 'Raíces y tubérculos comestibles' },
    en: 'beet;carrot;cassava;daikon;horseradish;jicama;parsnip;potato;radish;sweet potato;turnip;yam',
    es: 'batata;boniato;camote;chirivía;jícama;nabo;ñame;papa;patata;rábano;remolacha;yuca;zanahoria',
  },
  {
    id: 'pepper',
    name: { en: 'Types of peppers and chillies', es: 'Variedades de pimientos y chiles' },
    en: 'ancho;bell pepper;cayenne;chipotle;habanero;jalapeño;poblano;serrano;shishito;tabasco',
    es: 'ancho;cayena;chipotle;guindilla;habanero;jalapeño;morrón;ñora;piquillo;poblano;serrano',
  },
  {
    id: 'fabric',
    name: { en: 'Fabrics and lace', es: 'Telas y encajes' },
    en: 'brocade;canvas;chiffon;corduroy;denim;gingham;linen;muslin;satin;silk;tulle;velvet',
    es: 'brocado;chifón;denim;encaje de bolillos;lino;lona;muselina;ñandutí;pana;raso;seda;terciopelo;tul',
  },
  {
    id: 'temperament',
    name: { en: 'Words for someone’s personality', es: 'Adjetivos para el carácter de alguien' },
    en: 'bold;calm;cheerful;daring;friendly;generous;honest;kind;loyal;patient;quiet;shy;witty',
    es: 'alegre;amable;callado;curioso;generoso;honesto;leal;ñoño;ñoña;paciente;serio;tímido;valiente',
  },
  {
    id: 'relations',
    name: { en: 'Family relationships', es: 'Palabras para parientes' },
    en: 'aunt;brother;cousin;daughter;father;grandmother;mother;nephew;niece;sibling;sister;son;uncle',
    es: 'abuela;abuelo;hermana;hermano;hija;hijo;madre;ñaño;ñaña;padre;prima;primo;sobrina;sobrino;tía;tío',
  },
  {
    id: 'perks',
    name: { en: 'Extras a shop might offer', es: 'Extras que puede ofrecer una tienda' },
    en: 'bonus;cashback;coupon;delivery;discount;free sample;gift;gift wrap;points;refund;voucher;warranty',
    es: 'bono;cupón;descuento;envío gratis;envoltorio;garantía;muestra;ñapa;puntos;regalo;vale',
  },
  {
    id: 'wood',
    name: { en: 'Trees grown for wood', es: 'Árboles de los que se obtiene madera' },
    en: 'ash;beech;birch;cedar;cherry;elm;fir;maple;oak;pine;spruce;teak;walnut',
    es: 'abedul;abeto;arce;cedro;cerezo;fresno;haya;nogal;ñire;olmo;pino;roble;teca',
  },
  {
    id: 'chile',
    name: { en: 'Chilean cities and communes', es: 'Ciudades y comunas de Chile' },
    en: 'Antofagasta;Arica;Calama;Concepción;Iquique;La Serena;Ñuñoa;Punta Arenas;Santiago;Temuco;Valparaíso',
    es: 'Antofagasta;Arica;Calama;Concepción;Iquique;La Serena;Ñuñoa;Punta Arenas;Santiago;Temuco;Valparaíso',
  },
  {
    id: 'regions',
    name: { en: 'States, provinces and regions', es: 'Estados, provincias y regiones' },
    en: 'Alaska;Bavaria;California;Florida;Gujarat;Manitoba;Ontario;Quebec;Texas;Victoria;Wisconsin;Wyoming',
    es: 'Alaska;Andalucía;Baviera;California;Córdoba;Florida;Manitoba;Ñuble;Ontario;Quebec;Texas;Wisconsin;Wyoming',
  },
  {
    id: 'plant-parts',
    name: { en: 'Plant parts and tissues', es: 'Partes y tejidos de una planta' },
    en: 'bark;bud;flower;fruit;leaf;petal;phloem;root;seed;stem;thorn;xylem',
    es: 'corteza;espina;floema;flor;fruto;hoja;pétalo;raíz;semilla;tallo;xilema;yema',
  },
  {
    id: 'prints',
    name: { en: 'Art and printing techniques', es: 'Técnicas de arte e impresión' },
    en: 'collage;drawing;etching;engraving;lithography;painting;screen printing;stencilling;watercolour;woodcut;xylography',
    es: 'acuarela;aguafuerte;collage;dibujo;grabado;litografía;óleo;pintura;serigrafía;xilografía',
  },
  {
    id: 'sweeteners',
    name: { en: 'Things used to sweeten food', es: 'Ingredientes para endulzar' },
    en: 'agave;aspartame;fructose;glucose;honey;maple syrup;molasses;saccharin;stevia;sugar;xylitol',
    es: 'agave;aspartamo;azúcar;estevia;fructosa;glucosa;melaza;miel;panela;sacarina;xilitol',
  },
  {
    id: 'web-terms',
    name: { en: 'Words and abbreviations from computing', es: 'Términos y siglas de informática' },
    en: 'app;bug;byte;cache;code;data;file;HTML;keyboard;mouse;pixel;RAM;server;software;web;WiFi;XML',
    es: 'archivo;bit;byte;código;datos;HTML;internet;píxel;programa;RAM;ratón;red;servidor;teclado;web;wifi;XML',
  },
  {
    id: 'phobias',
    name: { en: 'Words ending in -phobia', es: 'Palabras terminadas en -fobia' },
    en: 'acrophobia;agoraphobia;arachnophobia;claustrophobia;hydrophobia;photophobia;xenophobia',
    es: 'acrofobia;agorafobia;aracnofobia;claustrofobia;hidrofobia;fotofobia;xenofobia',
  },
  {
    id: 'tests',
    name: { en: 'Medical tests and scans', es: 'Pruebas y exploraciones médicas' },
    en: 'biopsy;blood test;CT scan;ECG;endoscopy;MRI;ultrasound;X-ray',
    es: 'análisis de sangre;biopsia;ecografía;electrocardiograma;endoscopia;radiografía;resonancia;tomografía',
  },
];
