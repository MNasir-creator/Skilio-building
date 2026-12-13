/**
 * Career tracks: the courses someone needs for a job, drawn as a tree on
 * /learn/tracks/<slug>. Each node is a learning path (by its slug, see
 * content/tutorials/<folder>/course.json). A child node builds on its parent,
 * so learners work down a branch; sibling branches can be taken in any order.
 *
 * To add a field (for example Web development):
 *   1. Write its courses in content/tutorials (see content/tutorials/README.md).
 *   2. Add a track below with a unique slug and a tree of path slugs.
 * Every path may appear only once in a track. tests/unit/tracks.test.ts checks
 * that every slug exists in content/tutorials.
 */

export interface TrackNode {
  /** Learning-path slug (the `path.slug` in a course.json). */
  path: string;
  /** Why this course is on the track, in one short sentence. */
  why: string;
  /** Courses that build on this one. */
  children?: readonly TrackNode[];
}

export interface CareerTrack {
  slug: string;
  title: string;
  /** One-line description for the track card. */
  summary: string;
  /** What someone who finishes the track can do. */
  outcome: string;
  root: TrackNode;
}

export const careerTracks: readonly CareerTrack[] = [
  {
    slug: "data-science",
    title: "Data Science",
    summary:
      "From your first line of Python to machine-learning models: every course a data scientist needs, in order.",
    outcome:
      "Clean and analyse data, query databases, explain results with statistics and charts, and build and test predictive models.",
    root: {
      path: "python",
      why: "The language every other course on this track uses.",
      children: [
        {
          path: "numpy",
          why: "Fast maths on whole arrays: the engine under Pandas and scikit-learn.",
          children: [
            {
              path: "pandas",
              why: "Load, clean and reshape real tables of data.",
              children: [
                {
                  path: "statistics",
                  why: "Describe data, measure uncertainty and tell real effects from luck.",
                  children: [
                    {
                      path: "machine-learning",
                      why: "Train, test and tune models that predict from data.",
                    },
                  ],
                },
                {
                  path: "data-visualization",
                  why: "Explore data and explain findings with clear, honest charts.",
                },
              ],
            },
          ],
        },
        {
          path: "sql",
          why: "Get the data out of databases, where most company data lives.",
        },
      ],
    },
  },
];

export function findCareerTrack(slug: string): CareerTrack | undefined {
  return careerTracks.find((t) => t.slug === slug);
}

/** Every node of a track, parents before children (depth-first). */
export function trackNodes(node: TrackNode): TrackNode[] {
  return [node, ...(node.children ?? []).flatMap(trackNodes)];
}
