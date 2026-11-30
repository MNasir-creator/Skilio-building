/**
 * The tutorial-style courses shown in the Courses section, in tab order.
 * `slug` is the course slug in the database (see content/tutorials).
 */
export const tutorialCourses = [
  {
    slug: "python-tutorial",
    short: "Python",
    accent: "blue",
    blurb: "The language of data science and automation.",
  },
  {
    slug: "numpy-tutorial",
    short: "NumPy",
    accent: "teal",
    blurb: "Fast maths on whole arrays of numbers.",
  },
  {
    slug: "pandas-tutorial",
    short: "Pandas",
    accent: "amber",
    blurb: "Load, clean and analyse tables of data.",
  },
  {
    slug: "cpp-tutorial",
    short: "C++",
    accent: "rose",
    blurb: "A fast, compiled language for systems and games.",
  },
] as const;

export type TutorialCourse = (typeof tutorialCourses)[number];

export function findTutorialCourse(slug: string): TutorialCourse | undefined {
  return tutorialCourses.find((c) => c.slug === slug);
}
