import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TrackTree } from "@/components/learn/track-tree";
import { careerTracks, findCareerTrack, trackNodes, type CareerTrack } from "@/config/tracks";
import { buildTrackTree, type TrackPathInfo } from "@/lib/tracks";
import { loadTutorials } from "../../scripts/tutorials.mjs";

const tutorials = loadTutorials() as { path: { slug: string; title: string } }[];
const contentPaths = new Set(tutorials.map((c) => c.path.slug));
const dataScience = findCareerTrack("data-science")!;

/** Published paths with `n` lessons each, ids like "python-1". */
function pathsFor(track: CareerTrack, n = 3, skip: string[] = []): TrackPathInfo[] {
  return trackNodes(track.root)
    .filter((node) => !skip.includes(node.path))
    .map((node) => ({
      slug: node.path,
      title: `T:${node.path}`,
      lessonIds: Array.from({ length: n }, (_, i) => `${node.path}-${i + 1}`),
    }));
}
const all = (slug: string, n = 3) => Array.from({ length: n }, (_, i) => `${slug}-${i + 1}`);

describe("career tracks config", () => {
  it("has unique, URL-safe track slugs", () => {
    const slugs = careerTracks.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("only uses learning paths that exist in content/tutorials, each once per track", () => {
    for (const track of careerTracks) {
      const paths = trackNodes(track.root).map((n) => n.path);
      expect(new Set(paths).size, track.slug).toBe(paths.length);
      for (const p of paths) expect(contentPaths.has(p), `${track.slug}: ${p}`).toBe(true);
    }
  });

  it("gives every course a reason to be on the track", () => {
    for (const track of careerTracks) {
      for (const node of trackNodes(track.root)) expect(node.why.length).toBeGreaterThan(10);
    }
  });

  it("builds the Data Science tree from Python, with Pandas before the data courses", () => {
    expect(dataScience.root.path).toBe("python");
    expect(dataScience.root.children?.map((c) => c.path)).toEqual(["numpy", "sql"]);
    const pandas = trackNodes(dataScience.root).find((n) => n.path === "pandas")!;
    expect(trackNodes(pandas).map((n) => n.path)).toEqual([
      "pandas",
      "statistics",
      "machine-learning",
      "data-visualization",
    ]);
  });

  it("finds tracks by slug only", () => {
    expect(findCareerTrack("data-science")?.title).toBe("Data Science");
    expect(findCareerTrack("nope")).toBeUndefined();
  });
});

describe("buildTrackTree", () => {
  it("suggests the first course to a new learner", () => {
    const tree = buildTrackTree(dataScience, pathsFor(dataScience), new Set());
    expect(tree.next?.path).toBe("python");
    expect(tree.root.isNext).toBe(true);
    expect(tree.root.status).toBe("not-started");
    expect(tree.courses).toBe(7);
    expect(tree.total).toBe(21);
    expect(tree.done).toBe(0);
  });

  it("opens both branches once Python is finished and suggests the first", () => {
    const tree = buildTrackTree(dataScience, pathsFor(dataScience), new Set(all("python")));
    expect(tree.root.status).toBe("done");
    expect(tree.next?.path).toBe("numpy");
    expect(tree.done).toBe(3);
  });

  it("prefers a course the learner already started", () => {
    const done = new Set([...all("python"), "sql-1"]);
    const tree = buildTrackTree(dataScience, pathsFor(dataScience), done);
    expect(tree.next?.path).toBe("sql");
    const sql = tree.root.children.find((c) => c.path === "sql")!;
    expect(sql.status).toBe("in-progress");
    expect(sql.done).toBe(1);
  });

  it("does not suggest a course whose parent is unfinished", () => {
    // Python done, NumPy not started: Pandas must not be next even if SQL is done.
    const done = new Set([...all("python"), ...all("sql")]);
    const tree = buildTrackTree(dataScience, pathsFor(dataScience), done);
    expect(tree.next?.path).toBe("numpy");
  });

  it("shows unpublished courses as coming soon and never suggests them", () => {
    const tree = buildTrackTree(
      dataScience,
      pathsFor(dataScience, 3, ["python"]),
      new Set<string>(),
    );
    expect(tree.root.status).toBe("coming-soon");
    expect(tree.root.available).toBe(false);
    expect(tree.root.title).toBe("python");
    expect(tree.next).toBeNull();
  });

  it("has no next course when everything is complete", () => {
    const done = new Set(trackNodes(dataScience.root).flatMap((n) => all(n.path)));
    const tree = buildTrackTree(dataScience, pathsFor(dataScience), done);
    expect(tree.next).toBeNull();
    expect(tree.done).toBe(tree.total);
  });

  it("ignores completed lessons from other courses", () => {
    const tree = buildTrackTree(dataScience, pathsFor(dataScience), new Set(["cpp-1"]));
    expect(tree.done).toBe(0);
  });
});

describe("TrackTree", () => {
  it("renders the courses as nested lists with links and the next step", () => {
    const tree = buildTrackTree(dataScience, pathsFor(dataScience), new Set(all("python")));
    render(<TrackTree root={tree.root} label="Data Science courses" signedIn />);

    const list = screen.getByRole("list", { name: "Data Science courses" });
    const links = within(list).getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      "/learn/python",
      "/learn/numpy",
      "/learn/pandas",
      "/learn/statistics",
      "/learn/machine-learning",
      "/learn/data-visualization",
      "/learn/sql",
    ]);
    // Machine learning is three lists deep below Python: Python > NumPy > Pandas > Statistics.
    const ml = screen.getByRole("link", { name: "T:machine-learning" });
    expect(ml.closest("li")?.parentElement?.closest("li")?.textContent).toContain("T:statistics");
    expect(screen.getByText("Next step").closest("[data-testid=track-course]")).toHaveTextContent(
      "T:numpy",
    );
    expect(screen.getByText("Completed, start here")).toBeInTheDocument();
    expect(screen.getAllByText("Not started, after T:pandas")).toHaveLength(2);
    expect(screen.getAllByRole("progressbar")).toHaveLength(7);
  });

  it("shows lesson counts instead of progress to visitors, and no link for unpublished courses", () => {
    const tree = buildTrackTree(dataScience, pathsFor(dataScience, 4, ["sql"]), new Set());
    render(<TrackTree root={tree.root} label="Data Science courses" signedIn={false} />);
    expect(screen.queryAllByRole("progressbar")).toHaveLength(0);
    expect(screen.getAllByText("4 lessons")).toHaveLength(6);
    expect(screen.queryByRole("link", { name: "sql" })).toBeNull();
    expect(screen.getByText("Coming soon")).toBeInTheDocument();
  });
});
