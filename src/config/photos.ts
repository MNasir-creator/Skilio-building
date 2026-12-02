/**
 * Licensed pictures used on the site, with what each licence requires us to
 * show. All come from Wikimedia Commons; see /credits.
 */
export interface PhotoCredit {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  author: string;
  license: string;
  licenseUrl: string | null;
  source: string;
}

export const photos = {
  learning: {
    src: "/photos/learning-1280.webp",
    width: 1280,
    height: 854,
    alt: "Two people reading code together on a laptop",
    title: "Wocintech (microsoft) - 61",
    author: "WOCinTech Chat",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    source: "https://commons.wikimedia.org/wiki/File:Wocintech_(microsoft)_-_61_(25926639341).jpg",
  },
  hiring: {
    src: "/photos/hiring-1280.webp",
    width: 1280,
    height: 853,
    alt: "Two developers looking at code on a laptop in a shared office",
    title: "Programmers",
    author: "Lbronn",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Programmers.jpg",
  },
  hackathon: {
    src: "/photos/hackathon-1280.webp",
    width: 1280,
    height: 852,
    alt: "A busy hackathon hall with teams coding at long tables",
    title: "Junction 2015",
    author: "Vmuru",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source: "https://commons.wikimedia.org/wiki/File:Junction_2015.jpg",
  },
} satisfies Record<string, PhotoCredit>;

/** Official project logos. Each belongs to its project; shown to name the course. */
export const logoCredits = [
  {
    name: "Python logo",
    owner: "Python Software Foundation",
    license: "Public domain (trademark of the PSF)",
    source: "https://commons.wikimedia.org/wiki/File:Python-logo-notext.svg",
  },
  {
    name: "NumPy logo",
    owner: "NumPy project (Isabela Presedo-Floyd)",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:NumPy_logo_2020.svg",
  },
  {
    name: "pandas logo",
    owner: "pandas project (Marc Garcia)",
    license: "BSD",
    source: "https://commons.wikimedia.org/wiki/File:Pandas_mark.svg",
  },
  {
    name: "C++ logo",
    owner: "Standard C++ Foundation (Jeremy Kratz)",
    license: "Public domain",
    source: "https://commons.wikimedia.org/wiki/File:ISO_C%2B%2B_Logo.svg",
  },
] as const;
