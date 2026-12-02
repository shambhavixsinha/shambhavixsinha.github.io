import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://shambhavixsinha.github.io",
  output: "static",
  redirects: {
    // Old page addresses keep working and forward to the new names.
    "/pages/curiosities": "/pages/about-me/",
    "/pages/stories": "/pages/reading-log/",
    "/pages/words": "/pages/writing/",
    "/pages/mystery": "/pages/paintings-and-papers/",
    "/pages/paintings": "/pages/paintings-and-papers/"
  }
});
