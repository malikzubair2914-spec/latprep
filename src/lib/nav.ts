/** Central navigation definition — used by the header, mobile menu and footer. */

export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

export interface NavGroup {
  title: string;
  links: NavLink[];
}

export const primaryNav: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Learn', href: '/learn' },
  { label: 'Practice', href: '/practice' },
  { label: 'Mock Exam', href: '/mock-exam' },
];

export const moreGroups: NavGroup[] = [
  {
    title: 'Core Study',
    links: [
      { label: 'Learning Hub', href: '/learn', description: 'Lessons, notes and recall' },
      { label: 'Full LAT Mock Exam', href: '/mock-exam', description: '75 questions under timing' },
      { label: 'Weekend Challenge', href: '/weekend-challenge', description: 'Weekly timed test' },
    ],
  },
  {
    title: 'MCQ Practice',
    links: [
      { label: 'Subject-wise MCQs', href: '/practice', description: 'Build a custom quiz' },
      { label: 'Timed Practice', href: '/practice/timed', description: 'Against the clock' },
      { label: 'Revision Mode', href: '/revision', description: 'Your wrong answers' },
      { label: 'Past Papers', href: '/past-papers', description: 'Year-wise papers' },
    ],
  },
  {
    title: 'Written Preparation',
    links: [
      { label: 'Essays', href: '/essays', description: 'Model answers and frameworks' },
      { label: 'Personal Statements', href: '/personal-statements', description: 'Samples and structure' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'My Badges', href: '/badges' },
      { label: 'Tips & Tricks', href: '/tips' },
      { label: 'Latest LAT Updates', href: '/updates' },
      { label: 'Exam Details', href: '/exam-details' },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
];

export const footerGroups: NavGroup[] = [
  {
    title: 'Preparation Tools',
    links: [
      { label: 'Subject MCQs', href: '/practice' },
      { label: 'Past Papers', href: '/past-papers' },
      { label: 'Weekend Test', href: '/weekend-challenge' },
      { label: 'My Badges', href: '/badges' },
      { label: 'Study Plans', href: '/study-plans' },
    ],
  },
  {
    title: 'Written Preparation',
    links: [
      { label: 'Essays', href: '/essays' },
      { label: 'Personal Statements', href: '/personal-statements' },
      { label: 'Tips & Tricks', href: '/tips' },
      { label: 'LAT Updates', href: '/updates' },
      { label: 'Exam Details', href: '/exam-details' },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Learning Hub', href: '/learn' },
      { label: 'Revision Mode', href: '/revision' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
      { label: 'Accessibility', href: '/accessibility' },
      { label: 'Sitemap', href: '/sitemap' },
    ],
  },
];

/** Flat list of every route for the HTML sitemap page. */
export const allRoutes: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Learning Hub', href: '/learn' },
  { label: 'Practice', href: '/practice' },
  { label: 'Timed Practice', href: '/practice/timed' },
  { label: 'Mock Exam', href: '/mock-exam' },
  { label: 'Past Papers', href: '/past-papers' },
  { label: 'Revision Mode', href: '/revision' },
  { label: 'Weekend Challenge', href: '/weekend-challenge' },
  { label: 'My Badges', href: '/badges' },
  { label: 'Essays', href: '/essays' },
  { label: 'Personal Statements', href: '/personal-statements' },
  { label: 'Tips & Tricks', href: '/tips' },
  { label: 'LAT Updates', href: '/updates' },
  { label: 'Exam Details', href: '/exam-details' },
  { label: 'Study Plans', href: '/study-plans' },
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Login', href: '/login' },
  { label: 'Register', href: '/register' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Cookie Policy', href: '/cookies' },
  { label: 'Accessibility', href: '/accessibility' },
  { label: 'Sitemap', href: '/sitemap' },
];
