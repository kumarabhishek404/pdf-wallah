export type SeedGroup = { slug: string; name: string; subjects: string[] };
export type SeedExam = {
  slug: string;
  name: string;
  code: string;
  seoTitle: string;
  seoDescription: string;
  subjects?: string[];
  groups?: SeedGroup[];
};

const tetSubjects = [
  'Child Development & Pedagogy',
  'Hindi',
  'English',
  'Sanskrit',
  'Mathematics',
  'Environmental Studies',
  'Science',
  'Social Science',
];

export const EXAMS: SeedExam[] = [
  {
    slug: 'uppcs',
    name: 'UPPCS',
    code: 'UPPCS',
    seoTitle: 'UPPCS Notes, Test Series aur Physical Books | PDF Wallah Prayagraj',
    seoDescription:
      'UPPCS Prelims, CSAT, Essay aur GS papers ke Hindi/English PDF notes, test series aur physical books.',
    subjects: [
      'Prelims GS 1',
      'CSAT',
      'General Hindi',
      'Essay',
      'GS 1',
      'GS 2',
      'GS 3',
      'GS 4',
      'GS 5 (UP Special)',
      'GS 6 (UP Special)',
      'Current Affairs',
    ],
  },
  {
    slug: 'assistant-professor',
    name: 'Assistant Professor',
    code: 'AP',
    seoTitle: 'Assistant Professor Notes aur Test Series | PDF Wallah',
    seoDescription:
      'Assistant Professor subject-wise Hindi/English PDF notes, test series aur physical books.',
    subjects: [
      'Hindi',
      'English',
      'History',
      'Geography',
      'Economics',
      'Sociology',
      'Political Science',
      'Commerce',
      'Education',
      'Home Science',
      'Mathematics',
      'Physics',
      'Chemistry',
      'Botany',
      'Zoology',
      'GK / Reasoning / Language',
    ],
  },
  {
    slug: 'up-tgt',
    name: 'UP TGT',
    code: 'TGT',
    seoTitle: 'UP TGT Notes, Test Series aur Books | PDF Wallah Prayagraj',
    seoDescription:
      'UP TGT 2026 ke subject-wise Hindi aur English PDF notes, test series aur physical books.',
    subjects: [
      'GK',
      'Hindi',
      'English',
      'Sanskrit',
      'Urdu',
      'Maths',
      'Science',
      'Biology',
      'Social Science',
      'Home Science',
      'Commerce',
      'Agriculture',
      'Art',
      'Music',
      'Physical Education',
    ],
  },
  {
    slug: 'up-pgt',
    name: 'UP PGT',
    code: 'PGT',
    seoTitle: 'UP PGT Notes, Test Series aur Books | PDF Wallah Prayagraj',
    seoDescription:
      'UP PGT ke subject-wise Hindi/English PDF notes, test series aur physical books.',
    subjects: [
      'GK',
      'Hindi',
      'English',
      'Sanskrit',
      'Urdu',
      'Maths',
      'Physics',
      'Chemistry',
      'Biology',
      'History',
      'Geography',
      'Civics',
      'Economics',
      'Sociology',
      'Psychology',
      'Education',
      'Home Science',
      'Commerce',
      'Agriculture',
      'Art',
      'Music',
      'Physical Education',
      'Logic',
      'Military Science',
    ],
  },
  {
    slug: 'nvs',
    name: 'NVS',
    code: 'NVS',
    seoTitle: 'NVS Notes aur Test Series | PDF Wallah',
    seoDescription: 'NVS PGT/TGT/PRT ke subject-wise PDF notes, test series aur physical books.',
    subjects: [
      'Hindi',
      'English',
      'Maths',
      'Science',
      'Social Science',
      'Computer Science',
      'Art',
      'Music',
      'Physical Education',
      'Librarian',
      'GK / Reasoning / Language',
    ],
  },
  {
    slug: 'kvs',
    name: 'KVS',
    code: 'KVS',
    seoTitle: 'KVS Notes aur Test Series | PDF Wallah',
    seoDescription: 'KVS ke subject-wise Hindi/English PDF notes, test series aur physical books.',
    subjects: [
      'Hindi',
      'English',
      'Sanskrit',
      'Maths',
      'Science',
      'Social Science',
      'Computer Science',
      'Art',
      'Music',
      'Physical Education',
      'Librarian',
      'GK / Reasoning / Language',
    ],
  },
  {
    slug: 'dsssb',
    name: 'DSSSB',
    code: 'DSSSB',
    seoTitle: 'DSSSB Notes aur Test Series | PDF Wallah',
    seoDescription: 'DSSSB ke subject-wise PDF notes, test series aur physical books.',
    subjects: [
      'Hindi',
      'English',
      'Maths',
      'Science',
      'Social Science',
      'Sanskrit',
      'Urdu',
      'Home Science',
      'Computer Science',
      'Art',
      'Music',
      'Physical Education',
      'Special Education',
      'GK / Reasoning / Language',
    ],
  },
  {
    slug: 'bpsc-tre',
    name: 'BPSC TRE',
    code: 'BPSC',
    seoTitle: 'BPSC TRE Notes, Test Series aur Books | PDF Wallah',
    seoDescription:
      'BPSC TRE Class 1-5, 6-8, 9-10 aur 11-12 ke subject-wise PDF notes, test series aur physical books.',
    groups: [
      {
        slug: 'class-1-5',
        name: 'Class 1-5',
        subjects: ['Hindi', 'English', 'Sanskrit', 'Urdu', 'Maths', 'EVS', 'General Studies'],
      },
      {
        slug: 'class-6-8',
        name: 'Class 6-8',
        subjects: [
          'Hindi',
          'English',
          'Sanskrit',
          'Urdu',
          'Maths',
          'Science',
          'Social Science',
          'General Studies',
        ],
      },
      {
        slug: 'class-9-10',
        name: 'Class 9-10',
        subjects: [
          'Hindi',
          'English',
          'Sanskrit',
          'Urdu',
          'Maths',
          'Science',
          'Social Science',
          'Home Science',
          'Music',
          'Fine Arts',
          'Physical Education',
          'General Studies',
        ],
      },
      {
        slug: 'class-11-12',
        name: 'Class 11-12',
        subjects: [
          'Hindi',
          'English',
          'Sanskrit',
          'Urdu',
          'Maths',
          'Physics',
          'Chemistry',
          'Botany',
          'Zoology',
          'History',
          'Political Science',
          'Geography',
          'Economics',
          'Sociology',
          'Psychology',
          'Home Science',
          'Computer Science',
          'Accountancy',
          'Business Studies',
          'Music',
          'Fine Arts',
          'Physical Education',
          'General Studies',
        ],
      },
    ],
  },
  {
    slug: 'tet',
    name: 'TET',
    code: 'TET',
    seoTitle: 'TET Notes aur Test Series | PDF Wallah',
    seoDescription: 'TET ke subject-wise PDF notes, test series aur physical books.',
    subjects: tetSubjects,
  },
  {
    slug: 'super-tet',
    name: 'Super TET',
    code: 'STET',
    seoTitle: 'Super TET Notes aur Test Series | PDF Wallah',
    seoDescription: 'Super TET ke subject-wise PDF notes, test series aur physical books.',
    subjects: tetSubjects,
  },
  {
    slug: 'ctet',
    name: 'CTET',
    code: 'CTET',
    seoTitle: 'CTET Notes aur Test Series | PDF Wallah',
    seoDescription: 'CTET ke subject-wise PDF notes, test series aur physical books.',
    subjects: tetSubjects,
  },
  {
    slug: 'ssc',
    name: 'SSC',
    code: 'SSC',
    seoTitle: 'SSC GD CGL CHSL MTS Notes aur Test Series | PDF Wallah',
    seoDescription: 'SSC GD, CGL, CHSL aur MTS ke PDF notes, test series aur physical books.',
    groups: [
      { slug: 'gd', name: 'GD', subjects: ['Maths', 'Reasoning', 'English', 'GK'] },
      { slug: 'cgl', name: 'CGL', subjects: ['Maths', 'Reasoning', 'English', 'GK'] },
      { slug: 'chsl', name: 'CHSL', subjects: ['Maths', 'Reasoning', 'English', 'GK'] },
      { slug: 'mts', name: 'MTS', subjects: ['Maths', 'Reasoning', 'English', 'GK'] },
    ],
  },
  {
    slug: 'upsi-daroga',
    name: 'UPSI Daroga',
    code: 'UPSI',
    seoTitle: 'UPSI Daroga Notes, Paid Test Series aur Books | PDF Wallah',
    seoDescription:
      'UPSI Daroga ke Hindi/English PDF notes, paid test series aur physical books. 60 sets, 9,600 MCQs.',
    subjects: [
      'GK',
      'Hindi',
      'Maths',
      'Reasoning',
      'Constitution & Law (BNS / BNSS)',
      'Computer',
      'Current Affairs',
    ],
  },
  {
    slug: 'up-constable',
    name: 'UP Constable',
    code: 'UPCON',
    seoTitle: 'UP Constable Notes aur Test Series | PDF Wallah',
    seoDescription: 'UP Constable ke PDF notes, test series aur physical books.',
    subjects: ['Maths', 'Reasoning', 'Hindi', 'GK / Science'],
  },
  {
    slug: 'group-d',
    name: 'Group D',
    code: 'GD',
    seoTitle: 'Group D Notes aur Test Series | PDF Wallah',
    seoDescription: 'Group D ke PDF notes, test series aur physical books.',
    subjects: ['Maths', 'Reasoning', 'Science', 'GK'],
  },
  {
    slug: 'railway-ntpc',
    name: 'Railway NTPC',
    code: 'NTPC',
    seoTitle: 'Railway NTPC Notes aur Test Series | PDF Wallah',
    seoDescription: 'Railway NTPC ke PDF notes, test series aur physical books.',
    subjects: ['Maths', 'Reasoning', 'GK / Science'],
  },
  {
    slug: 'sssc',
    name: 'SSSC',
    code: 'SSSC',
    seoTitle: 'SSSC / UPSSSC PET Lekhpal VDO Notes | PDF Wallah',
    seoDescription:
      'SSSC / UPSSSC PET, Lekhpal, VDO aur dusre posts ke PDF notes, test series aur physical books.',
    groups: [
      { slug: 'pet', name: 'PET', subjects: ['Hindi', 'Maths', 'Reasoning', 'GK', 'Computer'] },
      { slug: 'lekhpal', name: 'Lekhpal', subjects: ['Hindi', 'Maths', 'Reasoning', 'GK', 'Computer'] },
      { slug: 'vdo', name: 'VDO', subjects: ['Hindi', 'Maths', 'Reasoning', 'GK', 'Computer'] },
      {
        slug: 'junior-assistant',
        name: 'Junior Assistant',
        subjects: ['Hindi', 'Maths', 'Reasoning', 'GK', 'Computer'],
      },
      {
        slug: 'stenographer',
        name: 'Stenographer',
        subjects: ['Hindi', 'Maths', 'Reasoning', 'GK', 'Computer'],
      },
      {
        slug: 'forest-guard',
        name: 'Forest Guard',
        subjects: ['Hindi', 'Maths', 'Reasoning', 'GK', 'Computer'],
      },
    ],
  },
];

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function subjectCode(subject: string): string {
  return subject
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (/^\d+$/.test(word) ? word : word.charAt(0).toUpperCase()))
    .join('');
}
