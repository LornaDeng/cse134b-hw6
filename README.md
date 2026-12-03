# CSE 134B HW6 — Portfolio Capstone

**Author:** Wenqing Deng

## Build and preview

The Eleventy configuration and npm package files are at the repository root. Templates and assets are in hw6-publish/src/. With Node.js 24, run from the repository root:

```sh
npm ci
SITE_BASE=/cse134b-hw6/ npm run build
npm run preview
```

Eleventy writes the site to `_site/`; the preview server is available at `http://127.0.0.1:4173/`. GitHub Actions deploys the generated site to GitHub Pages.

## Part 3 — Portfolio walkthrough

### 1. Visitor task and design decisions

The site is for recruiters and collaborators who want to understand my projects and experience. From the home page, a visitor can open Projects, choose a case study, and return to the index. The GitHub project panel is on Projects because visitors may want to inspect recent public work. The shared layout is in `hw6-publish/src/_includes/layouts/base.njk`; page content is in `hw6-publish/src/*.njk`; project records are in `hw6-publish/src/_data/projects.json`; and the GitHub component is in `hw6-publish/src/assets/github-projects.js`. Eleventy generates page and project-detail HTML at build time. In the browser, the theme control changes the theme and the GitHub component fetches public repository data.

### 2. Testing and failure recovery

When the GitHub request succeeds, the component displays up to five public repositories with descriptions, languages, and update dates. On an HTTP error, invalid response, or network failure, it shows an error status and keeps the curated case studies available. A retry button repeats the request without a page reload. With JavaScript disabled, the static case studies and navigation remain ordinary links. To check recovery, block `api.github.com`, observe the error state, unblock it, and select **Retry loading GitHub projects**.

### 3. Technical explanation — Fetch and error handling

`fetch()` rejects for network failures, but an HTTP response such as 404 is still a completed request. The component checks `response.ok` and throws on a non-success status so the `catch` branch can update the status. The catch branch leaves the curated list in place, and the retry button lets the visitor try again.

### 4. Changed requirement — Visitors have trouble finding the right entry

I would add category tags and a search/filter control to the project index. I would add a `tags` field to each record in `projects.json`, render the tags on the index, and use a small browser script to filter cards. All project links would remain in the initial HTML so the page still works without JavaScript. This would help visitors narrow a larger collection; the tradeoff is that maintainers must keep another field accurate. I would test matching and no-match results, keyboard use, and the unfiltered list with JavaScript disabled.

### 5. AI code review evaluation

**Prompt:** “Review this code from my portfolio for maintainability. Suppose another developer needs to change or extend it next month. Identify one thing that already makes it easy to maintain and suggest one specific improvement. Explain the benefit, one tradeoff, and how I could verify that the behavior still works. Base your review on the code I shared, and tell me if you need more context.”

**Code reviewed:** the shared navigation in `hw6-publish/src/_includes/layouts/base.njk`.

**AI response:** The navigation is easier to maintain because it lives in one shared layout, so a label or destination can be updated once for every page. One improvement would be to move navigation entries into a data file and loop over them. This would make adding or reordering links simpler as the site grows. The tradeoff is less direct active-page logic and another layer of indirection. To verify the change, rebuild, follow each link from a nested project page, and confirm exactly the current section has `aria-current="page"`.

**My evaluation:** I would keep the current markup for now. The menu has five links, and its active-page conditions are readable in one place. A separate data file would add indirection without much benefit today. If the site gains more sections or a second navigation menu, I would revisit the suggestion. Before adopting it, I would check every generated link, active state on all page types, and keyboard navigation.

![AI code review response screenshot](hw6-publish/docs/ai-code-review.png)

## Submission links

The four required public URLs are listed in [`links.txt`](links.txt): repository, home page, project collection, and component page.
