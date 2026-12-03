export const CURRENCY = 'MXN';
export const IVA_RATE = 0.16;
export const DEPOSIT_RATIO = 0.5;
export const FREE_MODULES_INCLUDED = 3;
export const CUSTOM_PROJECT_DEPOSIT_MXN = 1000;

export const EVENT_TYPES = [
  'Boda',
  'XV años',
  'Cumpleaños o reunión familiar',
  'Despedida / Shower',
  'Congreso / Conferencia',
  'Evento corporativo',
  'Otro',
];

export const COLOR_PALETTES = [
  {
    id: 'vino_editorial',
    name: 'Vino & Rosa Editorial',
    mood: 'Sofisticada y festiva',
    colors: ['#4f0638', '#d60765', '#ff9a50', '#fffaf7'],
  },
  {
    id: 'marfil_champagne',
    name: 'Marfil & Oro Champagne',
    mood: 'Clásica y atemporal',
    colors: ['#2c241e', '#c8a45d', '#e8dcc8', '#fbf8f3'],
  },
  {
    id: 'salvia_botanica',
    name: 'Bosque & Salvia Botánica',
    mood: 'Orgánica y natural',
    colors: ['#1f3a2e', '#6b8f71', '#d8e2dc', '#f7faf7'],
  },
  {
    id: 'azul_gala',
    name: 'Azul Noche & Plata',
    mood: 'Nocturna y elegante',
    colors: ['#10213d', '#3b6998', '#cbd5e1', '#f8fafc'],
  },
  {
    id: 'terracota_sol',
    name: 'Terracota & Atardecer',
    mood: 'Cálida y bohemia',
    colors: ['#6e2c1b', '#d96b43', '#f2c6a0', '#fdf6f0'],
  },
  {
    id: 'grafito_corporativo',
    name: 'Grafito & Cobalto',
    mood: 'Ejecutiva y moderna',
    colors: ['#111827', '#2563eb', '#64748b', '#f8fafc'],
  },
  {
    id: 'otra_paleta',
    name: 'Otra paleta de color',
    mood: 'Cuéntanos tus tonos',
    colors: [],
    isCustom: true,
  },
];

export const TYPOGRAPHY_OPTIONS = [
  {
    id: 'caligrafia_nupcial',
    name: 'Caligrafía Nupcial',
    sample: 'Nuestra Celebración',
    fontFamily: "'Great Vibes', cursive",
    description: 'Cursiva fluida clásica de invitaciones de boda y XV años.',
    isScript: true,
    eventTypes: ['Boda', 'XV años', 'Otro'],
  },
  {
    id: 'script_romantica',
    name: 'Script Romántica',
    sample: 'Nuestra Celebración',
    fontFamily: "'Alex Brush', cursive",
    description: 'Trazo caligráfico delicado y estilizado para nombres y títulos.',
    isScript: true,
    eventTypes: ['Boda', 'XV años', 'Despedida / Shower', 'Otro'],
  },
  {
    id: 'serif_poetica',
    name: 'Serif Poética',
    sample: 'Nuestra Celebración',
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    description: 'Cursiva editorial suave y romántica con aire atemporal.',
    accentScript: true,
    eventTypes: ['Boda', 'XV años', 'Despedida / Shower', 'Otro'],
  },
  {
    id: 'editorial_serif',
    name: 'Editorial Clásica',
    sample: 'Nuestra Celebración',
    fontFamily: "'Playfair Display', Georgia, serif",
    description: 'Serif refinada de revista, ideal para bodas y galas.',
    eventTypes: ['Boda', 'XV años', 'Cumpleaños o reunión familiar', 'Despedida / Shower', 'Otro'],
  },
  {
    id: 'cursiva_moderna',
    name: 'Cursiva Moderna',
    sample: 'Nuestra Celebración',
    fontFamily: "'Dancing Script', cursive",
    description: 'Manuscrita fresca, alegre y con excelente legibilidad.',
    isScript: true,
    eventTypes: ['XV años', 'Cumpleaños o reunión familiar', 'Despedida / Shower', 'Otro'],
  },
  {
    id: 'lujo_gala',
    name: 'Lujo & Gala',
    sample: 'NUESTRA CELEBRACIÓN',
    fontFamily: "'Cinzel', Georgia, serif",
    description: 'Mayúsculas monumentales con porte formal y sofisticado.',
    eventTypes: ['Boda', 'XV años', 'Evento corporativo', 'Congreso / Conferencia', 'Otro'],
  },
  {
    id: 'tecnologica_futurista',
    name: 'Tecnológica & Tech',
    sample: 'Innovación 2026',
    fontFamily: "'Space Grotesk', system-ui, sans-serif",
    description: 'Geométrica con carácter digital para congresos, summits y startups.',
    eventTypes: ['Congreso / Conferencia', 'Evento corporativo', 'Otro'],
  },
  {
    id: 'corporativa_minimal',
    name: 'Corporativa & Ejecutiva',
    sample: 'Cumbre Empresarial',
    fontFamily: "'Montserrat', system-ui, sans-serif",
    description: 'Estructura sólida, profesional y clara para empresas y foros.',
    eventTypes: ['Congreso / Conferencia', 'Evento corporativo', 'Otro'],
  },
  {
    id: 'digital_geometrica',
    name: 'Digital & Contemporánea',
    sample: 'Experiencia 2026',
    fontFamily: "'DM Sans', system-ui, sans-serif",
    description: 'Sans-serif limpia de alto impacto visual para eventos modernos.',
    eventTypes: ['Congreso / Conferencia', 'Evento corporativo', 'Cumpleaños o reunión familiar', 'Despedida / Shower'],
  },
  {
    id: 'moderna_sans',
    name: 'Moderna & Limpia',
    sample: 'Nuestra Celebración',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    description: 'Sans-serif versátil con lectura impecable en cualquier pantalla.',
    eventTypes: ['Cumpleaños o reunión familiar', 'Despedida / Shower', 'Congreso / Conferencia', 'Evento corporativo', 'Otro'],
  },
  {
    id: 'otra_tipografia',
    name: 'Otra / Que me sugieran',
    sample: 'A tu medida',
    fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    description: 'Indícanos una fuente específica o deja que te propongamos.',
    isCustom: true,
    eventTypes: ['Boda', 'XV años', 'Cumpleaños o reunión familiar', 'Despedida / Shower', 'Congreso / Conferencia', 'Evento corporativo', 'Otro'],
  },
];

const ALL_SOCIAL_EVENTS = ['Boda', 'XV años', 'Cumpleaños o reunión familiar', 'Despedida / Shower', 'Otro'];
const ALL_EVENTS = [...EVENT_TYPES];

export const INVITATION_MODULES = {
  mod_dress_code: {
    id: 'mod_dress_code',
    name: 'Código de vestimenta',
    description: 'Guía visual de etiqueta, colores sugeridos y recomendaciones de vestimenta.',
    icon: 'fa-solid fa-user-tie',
    extraPriceMxn: 75,
    eventTypes: ALL_EVENTS,
    favoriteFor: ['Boda', 'XV años', 'Despedida / Shower', 'Evento corporativo'],
  },
  mod_menu_selection: {
    id: 'mod_menu_selection',
    name: 'Menú',
    description: 'Presenta el menú del evento, opciones vegetarianas y registro de alergias al confirmar.',
    icon: 'fa-solid fa-utensils',
    extraPriceMxn: 75,
    eventTypes: ['Boda', 'XV años', 'Cumpleaños o reunión familiar', 'Despedida / Shower', 'Evento corporativo', 'Otro'],
    favoriteFor: ['Boda', 'Evento corporativo'],
  },
  mod_hotel_sede: {
    id: 'mod_hotel_sede',
    name: 'Hotel sede y hospedaje',
    description: 'Hoteles sugeridos, tarifa preferencial, código de reserva y distancia al lugar.',
    icon: 'fa-solid fa-hotel',
    extraPriceMxn: 75,
    eventTypes: ['Boda', 'XV años', 'Congreso / Conferencia', 'Evento corporativo', 'Otro'],
    favoriteFor: ['Congreso / Conferencia'],
  },
  mod_music_player: {
    id: 'mod_music_player',
    name: 'Música de recuerdo',
    description: 'Reproductor integrado con su canción especial o sugerencias de playlist.',
    icon: 'fa-solid fa-music',
    extraPriceMxn: 75,
    eventTypes: ALL_SOCIAL_EVENTS,
    favoriteFor: ['XV años', 'Cumpleaños o reunión familiar'],
  },
  mod_photo_gallery: {
    id: 'mod_photo_gallery',
    name: 'Galería de fotos',
    description: 'Álbum curado con las fotos que tú nos envíes (sesión previa, historia o semblanza).',
    icon: 'fa-solid fa-images',
    extraPriceMxn: 75,
    eventTypes: ['Boda', 'XV años', 'Cumpleaños o reunión familiar', 'Despedida / Shower', 'Evento corporativo', 'Otro'],
    favoriteFor: ['Boda', 'XV años', 'Cumpleaños o reunión familiar', 'Despedida / Shower', 'Otro'],
  },
  mod_envelope_rain: {
    id: 'mod_envelope_rain',
    name: 'Lluvia de sobres',
    description: 'Sección elegante con datos bancarios (CLABE) copiables en un solo toque.',
    icon: 'fa-solid fa-envelope-open-text',
    extraPriceMxn: 75,
    eventTypes: ALL_SOCIAL_EVENTS,
    favoriteFor: ['Boda', 'XV años'],
  },
  mod_sponsors_court: {
    id: 'mod_sponsors_court',
    name: 'Padrinos y corte de honor',
    description: 'Mención especial para papás, padrinos, damas o chambelanes.',
    icon: 'fa-solid fa-award',
    extraPriceMxn: 75,
    eventTypes: ['Boda', 'XV años', 'Otro'],
    favoriteFor: ['XV años'],
  },
  mod_itinerary: {
    id: 'mod_itinerary',
    name: 'Itinerario del evento',
    description: 'Línea del tiempo con horarios, actividades clave y enlaces directos a mapa.',
    icon: 'fa-solid fa-clock',
    extraPriceMxn: 75,
    eventTypes: ALL_EVENTS,
    favoriteFor: ['Boda', 'XV años', 'Cumpleaños o reunión familiar', 'Despedida / Shower', 'Congreso / Conferencia', 'Evento corporativo', 'Otro'],
  },
  mod_paypal_gifts: {
    id: 'mod_paypal_gifts',
    name: 'Depósitos por PayPal / Link',
    description: 'Botón integrado para recibir regalos, aportaciones o luna de miel vía PayPal.',
    icon: 'fa-brands fa-paypal',
    extraPriceMxn: 75,
    eventTypes: ALL_SOCIAL_EVENTS,
    favoriteFor: [],
  },
  mod_gift_registry: {
    id: 'mod_gift_registry',
    name: 'Mesa de regalos',
    description: 'Accesos directos a Liverpool, Amazon, Palacio de Hierro o tiendas seleccionadas.',
    icon: 'fa-solid fa-gift',
    extraPriceMxn: 75,
    eventTypes: ALL_SOCIAL_EVENTS,
    favoriteFor: ['Boda', 'XV años', 'Despedida / Shower'],
  },
  mod_transport: {
    id: 'mod_transport',
    name: 'Transporte y estacionamiento',
    description: 'Indicaciones de acceso, valet parking, rutas de traslado y mapas.',
    icon: 'fa-solid fa-car',
    extraPriceMxn: 75,
    eventTypes: ['Boda', 'XV años', 'Congreso / Conferencia', 'Evento corporativo', 'Otro'],
    favoriteFor: [],
  },
  mod_speakers_agenda: {
    id: 'mod_speakers_agenda',
    name: 'Ponentes, salas y conferencias',
    description: 'Directorio de speakers con semblanzas, horarios y distribución por auditorio.',
    icon: 'fa-solid fa-microphone-lines',
    extraPriceMxn: 75,
    eventTypes: ['Congreso / Conferencia', 'Evento corporativo'],
    favoriteFor: ['Congreso / Conferencia', 'Evento corporativo'],
  },
  mod_corporate_sponsors: {
    id: 'mod_corporate_sponsors',
    name: 'Patrocinadores y expositores',
    description: 'Vitrina profesional de marcas aliadas, niveles de patrocinio y enlaces.',
    icon: 'fa-solid fa-handshake',
    extraPriceMxn: 75,
    eventTypes: ['Congreso / Conferencia', 'Evento corporativo'],
    favoriteFor: ['Congreso / Conferencia', 'Evento corporativo'],
  },
  mod_certificates_docs: {
    id: 'mod_certificates_docs',
    name: 'Programa PDF y descargables',
    description: 'Centro de descargas para agenda oficial, material de ponencias o constancias.',
    icon: 'fa-solid fa-file-arrow-down',
    extraPriceMxn: 75,
    eventTypes: ['Congreso / Conferencia', 'Evento corporativo'],
    favoriteFor: ['Congreso / Conferencia'],
  },
  mod_ticket_paypal: {
    id: 'mod_ticket_paypal',
    name: 'Cuotas y registro con PayPal',
    description: 'Enlace de inscripción con cobro de boletos o cuotas de recuperación vía PayPal.',
    icon: 'fa-solid fa-ticket',
    extraPriceMxn: 75,
    eventTypes: ['Congreso / Conferencia', 'Evento corporativo'],
    favoriteFor: [],
  },
  mod_faq: {
    id: 'mod_faq',
    name: 'Preguntas frecuentes (FAQ)',
    description: 'Respuestas claras sobre accesos, niños, clima, Wi-Fi o logística general.',
    icon: 'fa-solid fa-circle-question',
    extraPriceMxn: 75,
    eventTypes: ALL_EVENTS,
    favoriteFor: ['Otro'],
  },
};

export function calculateModulesPricing(moduleIds = [], freeLimit = FREE_MODULES_INCLUDED) {
  const uniqueIds = [...new Set(Array.isArray(moduleIds) ? moduleIds : [])].filter(
    (id) => typeof id === 'string' && Boolean(INVITATION_MODULES[id]),
  );

  const items = uniqueIds.map((id, index) => {
    const mod = INVITATION_MODULES[id];
    const isFree = index < freeLimit;
    return {
      id: mod.id,
      name: mod.name,
      extraPriceMxn: mod.extraPriceMxn,
      isFree,
      freeSlot: isFree ? index + 1 : null,
      chargedPriceMxn: isFree ? 0 : mod.extraPriceMxn,
    };
  });

  const freeCount = items.filter((item) => item.isFree).length;
  const paidCount = items.length - freeCount;
  const extraTotalMxn = items.reduce((sum, item) => sum + (item.chargedPriceMxn || 0), 0);

  return {
    freeLimit,
    selectedCount: items.length,
    freeCount,
    freeRemaining: Math.max(0, freeLimit - freeCount),
    paidCount,
    extraTotalMxn,
    items,
  };
}

export const PACKAGES = {
  pkg_esencial: {
    id: 'pkg_esencial',
    code: '01',
    name: 'Paquete 1 · Esencial',
    tagline: 'Invitación personalizada con registro abierto, panel de administración y libro de firmas',
    priceMxn: 1000,
    regularPriceMxn: 1200,
    freeSectionsIncluded: 3,
    promoLabel: 'Promoción por fin de año',
    badge: 'Ideal para empezar',
    allowOnlinePayment: true,
    features: [
      'Página web de la invitación 100% personalizada',
      '3 secciones a elegir para tu invitación',
      'Tus invitados se registran solos por enlace (sin precargar lista)',
      'Panel de administración con lista de confirmaciones y libro de firmas',
      'Libro de firmas digital para dedicatorias',
      'Contacto inmediato tras tu anticipo · Sitio activo 3 meses post-evento',
    ],
  },
  pkg_qr: {
    id: 'pkg_qr',
    code: '02',
    name: 'Paquete 2 · Experiencia QR',
    tagline: 'Tú administras tu lista de invitados con pases familiares, QR, panel y PDF',
    priceMxn: 2000,
    regularPriceMxn: 2500,
    freeSectionsIncluded: 6,
    promoLabel: 'Promoción por fin de año',
    badge: 'Más completo',
    allowOnlinePayment: true,
    features: [
      'Todo lo incluido en el Paquete 1',
      '6 secciones a elegir para tu invitación',
      'Tú administras tu lista de invitados (individuales o por familia)',
      'Link único por invitado o familia para confirmar asistencia',
      'Generación automática de QR para control de acceso al evento',
      'Panel de administración + PWA escáner de QR para el día del evento',
      'Libro de firmas con descarga en formato PDF',
    ],
  },
  custom_project: {
    id: 'custom_project',
    code: '03',
    name: 'Idea o aplicación a tu medida',
    tagline: '¿Tienes una idea diferente? Hablemos para poder realizarlo juntos',
    priceMxn: null,
    regularPriceMxn: null,
    depositMxn: 1000,
    badge: 'A tu medida',
    allowOnlinePayment: false,
    features: [
      'Desarrollo a la medida para funciones o experiencias especiales',
      'Flujos, animaciones o integraciones especiales a solicitud',
      'Se aparta con $1,000 MXN para iniciar tu proyecto',
      'Acompañamiento directo de desarrollo de principio a fin',
      'Contacto inmediato para platicar sobre tu idea',
    ],
  },
};

export const ADDONS = {
  addon_fotos_video: {
    id: 'addon_fotos_video',
    name: 'App de fotos y videos del evento',
    tagline: 'Galería colaborativa en tiempo real para el día de tu celebración',
    priceMxn: 3000,
    regularPriceMxn: 3500,
    promoLabel: 'Promoción por fin de año',
    description:
      'Tus invitados suben fotos y videos desde su celular sin instalar apps pesadas y conservas cada recuerdo en un solo lugar.',
  },
};

export const PORTFOLIO_CASES = [
  {
    id: 'boda_rene_fotos',
    eventType: 'Boda',
    title: 'Boda René · App de Fotos',
    summary:
      'Aplicación colaborativa para el día del evento con libro de firmas digital y carga de fotografías de los invitados en tiempo real.',
    recommendedPackage: 'pkg_esencial',
    recommendedAddons: ['addon_fotos_video'],
    modules: ['App fotos en tiempo real', 'Libro de firmas', 'Galería colaborativa'],
    demoEnvKey: 'VITE_DEMO_BODA_FOTOS_URL',
    image: '/assets/portfolio/boda-rene-fotos.jpg',
    imageAlt: 'Vista mockup en celular de la app web de fotos en tiempo real y libro de firmas para Boda René',
    accent: 'wine',
    iconClass: 'fa-solid fa-camera-retro',
  },
  {
    id: 'despedida_alejandra',
    eventType: 'Despedida / Shower',
    title: 'Despedida Alejandra',
    summary:
      'Experiencia ágil para compartir ubicación, itinerario y confirmar asistencia mediante enlace abierto con panel en vivo.',
    recommendedPackage: 'pkg_esencial',
    recommendedAddons: [],
    modules: ['Invitación temática', 'Registro abierto', 'Programa y mapa', 'Panel anfitriones'],
    demoEnvKey: 'VITE_DEMO_DESPEDIDA_URL',
    image: '/assets/portfolio/despedida-alejandra.jpg',
    imageAlt: 'Vista mockup en celular y laptop de la invitación web para Despedida Alejandra',
    accent: 'pink',
    iconClass: 'fa-solid fa-champagne-glasses',
  },
  {
    id: 'margarita_mis_30s',
    eventType: 'Cumpleaños o reunión familiar',
    title: 'Margarita · Mis 30s',
    summary:
      'Sitio conmemorativo con confirmación rápida, dedicatorias en libro de firmas y espacio pensado para guardar fotos del festejo.',
    recommendedPackage: 'pkg_esencial',
    recommendedAddons: ['addon_fotos_video'],
    modules: ['Invitación personalizada', 'Confirmación RSVP', 'Libro de firmas', 'Recuerdos'],
    demoEnvKey: 'VITE_DEMO_MIS30S_URL',
    image: '/assets/portfolio/margarita-mis-30s.jpg',
    imageAlt: 'Vista mockup en celular y tablet del sitio web conmemorativo Margarita Mis 30s',
    accent: 'orange',
    iconClass: 'fa-solid fa-cake-candles',
  },
];

export function getFreeSectionsLimit(packageId) {
  const pkg = PACKAGES[packageId];
  return typeof pkg?.freeSectionsIncluded === 'number' ? pkg.freeSectionsIncluded : FREE_MODULES_INCLUDED;
}

export function formatMxn(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return 'A cotizar';
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(amount);
}
