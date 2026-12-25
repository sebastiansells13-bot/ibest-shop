// Categories that have their own page at /shop/<slug>/: any with a page heading
// in categories.json. Each lists the eight newest unsold items in that category.
const { readFileSync } = require("node:fs");
const path = require("node:path");

const read = (name) => JSON.parse(readFileSync(path.join(__dirname, `${name}.json`), "utf8")).list || [];

module.exports = () => {
  const items = read("arrivals").filter((item) => !item.sold).reverse();
  return read("categories")
    .filter((category) => category.slug && category.page?.heading)
    .map((category) => ({ ...category, items: items.filter((item) => item.category === category.slug).slice(0, 8) }));
};
