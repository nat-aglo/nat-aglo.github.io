/**
 * CV Data Module.
 * Contains verified personal, academic, and professional information for Natalia Agredo López.
 * All entries are strictly derived from verified repository documents (documents/cv.pdf).
 * No achievements or qualifications have been invented.
 */

export const STOREFRONTS = [
  {
    id: 'cafe',
    name: 'Café',
    koreanName: '카페',
    section: 'About Me',
    pictogram: '☕',
    entrance: {
      x: 118,
      y: 440,
      radius: 65,
      bounds: { minX: 80, maxX: 155, minY: 420, maxY: 515 }
    },
    title: 'Natalia Agredo López',
    subtitle: 'Data Science Student · ITAM',
    badge: 'About Me · Sobre Mí',
    summary: 'Data Science student with a highly empathetic approach and proven experience in student support, database management, and administrative processes within Instituto Tecnológico Autónomo de México (ITAM). Highly organized and detail-oriented, eager to use cross-cultural communication skills and technical ability to effectively support international exchange students and local mobility programs. Fast learner, highly adaptable to new platforms, and a collaborative team player ready to ensure a smooth exchange experience for the student community.',
    highlights: [
      { label: 'Degree', value: 'B.S. in Data Science (7th Semester)' },
      { label: 'Institution', value: 'Instituto Tecnológico Autónomo de México (ITAM)' },
      { label: 'Scholarship', value: 'Fondo Miguel Mancera (FMM) Beneficiary' },
      { label: 'Email', value: 'natalia.agredo@itam.mx' }
    ],
    links: [
      { label: 'GitHub Profile', url: 'https://github.com/nat-aglo', icon: '💻' },
      { label: 'LinkedIn Profile', url: 'https://linkedin.com/in/natalia-a-06171441a', icon: '💼' },
      { label: 'Download Full PDF CV', url: 'documents/cv.pdf', icon: '📄' }
    ]
  },
  {
    id: 'bookstore',
    name: 'Bookstore',
    koreanName: '서점',
    section: 'Education',
    pictogram: '📖',
    entrance: {
      x: 385,
      y: 440,
      radius: 65,
      bounds: { minX: 350, maxX: 420, minY: 420, maxY: 515 }
    },
    title: 'Academic Education & Honors',
    subtitle: 'Instituto Tecnológico Autónomo de México (ITAM)',
    badge: 'Education · Educación',
    items: [
      {
        institution: 'Instituto Tecnológico Autónomo de México (ITAM)',
        degree: 'Bachelor of Science (B.S.) in Data Science',
        period: '7th Semester',
        gpa: 'Cumulative GPA: 8.66 / 10',
        distinctions: [
          'Fondo Miguel Mancera (FMM) scholarship recipient.'
        ]
      }
    ]
  },
  {
    id: 'stationery',
    name: 'Stationery & Toy Shop',
    koreanName: '문구 & 완구',
    section: 'Projects',
    pictogram: '🧸',
    entrance: {
      x: 682,
      y: 440,
      radius: 65,
      bounds: { minX: 650, maxX: 715, minY: 420, maxY: 515 }
    },
    title: 'Technical Projects & Portfolio',
    subtitle: 'Data Science & Interactive Web Development',
    badge: 'Projects · Proyectos',
    items: [
      {
        name: '2D Interactive CV Game & Portfolio',
        technologies: ['Vanilla JavaScript (ES6+)', 'HTML5 Canvas', 'CSS3', 'Node.js Test Runner'],
        description: 'An interactive personal CV game inspired by Korean neighborhoods (Ikseon-dong) featuring Miffy, a custom modular game loop, AABB collision resolution with wall sliding, fixed 1280×720 viewport, and stationery-styled modal interactions with zero external dependencies.',
        url: 'https://github.com/nat-aglo/nat-aglo.github.io'
      },
      {
        name: 'Data Science & Software Repositories',
        technologies: ['Python', 'Java', 'Data Analysis & Algorithms'],
        description: 'Coursework and personal development repositories in Python and Java focused on data manipulation, database structuring, and algorithmic problem-solving.',
        url: 'https://github.com/nat-aglo',
        note: 'Note: Additional specific academic or independent data science projects may be added here as new repositories are completed.'
      }
    ]
  },
  {
    id: 'convenience',
    name: 'Convenience Store',
    koreanName: '편의점',
    section: 'Technical Skills',
    pictogram: '🧺',
    entrance: {
      x: 872,
      y: 440,
      radius: 65,
      bounds: { minX: 840, maxX: 905, minY: 420, maxY: 515 }
    },
    title: 'Technical Skills & Tooling',
    subtitle: 'Programming, Data Systems & Professional Competencies',
    badge: 'Technical Skills · Habilidades',
    categories: [
      {
        category: 'Programming & Analysis',
        skills: ['Python', 'Java', 'Data Analysis', 'Algorithmic Problem-Solving']
      },
      {
        category: 'Databases & CRM Systems',
        skills: ['CRM & Database Management', 'Blackbaud eTapestry', 'Donor Records Administration']
      },
      {
        category: 'Data Quality & Reporting',
        skills: ['Data Extraction', 'Validation & Quality Control', 'Data Cleaning', 'Institutional Reporting']
      },
      {
        category: 'Languages',
        skills: ['Spanish (Native)', 'English (B2 Upper Intermediate)']
      },
      {
        category: 'Professional Strengths',
        skills: [
          'Assertive Communication',
          'Inquiry Resolution & Follow-Up Tracking',
          'Attention to Detail',
          'Cross-Cultural Mobility Support',
          'Collaborative Team Player'
        ]
      }
    ]
  },
  {
    id: 'flower',
    name: 'Flower Shop',
    koreanName: '꽃집',
    section: 'Experience & Achievements',
    pictogram: '🌸',
    entrance: {
      x: 1140,
      y: 440,
      radius: 65,
      bounds: { minX: 1105, maxX: 1175, minY: 420, maxY: 515 }
    },
    title: 'Professional Experience & Achievements',
    subtitle: 'Institutional Support & Database Administration at ITAM',
    badge: 'Experience & Achievements · Experiencia',
    positions: [
      {
        role: 'Assistant',
        department: 'Career Services, ITAM',
        period: 'Feb 2026 – Present',
        bullets: [
          'Provide direct support to students and recruiters by resolving inquiries and system access issues through multiple communication channels, ensuring an efficient experience with university platforms.',
          'Support the university job board by uploading and updating 250–300 job opportunities.',
          'Serve as a source of professional opportunities by identifying and preparing curated information for distribution to Career Directors and student outreach.',
          'Prepare datasets for institutional reports by extracting and cleaning information from recruitment events and verifying 250 student profiles.'
        ]
      },
      {
        role: 'Assistant',
        department: 'Fundraising Office, ITAM',
        period: 'Aug 2025 – Feb 2026',
        bullets: [
          'Managed Blackbaud eTapestry to maintain accurate donor records across multiple funds.',
          'Updated donor information across databases, supporting billing and reporting processes for 300+ donors.',
          'Researched and verified donor data through internal and external sources to strengthen and complete database profiles.',
          'Conducted donor outreach to collect billing information, successfully reaching 280–300 donors and keeping clear, professional communication.',
          'Handled daily inquiries from donors across multiple communication channels (phone, email, and WhatsApp), resolving issues and ensuring prompt follow-up.'
        ]
      }
    ],
    honors: [
      {
        title: 'Fondo Miguel Mancera (FMM) Scholarship',
        detail: 'Beneficiary of the prestigious Fondo Miguel Mancera academic scholarship at ITAM.'
      }
    ]
  }
];
