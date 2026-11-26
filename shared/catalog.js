export const CURRENCY = 'MXN';
export const IVA_RATE = 0.16;
export const DEPOSIT_RATIO = 0.5;

export const EVENT_TYPES = [
  'Boda',
  'XV años',
  'Cumpleaños o reunión familiar',
  'Despedida / Shower',
  'Evento empresarial',
  'Otro',
];

export const PACKAGES = {
  pkg_esencial: {
    id: 'pkg_esencial',
    code: '01',
    name: 'Paquete 1 · Esencial',
    tagline: 'Invitación digital con registro abierto y libro de firmas',
    priceMxn: 1200,
    badge: 'Ideal para empezar',
    allowOnlinePayment: true,
    features: [
      'Página web de la invitación personalizada',
      'Registro de asistencia abierto mediante link (sin precarga de invitados)',
      'Libro de firmas digital para dedicatorias',
      'Panel para los anfitriones con lista de confirmaciones y libro de firmas',
    ],
  },
  pkg_qr: {
    id: 'pkg_qr',
    code: '02',
    name: 'Paquete 2 · Experiencia QR',
    tagline: 'Control total de invitados, pases familiares, QR y PDF',
    priceMxn: 2500,
    badge: 'Más completo',
    allowOnlinePayment: true,
    features: [
      'Todo lo incluido en el Paquete 1',
      'Precarga de invitados individuales o en grupo (invitaciones familiares)',
      'Link único por invitado o familia para confirmar asistencia',
      'Generación automática de QR para control de acceso al evento',
      'Panel de administración + PWA escáner de QR para el día del evento',
      'Libro de firmas con descarga en formato PDF',
    ],
  },
  custom_project: {
    id: 'custom_project',
    code: '03',
    name: 'Diseño 100% a medida',
    tagline: '¿Tienes una idea diferente? Hablemos para poder realizarlo juntos',
    priceMxn: null,
    badge: 'Personalizado',
    allowOnlinePayment: false,
    features: [
      'Diseño editorial exclusivo creado desde cero por nuestro equipo',
      'Flujos, animaciones o integraciones especiales a solicitud',
      'Acompañamiento directo de desarrollo de principio a fin',
      'Cotización transparente según el alcance de tu evento',
    ],
  },
};

export const ADDONS = {
  addon_fotos_video: {
    id: 'addon_fotos_video',
    name: 'App de fotos y videos del evento',
    tagline: 'Galería colaborativa en tiempo real para el día de tu celebración',
    priceMxn: 3500,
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

export function formatMxn(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return 'A cotizar';
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: CURRENCY,
    maximumFractionDigits: 0,
  }).format(amount);
}
