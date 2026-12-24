// All names and activity are illustrative and intentionally local to this demo.
export const directory = [
  {
    id: 'anjali',
    name: 'Dr. Anjali Rathnayake',
    university: 'University of Kelaniya',
    department: 'Environmental Management',
    area: 'Environmental Science',
    tags: [
      'Environmental Policy',
      'Climate Change',
      'Sustainability',
      'Water Resources',
      'Community Resilience',
    ],
    title: 'Senior Lecturer',
    degree: 'PhD in Environmental Science',
    qualifications: 'MSc in Environmental Management  |  BSc in Biology',
    bio: 'I study how communities in South Asia adapt to climate change and manage their water resources. My work brings together field observations, data analysis and policy research. I enjoy helping students turn a local environmental problem into a question they can investigate, from selecting a study site to interpreting the results.',
    publications: 40,
    projects: 6,
    students: 15,
    awards: 3,
  },
  {
    id: 'rohan',
    name: 'Dr. Rohan Perera',
    university: 'University of Moratuwa',
    department: 'Computer Science & Engineering',
    area: 'Computer Science',
    tags: ['Machine Learning', 'Data Science', 'Computer Vision', 'Artificial Intelligence'],
    title: 'Senior Lecturer',
    degree: 'PhD in Computer Science',
    qualifications: 'MSc in Artificial Intelligence  |  BSc in Engineering',
    bio: 'My lab uses satellite imagery and computer vision to map environmental change. I help students define a baseline, spot problems in training data and evaluate whether a model will work beyond the original study area.',
    publications: 36,
    projects: 8,
    students: 21,
    awards: 4,
    soon: true,
  },
  {
    id: 'ishara',
    name: 'Prof. Ishara Senanayake',
    university: 'University of Colombo',
    department: 'Community Medicine',
    area: 'Public Health',
    tags: ['Public Health', 'Epidemiology', 'Health Systems', 'Community Health'],
    title: 'Professor',
    degree: 'PhD in Epidemiology',
    qualifications: 'Master of Public Health  |  MBBS',
    bio: 'I research how people access health services in rural communities. I work with students on study design, survey development and careful interpretation of population data, with a focus on research ethics.',
    publications: 53,
    projects: 12,
    students: 30,
    awards: 5,
  },
  {
    id: 'nuwan',
    name: 'Prof. Nuwan Jayasinghe',
    university: 'University of Peradeniya',
    department: 'Materials Engineering',
    area: 'Materials Science',
    tags: ['Materials Science', 'Nanomaterials', 'Renewable Energy', 'Advanced Materials'],
    title: 'Professor',
    degree: 'PhD in Materials Engineering',
    qualifications: 'MSc in Nanotechnology  |  BSc in Engineering',
    bio: 'I investigate materials for energy storage and the use of local resources in low-carbon construction. I mentor students on experimental design, materials characterization and reproducible analysis.',
    publications: 62,
    projects: 11,
    students: 34,
    awards: 6,
  },
  {
    id: 'devika',
    name: 'Dr. Devika Fernando',
    university: 'Rajarata University',
    department: 'Biological Sciences',
    area: 'Biotechnology',
    tags: ['Biotechnology', 'Molecular Biology', 'Applied Biotechnology', 'Plant Science'],
    title: 'Senior Lecturer',
    degree: 'PhD in Biotechnology',
    qualifications: 'MSc in Plant Science  |  BSc in Biology',
    bio: 'I focus on plant science and sustainable agriculture. I support undergraduate researchers in reading scientific literature, choosing a feasible research question and presenting their findings clearly.',
    publications: 28,
    projects: 5,
    students: 17,
    awards: 2,
    soon: true,
  },
  {
    id: 'kasun',
    name: 'Dr. Kasun Wijesinghe',
    university: 'Sabaragamuwa University',
    department: 'Agricultural Sciences',
    area: 'Agricultural Science',
    tags: ['Agricultural Science', 'Soil Health', 'Climate-Smart Agriculture', 'Crop Science'],
    title: 'Senior Lecturer',
    degree: 'PhD in Agricultural Science',
    qualifications: 'MSc in Soil Science  |  BSc in Agriculture',
    bio: 'My research looks at soil health and crop responses to seasonal changes. I help students translate questions from the field into small, well-controlled trials and communicate results to growers.',
    publications: 31,
    projects: 9,
    students: 20,
    awards: 3,
  },
].map((mentor, index) => ({
  ...mentor,
  country: 'Sri Lanka',
  photo: './images/mentor' + (index + 1) + '.webp',
}))

export const universities = [
  ...directory.map((m) => m.university),
  'Uva Wellassa University',
  'University of Sri Jayewardenepura',
  'University of Ruhuna',
  'University of Jaffna',
  'Eastern University',
  'Wayamba University',
  'The Open University of Sri Lanka',
  'SLIIT',
].sort()

export function listMentors(db) {
  return directory.map((m) => {
    const settings = db.availability[m.id]
    const active = db.requests.filter((r) => r.mentorId === m.id && r.status === 'accepted').length
    const availability =
      !settings.enabled || settings.paused || active >= settings.capacity
        ? 'unavailable'
        : m.soon
          ? 'soon'
          : 'available'
    return { ...m, availability }
  })
}

const requestRows = [
  ['s4', 'devika', 'pending', 'Plant diversity in home gardens'],
  ['s1', 'anjali', 'accepted', 'Urban green spaces and community wellbeing'],
  ['s7', 'nuwan', 'declined', 'Energy storage in rural areas'],
  ['s2', 'rohan', 'accepted', 'Computer vision for crop monitoring'],
  ['s3', 'devika', 'accepted', 'Evaluating plant stress'],
  ['s5', 'ishara', 'pending', 'Access to primary care in rural villages'],
  ['s6', 'kasun', 'pending', 'Soil health and seasonal crop yields'],
  [
    'm1',
    'rohan',
    'pending',
    'Machine learning for urban flood prediction using satellite data',
    'Student A1027',
    'Research Project',
  ],
  [
    'm2',
    'rohan',
    'pending',
    'Sustainable materials for low-carbon building construction',
    'Student B3045',
    'Research Internship',
  ],
  [
    'm3',
    'rohan',
    'pending',
    'Impact of climate change on coastal water quality',
    'Student C7719',
    'Research Collaboration',
  ],
  ['m4', 'rohan', 'accepted', 'Traffic density estimation', 'Student D8392'],
  ['m5', 'rohan', 'accepted', 'Image classification for crop health', 'Student E1257'],
  ['m6', 'rohan', 'accepted', 'Forecasting seasonal rainfall', 'Student F4160'],
  ['m7', 'rohan', 'accepted', 'Evaluating Sinhala language models', 'Student G3549'],
  ['m8', 'rohan', 'accepted', 'Identifying signs of coastal erosion', 'Student H8792'],
  ['m9', 'rohan', 'completed', 'Analysing climate trends in the hill country', 'Student K9201'],
]

export function initialState() {
  const requests = requestRows.map(([id, mentorId, status, topic, student, type], index) => ({
    id,
    mentorId,
    student: student || 'Student',
    mine: !student,
    status,
    topic,
    area: directory.find((m) => m.id === mentorId).area,
    type: type || 'Research Mentorship',
    question:
      'How can I narrow my study on ' +
      topic.toLowerCase() +
      ' to a feasible research question for one semester?',
    support: 'I would appreciate feedback on study design, data sources and the analysis plan.',
    files: [],
    date: new Date(Date.UTC(2026, 11, 20 - index)).toISOString(),
  }))
  const applicants = [
    'Dr. Arjun Nirmala',
    'Dr. Kavya Perera',
    'Prof. Nethan Fernando',
    'Dr. Ishara Rathnayake',
    'Dr. Amani De Silva',
    'Dr. Ravi Abeywickrama',
    'Dr. Nimali Dias',
    'Dr. Lakshan Gamage',
    'Dr. Nuwan De Alwis',
    'Prof. Kumari Liyanage',
    'Dr. Hiran Jayasinghe',
    'Dr. Shalini Silva',
    'Dr. Saman Amarasinghe',
    'Dr. Sandali Fernando',
  ]
  const applications = applicants.map((name, index) => {
    const m = directory[[1, 0, 3, 2, 5, 4][index % 6]]
    return {
      id: 'app' + index,
      name,
      university: index === 0 ? 'Uva Wellassa University' : m.university,
      tags: m.tags.slice(0, 2),
      photo: m.photo,
      date: new Date(Date.UTC(2026, 11, 20 - index)).toISOString(),
      status: index === 2 || index === 3 ? 'verified' : 'pending',
    }
  })
  return {
    role: null,
    mentorId: 'rohan',
    profile: {
      name: 'Student',
      email: 'student@example.edu',
      country: 'Sri Lanka',
      university: 'Uva Wellassa University',
    },
    requests,
    applications,
    chats: {},
    reports: [],
    saved: ['scholar', 'gaps', 'zotero'],
    availability: Object.fromEntries(
      directory.map((m) => [m.id, { enabled: true, paused: false, capacity: 10 }]),
    ),
    bookings: [],
    readNotifications: [],
  }
}

export const storageKey = 'researchconnect-demo-v1'
export function readState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (saved && Array.isArray(saved.requests) && saved.availability) return saved
  } catch {
    /* Browsers may restrict storage in private mode. */
  }
  return initialState()
}
