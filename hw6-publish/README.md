# CSE 134B Homework 6 — Portfolio Capstone

Wenqing Deng's portfolio uses Eleventy to build the full site from shared templates. The build creates the homepage, migrated portfolio pages, a project index, and one detail page per project record.

## Build and preview

Tested with Node.js v24.19.0.

```sh
npm ci
npm run build
npm run preview
```

Eleventy writes the finished site to `_site/`. `npm run preview` serves that folder at `http://127.0.0.1:4173/` using Python 3. For a deployment under a repository subpath such as GitHub Pages, build with:

```sh
SITE_BASE=/cse134b-hw6/ npm run build
```

For a host that serves the site at the domain root, use the default `SITE_BASE=/`.

The workflow in `.github/workflows/deploy.yml` builds the site and deploys it to GitHub Pages after a push to `main`. Set the repository's Pages source to **GitHub Actions**. The workflow derives the subpath from the repository name so generated links work from a project page.

## Rebuild checks for Parts 1 and 2

- The shared header, navigation, theme control, and footer are in `src/_includes/layouts/base.njk` and `src/_includes/footer.njk`. Change a footer label there, rebuild, and confirm it appears on Home, About, Projects, Resume, and Contact.
- The project records live in `src/_data/projects.json`. Add an object there with a unique `slug`, title, summary, stack, task, implementation steps, and scope. Rebuild: the collection index at `/projects/` and its detail page at `/projects/<slug>/` are generated from that entry.
- Current local pages to check: `/_site/index.html`, `/_site/about.html`, `/_site/projects/index.html`, `/_site/projects/agentai-pdf-assistant/index.html`, `/_site/projects/onlineorder/index.html`, and `/_site/projects/hirebeat/index.html`.
- The GitHub project panel is on the Projects page. With JavaScript enabled it requests public repositories from GitHub's API. The curated case studies and ordinary links remain in the page source as a fallback.

The site uses the existing portfolio styles and theme control, with a shared Eleventy layout. The migrated pages include Home, About, Resume, Contact, and the prior API experiment on a clearly labeled Experiments page.

## Portfolio Walkthrough

### 1. Visitor task and design decisions

The site is for recruiters and collaborators who want to understand my projects and experience. Starting at the homepage, a visitor can open Projects, select a case study, and return to the index with an ordinary link. The live GitHub panel is on the Projects page because a recruiter may want to inspect recent public work. The shared layout is `src/_includes/layouts/base.njk`; page content is in `src/*.njk`; the case-study records are in `src/_data/projects.json`; and the live panel is `src/assets/github-projects.js`. Eleventy generates the page HTML and detail pages at build time. In the browser, the theme control changes the theme, and the GitHub component fetches public repository data.

### 2. Testing and failure recovery

On a successful request, the component replaces the curated list with up to five public repositories and displays their descriptions, languages, and update dates. If the request returns an HTTP error, invalid data, or a network failure, the status explains that the live list could not load; the curated case studies remain visible and a retry button remains available. After restoring the connection, the visitor can use the retry button without reloading. With JavaScript disabled, the static case studies and site navigation remain ordinary HTML links. The status and retry behavior are implemented in `src/assets/github-projects.js`; the initial fallback list is in `src/projects.njk`.

For a manual failure check, open the Projects page, block `api.github.com` in browser developer tools, and wait for the failure status. Remove the block and select **Retry loading GitHub projects**.

### 3. Technical explanation — Fetch and error handling

`fetch()` rejects for network failures, but an HTTP response such as 404 is still a completed HTTP request, so it does not automatically enter `catch`. The component checks `response.ok` and throws an error for a non-success status. The `catch` branch then updates the live status while preserving the curated case studies, and the retry button can run the request again.

### 4. Changed requirement — Visitors have trouble finding the right entry

I would add category tags and a search/filter control to the project index. I would add a `tags` field to each record in `src/_data/projects.json`, render the tags in `src/projects.njk`, and use a small browser script to filter cards by tag or search text. The index would keep all project links in its initial HTML so it still works without JavaScript. This would help visitors narrow a larger collection, while adding tags creates another field maintainers need to keep accurate. I would test matching and no-match results, keyboard use, and the unfiltered list with JavaScript disabled.

### 5. AI code review evaluation

Code excerpt from `src/_includes/layouts/base.njk`:

```njk
<nav aria-label="Main navigation"><ul>
  <li><a href="{{ '/' | url }}"{% if page.url == '/' or page.url == '/index.html' %} aria-current="page"{% endif %}>Home</a></li>
  <li><a href="{{ '/about.html' | url }}"{% if page.url == '/about.html' %} aria-current="page"{% endif %}>About</a></li>
  <li><a href="{{ '/projects/' | url }}"{% if page.url.slice(0, 10) == '/projects/' %} aria-current="page"{% endif %}>Projects</a></li>
</ul></nav>
```

Prompt used: “Review this code from my portfolio for maintainability. Suppose another developer needs to change or extend it next month. Identify one thing that already makes it easy to maintain and suggest one specific improvement. Explain the benefit, one tradeoff, and how I could verify that the behavior still works. Base your review on the code I shared, and tell me if you need more context.”

**AI response:** The navigation is already easier to maintain because it lives in one shared layout, so a label or destination can be updated once for every page. A specific next improvement would be to move the navigation entries into a small data file and loop over them in the layout. That would make adding or reordering links simpler as the site grows. The tradeoff is that the active-page logic becomes less direct and the template gains another layer of indirection. To verify the change, rebuild the site, follow every navigation link from a nested project page, and confirm that exactly the current section has `aria-current="page"`.

**My evaluation:** I would revise the suggestion and keep the current markup for now. The menu has five links, and its active-page conditions are readable in one place. A separate data file would add indirection without much benefit today. If the site gains more sections or a second navigation menu, I would revisit it. Before adopting the change, I would check every generated link, confirm the active state on all page types, and navigate the menu with a keyboard.

![AI code review response screenshot](docs/ai-code-review.png)

## Deployment and submission

The source is ready to build, but it has not yet been pushed to a new HW6 repository or checked at a deployed URL. After deployment, replace the provisional entries in `links.txt` with the final public repository and site URLs. Keep the four lines in this order: repository, home page, collection index, Web Component page.
