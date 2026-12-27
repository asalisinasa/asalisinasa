# Shared UI System

## About the project

The shared UI system is a React library for building websites from reusable components and page sections. The UI package provides controls such as buttons, tabs, and dialogs. The sections package combines those controls into larger pieces such as headers, heroes, and article layouts.

I worked on the component APIs and the CSS tokens that tie them together. For example, I replaced hard-coded style values with shared tokens so typography and layout could be updated in one place.

I helped move the library documentation into Storybook, where developers can inspect components in isolation or see how sections fit together on a page. I also split the blog section into a reusable layout and a separate feed, so a site can supply its own content while using the shared presentation.

## Built with

- React
- TypeScript
- CSS custom properties
- Storybook
- Turborepo
