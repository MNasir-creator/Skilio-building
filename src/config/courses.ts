/**
 * The tutorial-style courses shown in the Courses section, in tab order.
 * `slug` is the course slug in the database (see content/tutorials) and `path`
 * the slug of its learning path. `cover` is the banner shown on both cards.
 */
export const tutorialCourses = [
  {
    slug: "python-tutorial",
    path: "python",
    logo: "/logos/python.svg",
    cover: "/covers/python-1280.webp",
    short: "Python",
    accent: "blue",
    blurb: "The language of data science and automation.",
  },
  {
    slug: "numpy-tutorial",
    path: "numpy",
    logo: "/logos/numpy.svg",
    cover: "/covers/numpy-1280.webp",
    short: "NumPy",
    accent: "teal",
    blurb: "Fast maths on whole arrays of numbers.",
  },
  {
    slug: "pandas-tutorial",
    path: "pandas",
    logo: "/logos/pandas.svg",
    cover: "/covers/pandas-1280.webp",
    short: "Pandas",
    accent: "amber",
    blurb: "Load, clean and analyse tables of data.",
  },
  {
    slug: "cpp-tutorial",
    path: "cpp",
    logo: "/logos/cpp.svg",
    cover: "/covers/cpp-1280.webp",
    short: "C++",
    accent: "rose",
    blurb: "A fast, compiled language for systems and games.",
  },
  {
    slug: "statistics-tutorial",
    path: "statistics",
    cover: "/covers/statistics-1280.webp",
    short: "Statistics",
    accent: "violet",
    blurb: "Describe data, measure uncertainty and test ideas.",
  },
  {
    slug: "sql-tutorial",
    path: "sql",
    cover: "/covers/sql-1280.webp",
    short: "SQL",
    accent: "sky",
    blurb: "Ask questions of databases with queries.",
  },
  {
    slug: "data-visualization-tutorial",
    path: "data-visualization",
    cover: "/covers/dataviz-1280.webp",
    short: "Data visualization",
    accent: "orange",
    blurb: "Clear, honest charts with Matplotlib.",
  },
  {
    slug: "machine-learning-tutorial",
    path: "machine-learning",
    cover: "/covers/ml-1280.webp",
    short: "Machine learning",
    accent: "emerald",
    blurb: "Train and test models with scikit-learn.",
  },
] as const;

export type TutorialCourse = (typeof tutorialCourses)[number];

/**
 * The banner picture for a course slug or a learning-path slug, or undefined
 * when it has none (the card then draws a generated cover instead).
 */
export function coverImageFor(slug: string): string | undefined {
  return tutorialCourses.find((c) => c.slug === slug || c.path === slug)?.cover;
}

export function findTutorialCourse(slug: string): TutorialCourse | undefined {
  return tutorialCourses.find((c) => c.slug === slug);
}
