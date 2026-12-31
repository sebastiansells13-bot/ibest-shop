const { DateTime } = require("luxon");
const { createHash } = require("node:crypto");
const { readFileSync, existsSync } = require("node:fs");
const pluginNavigation = require("@11ty/eleventy-navigation");
const markdownIt = require("markdown-it");
const markdownItAnchor = require("markdown-it-anchor");
const { HtmlBasePlugin } = require("@11ty/eleventy");
const { formatPrice } = require("./lib/format-price.cjs");
const { imageSize } = require("./lib/image-size.cjs");

const isProduction = process.env.ELEVENTY_ENV === "production";
const outputDirectory = isProduction ? "docs" : "dev";

// Sites on a custom domain (the normal case) are served from "/". GitHub
// Pages project sites without one are served from "/<repo>/"; the workflow
// sets ELEVENTY_PATH_PREFIX for that case and HtmlBasePlugin rewrites
// root-relative URLs in the HTML, so templates can keep using "/about/".
const pathPrefix = `/${(process.env.ELEVENTY_PATH_PREFIX || "/").replace(/^\/+|\/+$/g, "")}/`.replace("//", "/");

// Absolute address of the site, without a trailing slash. On a custom domain,
// change `origin` in src/_data/metadata.json and fill in CNAME.
const { origin } = require("./src/_data/metadata.json");
const siteUrl = `${origin}${pathPrefix}`.replace(/\/$/, "");

// Content-address an asset so production caching can be immutable and
// far-future without ever serving a stale file after a deploy.
function contentHash(filePath) {
  if (!existsSync(filePath)) return "dev";
  return createHash("sha256").update(readFileSync(filePath)).digest("hex").slice(0, 12);
}

const assetFiles = {
  stylesheet: "src/_includes/css/index.css",
  script: "src/_includes/js/site.js",
  imageScript: "src/_includes/js/vendor/share-bar-browser.js",
};
const assetPaths = {
  stylesheet: `/assets/css/index.${contentHash(assetFiles.stylesheet)}.css`,
  script: `/assets/js/site.${contentHash(assetFiles.script)}.js`,
  imageScript: `/assets/js/share-image.${contentHash(assetFiles.imageScript)}.js`,
};

// GitHub Pages can't send headers, so production pages carry the policy as a
// <meta> tag. Everything is served from this site; there are no third parties.
const contentSecurityPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "base-uri 'self'",
  "form-action 'none'",
  "upgrade-insecure-requests",
].join("; ");

// "22:00" → "10 PM", "09:30" → "9:30 AM"
function clock(value) {
  const [hour, minute] = String(value).split(":").map(Number);
  const suffix = hour < 12 ? "AM" : "PM";
  return `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, "0")}` : ""} ${suffix}`;
}

const schemaPhone = (phone) => `+1-${String(phone).replace(/\D/g, "").slice(-10).replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3")}`;

// JSON for an inline data block: escaped so CMS text can't close the tag.
const jsonScript = (value) =>
  JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPlugin(pluginNavigation);

  eleventyConfig.setUseGitIgnore(false);
  eleventyConfig.ignores.add("**/.DS_Store");
  eleventyConfig.watchIgnores.add("**/.DS_Store");
  eleventyConfig.setDataDeepMerge(true);
  eleventyConfig.addGlobalData("assetPaths", assetPaths);
  eleventyConfig.addGlobalData("siteUrl", siteUrl);
  eleventyConfig.addGlobalData("isProduction", isProduction);
  eleventyConfig.addGlobalData("contentSecurityPolicy", contentSecurityPolicy);

  eleventyConfig.addFilter("clock", clock);
  eleventyConfig.addFilter("price", formatPrice);
  eleventyConfig.addFilter("jsonScript", jsonScript);
  eleventyConfig.addFilter("telHref", (phone) => `tel:+1${String(phone).replace(/\D/g, "").slice(-10)}`);
  // Opens a new text message, with `message` already typed in.
  eleventyConfig.addFilter("smsHref", (phone, message) =>
    `sms:+1${String(phone).replace(/\D/g, "").slice(-10)}?body=${encodeURIComponent(message)}`
  );
  // An item's pop-up id, from its main photo's file name, which no two items share.
  eleventyConfig.addFilter("itemId", (item) => `item-${String(item.image || "").split("/").pop().replace(/\.\w+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`);
  // Where a shared link to an item goes: its category's page, where it stays longest, or the Shop page.
  eleventyConfig.addFilter("itemPage", (item, categoryPages) =>
    categoryPages.some((category) => category.slug === item.category) ? `/shop/${item.category}/` : "/shop/"
  );
  eleventyConfig.addFilter("mapsHref", (business) =>
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${business.name}, ${business.address}`)}`
  );
  // Only web, mail, phone and same-site links from the CMS reach an href.
  eleventyConfig.addFilter("safeUrl", (url) => (/^(https?:|mailto:|tel:|\/|#)/i.test(String(url || "").trim()) ? url : "#"));

  // schema.org data for local search, built from the same file the CMS edits.
  eleventyConfig.addFilter("storeSchema", (business) => {
    const [streetAddress, addressLocality, regionZip = ""] = business.address.split(",").map((part) => part.trim());
    const [addressRegion, postalCode] = regionZip.split(/\s+/);
    return {
      "@context": "https://schema.org",
      "@type": "ElectronicsStore",
      "@id": `${siteUrl}/#store`,
      name: business.name,
      description: business.tagline,
      url: `${siteUrl}/`,
      image: `${siteUrl}/img/store/social-card.jpg`,
      telephone: schemaPhone(business.phone),
      ...(business.phone2 && {
        contactPoint: [business.phone, business.phone2].map((phone) => ({
          "@type": "ContactPoint", contactType: "customer service", telephone: schemaPhone(phone),
        })),
      }),
      ...(business.email && { email: business.email }),
      address: { "@type": "PostalAddress", streetAddress, addressLocality, addressRegion, postalCode, addressCountry: "US" },
      geo: { "@type": "GeoCoordinates", latitude: 39.9213521, longitude: -75.3222 },
      areaServed: { "@type": "AdministrativeArea", name: "Delaware County, PA" },
      openingHoursSpecification: business.hours
        .filter((entry) => entry.open && entry.close)
        .map((entry) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: entry.day, opens: entry.open, closes: entry.close })),
      specialOpeningHoursSpecification: (business.holidays || [])
        .filter((entry) => entry.open && entry.close)
        .map(({ date, open, close }) => ({ "@type": "OpeningHoursSpecification", validFrom: date, validThrough: date, opens: open, closes: close })),
      sameAs: Object.values(business.social || {}).filter(Boolean),
    };
  });

  // Tells Google what to call the site in results. Only read from the home page.
  eleventyConfig.addFilter("siteSchema", (business) => ({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: business.name,
    url: `${siteUrl}/`,
    publisher: { "@id": `${siteUrl}/#store` },
  }));

  eleventyConfig.addLayoutAlias("page", "layouts/page.njk");

  eleventyConfig.addFilter("readableDate", (dateObj) =>
    DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat("dd LLL yyyy")
  );

  // https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#valid-date-string
  eleventyConfig.addFilter("htmlDateString", (dateObj) =>
    DateTime.fromJSDate(dateObj, { zone: "utc" }).toFormat("yyyy-LL-dd")
  );

  eleventyConfig.addFilter("head", (array, n) => {
    if (n < 0) return array.slice(n);
    return array.slice(0, n);
  });

  eleventyConfig.addFilter("slugify", (str) => {
    if (!str) return "";
    return str
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  });

  // During `npm start`, serve source images directly instead of copying
  // them into `dev/` on every rebuild. Production media is optimized by
  // the CI pipeline (scripts/optimize-media.mjs) after Eleventy runs.
  eleventyConfig.setServerPassthroughCopyBehavior("passthrough");
  eleventyConfig.addPassthroughCopy({ "src/_includes/img": "img" });
  eleventyConfig.addPassthroughCopy({
    [assetFiles.stylesheet]: assetPaths.stylesheet.slice(1),
    [assetFiles.script]: assetPaths.script.slice(1),
    [assetFiles.imageScript]: assetPaths.imageScript.slice(1),
    "src/_includes/fonts": "assets/fonts",
  });
  eleventyConfig.addPassthroughCopy({ "src/_includes/favicons": "favicons" });
  eleventyConfig.addPassthroughCopy("CNAME");
  eleventyConfig.addPassthroughCopy(".nojekyll");

  let markdownLibrary = markdownIt({
    html: true,
    breaks: true,
    linkify: true,
  }).use(markdownItAnchor, {
    permalink: markdownItAnchor.permalink.headerLink({ class: "direct-link", symbol: "#" }),
  });
  eleventyConfig.setLibrary("md", markdownLibrary);

  // `<img src="{{ src }}" {% imageSize src %}>` → width/height attributes.
  eleventyConfig.addAsyncShortcode("imageSize", (src) => imageSize(src));

  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  return {
    templateFormats: ["md", "njk", "html", "liquid"],
    pathPrefix,
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    dataTemplateEngine: "njk",
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: outputDirectory,
    },
  };
};
