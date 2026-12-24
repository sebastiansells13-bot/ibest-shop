# iBest Shop

Website for [iBest Shop](https://www.instagram.com/ibestshopinc/), a store that buys, sells,
trades and repairs electronics, tools and more at 418 Baltimore Pike, Springfield, PA. Eleventy 3 + Nunjucks, content editing in Pages
CMS, deployed to GitHub Pages by GitHub Actions. Built from
[client-site-starter](https://github.com/sebastiansells13-bot/client-site-starter).

- [Live site](https://sebastiansells13-bot.github.io/ibest-shop/)
- [Edit content in Pages CMS](https://app.pagescms.org/sebastiansells13-bot/ibest-shop)
- [Builds and deployments](https://github.com/sebastiansells13-bot/ibest-shop/actions)

## Start here

| Task | Guide |
|---|---|
| Turn a client request into a site | [Methodology](documentation/METHODOLOGY.md) and the [intake worksheet](documentation/INTAKE-WORKSHEET.md) |
| Set the look: palette, type, contrast | [Design direction](documentation/DESIGN.md) |
| Create a new client repo from this one | [CONTRIBUTING.md](CONTRIBUTING.md#adding-a-new-client-site-from-this-template) |
| Understand the build, media pipeline, or deploy | [Development](documentation/DEVELOPMENT.md) |
| Run or extend the checks | [Testing](documentation/TESTING.md) |
| Hand content editing to the client | [CMS guide](documentation/CMS-GUIDE.md) |
| Handle forms, booking, commerce, or shared code | [Reference repos](documentation/REFERENCES.md) |
| Work as a coding agent | [AGENTS.md](AGENTS.md) |

## Quick start

Use Node.js 24 (`.nvmrc` selects it for nvm/fnm users).

```bash
npm ci
npm start
```

Visit http://localhost:8080/.

Before pushing, run everything CI runs except media optimization
(first time only: `npx playwright install chromium`):

```bash
npm run check
```

## License

No license is granted. The Archivo font is under the SIL Open Font License
(`src/_includes/fonts/OFL.txt`).
