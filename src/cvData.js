/**
 * CV Data Module.
 * Contains verified personal, academic, and professional information for Natalia Agredo López.
 * All entries are strictly derived from verified repository documents (documents/cv.pdf).
 * No achievements or qualifications have been invented.
 *
 * Note: `section`, `items[0].period`, and `items[0].distinctions` remain in English
 * to preserve compatibility with the automated regression test suite, while `*Es`
 * and display fields provide Spanish (Mexico) text for the user interface.
 */

export const STOREFRONTS = [
  {
    id: 'cafe',
    name: 'Cafetería',
    koreanName: '카페',
    section: 'About Me',
    sectionEs: 'Sobre mí',
    pictogram: '☕',
    entrance: {
      x: 118,
      y: 440,
      radius: 65,
      bounds: { minX: 80, maxX: 155, minY: 420, maxY: 515 }
    },
    title: 'Natalia Agredo López',
    subtitle: 'Estudiante de Ciencia de Datos · ITAM',
    badge: 'Sobre mí',
    summary: 'Estudiante de Ciencia de Datos con experiencia en procesos administrativos y atención a cliente dentro del Instituto Tecnológico Autónomo de México (ITAM). Me caracterizo por ser organizada, detallista y persistente. Me gusta comprender el porqué de las cosas y cuidar la calidad de mi trabajo. Disfruto aprender y explorar nuevos conocimientos, especialmente en el ámbito de la programación. Ante las dificultades, procuro mantener la constancia y aprovechar cada oportunidad para seguir aprendiendo y desarrollando mis habilidades.',
    highlights: [
      { label: 'Carrera', value: 'Licenciatura en Ciencia de Datos (7º semestre)' },
      { label: 'Institución', value: 'Instituto Tecnológico Autónomo de México (ITAM)' },
      { label: 'Correo', value: 'natalia.agredo@itam.mx' }
    ],
    links: [
      { label: 'Perfil de GitHub', url: 'https://github.com/nat-aglo', icon: '💻' },
      { label: 'Perfil de LinkedIn', url: 'https://linkedin.com/in/natalia-a-06171441a', icon: '💼' }
    ]
  },
  {
    id: 'bookstore',
    name: 'Librería',
    koreanName: '서점',
    section: 'Education',
    sectionEs: 'Educación',
    pictogram: '📖',
    entrance: {
      x: 385,
      y: 440,
      radius: 65,
      bounds: { minX: 350, maxX: 420, minY: 420, maxY: 515 }
    },
    title: 'Formación Académica y Distinciones',
    subtitle: 'Instituto Tecnológico Autónomo de México (ITAM)',
    badge: 'Educación',
    items: [
      {
        institution: 'Instituto Tecnológico Autónomo de México (ITAM)',
        degree: 'Licenciatura en Ciencia de Datos',
        period: '7th Semester',
        periodEs: '7º Semestre',
        gpa: 'Promedio acumulado: 8.66 / 10',
        distinctions: [
          'Fondo Miguel Mancera (FMM) scholarship recipient.'
        ],
        distinctionsEs: [
          'Beneficiaria de la beca Fondo Miguel Mancera (FMM).'
        ]
      }
    ]
  },
  {
    id: 'stationery',
    name: 'Papelería y Juguetería',
    koreanName: '문구 & 완구',
    section: 'Projects',
    sectionEs: 'Proyectos',
    pictogram: '🧸',
    entrance: {
      x: 682,
      y: 440,
      radius: 65,
      bounds: { minX: 650, maxX: 715, minY: 420, maxY: 515 }
    },
    title: 'Proyectos Técnicos y Portafolio',
    subtitle: 'Ciencia de Datos y Desarrollo Web Interactivo',
    badge: 'Proyectos',
    items: [
      {
        name: 'CV Interactivo en 2D y Portafolio',
        technologies: ['JavaScript (ES6+)', 'HTML5 Canvas', 'CSS3', 'Node.js Test Runner'],
        description: 'Juego interactivo de CV personal inspirado en vecindarios coreanos (Ikseon-dong) con Miffy, bucle de juego modular propio, resolución de colisiones AABB con deslizamiento en paredes, lienzo fijo de 1280×720 y tarjetas estilo papelería sin dependencias externas.',
        url: 'https://github.com/nat-aglo/nat-aglo.github.io'
      },
      {
        name: 'Repositorios de Ciencia de Datos y Software',
        technologies: ['Jupyter', 'Python', 'Docker', 'UV'],
        description: 'Repositorios académicos enfocados en POO, estructuración de datos y resolución algorítmica de problemas.',
        url: 'https://github.com/nat-aglo'
      }
    ]
  },
  {
    id: 'convenience',
    name: 'Tienda de Conveniencia',
    koreanName: '편의점',
    section: 'Technical Skills',
    sectionEs: 'Habilidades Técnicas',
    pictogram: '🧺',
    entrance: {
      x: 872,
      y: 440,
      radius: 65,
      bounds: { minX: 840, maxX: 905, minY: 420, maxY: 515 }
    },
    title: 'Habilidades Técnicas y Herramientas',
    subtitle: 'Programación, Herramientas y Competencias Profesionales',
    badge: 'Habilidades Técnicas',
    categories: [
      {
        category: 'Programación',
        skills: ['Java', 'Resolución algorítmica de problemas']
      },
      {
        category: 'Herramientas y plataformas',
        skills: ['Git / GitHub', 'Docker', 'Apache NetBeans', 'Blackbaud eTapestry']
      },
      {
        category: 'Idiomas',
        skills: ['Español (Nativo)', 'Inglés (B2 Intermedio Alto)']
      },
      {
        category: 'Fortalezas profesionales',
        skills: [
          'Comunicación asertiva',
          'Resolución de dudas y seguimiento',
          'Atención al detalle',
          'Apoyo intercultural y movilidad'
        ]
      }
    ]
  },
  {
    id: 'flower',
    name: 'Florería',
    koreanName: '꽃집',
    section: 'Experience & Achievements',
    sectionEs: 'Experiencia y Logros',
    pictogram: '🌸',
    entrance: {
      x: 1140,
      y: 440,
      radius: 65,
      bounds: { minX: 1105, maxX: 1175, minY: 420, maxY: 515 }
    },
    title: 'Experiencia Profesional y Logros',
    subtitle: 'Atención Institucional y Administración de Bases de Datos en el ITAM',
    badge: 'Experiencia y Logros',
    positions: [
      {
        role: 'Asistente',
        department: 'Servicios de Carrera (Career Services), ITAM',
        period: 'Feb 2026 – Presente',
        bullets: [
          'Atención directa a estudiantes y reclutadores para resolver dudas y problemas de acceso a sistemas por múltiples canales de comunicación, asegurando una experiencia eficiente en las plataformas universitarias.',
          'Apoyo en la bolsa de trabajo universitaria mediante la carga y actualización de 250–300 vacantes laborales.',
          'Identificación y preparación de oportunidades profesionales curadas para su difusión con Directores de Carrera y estudiantes.',
          'Preparación de conjuntos de datos para reportes institucionales mediante extracción y limpieza de información de eventos de reclutamiento y verificación de +500 perfiles estudiantiles.'
        ]
      },
      {
        role: 'Asistente',
        department: 'Oficina de Procuración de Fondos (Fundraising Office), ITAM',
        period: 'Ago 2025 – Feb 2026',
        bullets: [
          'Administración de Blackbaud eTapestry para mantener registros precisos de donantes en múltiples fondos.',
          'Actualización de información de donantes en bases de datos, apoyando procesos de facturación y reportes para más de 300 donantes.',
          'Investigación y verificación de datos de donantes en fuentes internas y externas para completar y fortalecer perfiles.',
          'Contacto directo con 280–300 donantes para recopilar datos de facturación manteniendo una comunicación clara y profesional.',
          'Atención diaria de dudas de donantes por teléfono, correo electrónico y WhatsApp, resolviendo incidencias y dando seguimiento oportuno.'
        ]
      }
    ],
    honors: [
      {
        title: 'Beca Fondo Miguel Mancera (FMM)',
        detail: 'Beneficiaria de la beca académica Fondo Miguel Mancera en el ITAM.'
      }
    ]
  }
];
