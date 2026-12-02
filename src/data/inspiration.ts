// The "inspiration" page (/pages/inspiration), linked from the bottom of the about page.
// Add a line to any list: { name, url, note }. A list with nothing in it is hidden.

export type InspirationEntry = {
  name: string;
  url?: string;
  /** What it inspired or what it's used for, e.g. "the film rolls on the photos page". */
  note?: string;
};

export const inspiration: { title: string; entries: InspirationEntry[] }[] = [
  {
    title: "inspired by",
    entries: [
      { name: "ribo.zone", url: "https://ribo.zone/blog/" },
      { name: "josefchladek.com", url: "https://josefchladek.com/" },
      { name: "iamrob.in", url: "https://iamrob.in/" },
      { name: "maggieappleton.com/now", url: "https://maggieappleton.com/now" },
      { name: "ellesho.me", url: "https://ellesho.me/page/" },
      { name: "Obscure & niche digital resources I use for inspiration", url: "https://mariaizvestkina.substack.com/p/obscure-and-niche-digital-resources", note: "Maria Izvestkina" },
      { name: "Making my website feel like home", url: "https://substack.com/home/post/p-187003297", note: "Carolyn Yoo" },
      { name: "Create your own social media on your personal website", url: "https://substack.com/home/post/p-194369314", note: "Harley Claes" }
    ]
  },
  {
    title: "images",
    entries: [
      { name: "website items", url: "https://in.pinterest.com/shambhavipromo/website-items/", note: "my Pinterest board of references" },
      { name: "Wikimedia Commons", url: "https://commons.wikimedia.org", note: "public-domain Renoir and Sargent paintings" }
    ]
  }
];
