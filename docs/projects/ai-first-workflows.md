# AI-First Workflows

## About the project

I built reusable AI coding workflows for a Next.js monorepo. The goal was to give agents enough project context to turn Figma designs into code that fits the existing component library.

I wrote workflows for checking which components already exist, deciding when a design needs a new variant, and mapping Figma properties to React props. I also added scripts that sync Figma Variables into CSS tokens for color, typography, and breakpoints.

Storybook gives the team a place to review the result. For the home-page example, I synced the header and hero with Figma and assembled them in a page story using shared test data. That made it possible to review the sections together before connecting them to live content.

## Built with

- Next.js
- TypeScript
- Figma Variables
- Storybook
- Agent skills
