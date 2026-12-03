"use strict";

(function initializeGitHubProjectPanel() {
  const panel = document.querySelector("github-project-panel");
  const modeButton = document.querySelector("#repo-mode-toggle");

  if (!panel || !modeButton) {
    return;
  }

  const status = panel.querySelector("[data-repo-status]");
  const repositoryList = panel.querySelector("[data-repo-list]");
  const retryButton = panel.querySelector("[data-repo-retry]");
  const preferenceKey = "portfolio-github-project-view";

  if (!status || !repositoryList || !retryButton) {
    return;
  }

  class GitHubProjectPanel extends HTMLElement {
    static get observedAttributes() {
      return ["compact"];
    }

    connectedCallback() {
      if (this.dataset.initialized === "true") {
        return;
      }

      this.dataset.initialized = "true";
      this.updateCompactState();
      retryButton.addEventListener("click", () => this.loadRepositories());
      this.loadRepositories();
    }

    attributeChangedCallback() {
      this.updateCompactState();
    }

    updateCompactState() {
      repositoryList.classList.toggle(
        "is-compact",
        this.hasAttribute("compact")
      );
    }

    async loadRepositories() {
      const username = this.dataset.username;

      if (!/^[A-Za-z0-9-]+$/.test(username || "")) {
        status.textContent =
          "The GitHub profile name is not valid. Use the profile link below.";
        return;
      }

      retryButton.disabled = true;
      status.textContent = "Loading recent public repositories…";
      this.setAttribute("aria-busy", "true");

      try {
        const response = await fetch(this.getApiUrl(username), {
          headers: { Accept: "application/vnd.github+json" }
        });

        if (!response.ok) {
          throw new Error("GitHub returned HTTP " + response.status);
        }

        const repositories = await response.json();

        if (!Array.isArray(repositories)) {
          throw new Error("The response was not a repository list.");
        }

        const publicRepositories = repositories
          .filter(this.isPublicRepository)
          .slice(0, 5);

        if (publicRepositories.length === 0) {
          throw new Error("No public repositories were returned.");
        }

        repositoryList.replaceChildren(
          ...publicRepositories.map((repository) =>
            this.createRepositoryItem(repository)
          )
        );
        status.textContent =
          "Loaded " + publicRepositories.length + " recent public repositories.";
      } catch (error) {
        status.textContent =
          "Could not load the live GitHub list. The selected case studies remain available; check your connection and retry.";
      } finally {
        retryButton.disabled = false;
        this.removeAttribute("aria-busy");
      }
    }

    getApiUrl(username) {
      return (
        "https://api.github.com/users/" +
        encodeURIComponent(username) +
        "/repos?sort=updated&per_page=5"
      );
    }

    isPublicRepository(repository) {
      return (
        repository &&
        typeof repository.name === "string" &&
        typeof repository.html_url === "string" &&
        repository.html_url.startsWith("https://github.com/") &&
        !repository.fork
      );
    }

    createRepositoryItem(repository) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = repository.html_url;
      link.textContent = repository.name;
      item.append(link);

      const description = this.getRepositoryDescription(repository);
      const details = document.createElement("p");
      details.className = "repo-meta";
      details.textContent = description;
      item.append(details);

      const updatedAt = this.createUpdatedTime(repository.updated_at);
      if (updatedAt) {
        item.append(updatedAt);
      }

      return item;
    }

    getRepositoryDescription(repository) {
      const summary =
        typeof repository.description === "string" &&
        repository.description.trim()
          ? repository.description.trim()
          : "No repository description provided.";
      const language =
        typeof repository.language === "string"
          ? repository.language
          : "Language not listed.";

      return summary + " · " + language;
    }

    createUpdatedTime(value) {
      if (typeof value !== "string") {
        return null;
      }

      const date = new Date(value);
      if (Number.isNaN(date.valueOf())) {
        return null;
      }

      const time = document.createElement("time");
      time.dateTime = date.toISOString();
      time.textContent = "Updated " + date.toLocaleDateString();
      time.className = "repo-meta";
      return time;
    }
  }

  customElements.define("github-project-panel", GitHubProjectPanel);

  let savedMode = "expanded";
  try {
    const storedMode = localStorage.getItem(preferenceKey);
    if (storedMode === "compact" || storedMode === "expanded") {
      savedMode = storedMode;
    }
  } catch (error) {
    // The default mode remains usable if browser storage is unavailable.
  }

  if (savedMode === "compact") {
    panel.setAttribute("compact", "");
  }

  function updateModeControl() {
    const compact = panel.hasAttribute("compact");
    modeButton.setAttribute("aria-pressed", String(compact));
    modeButton.textContent = compact ? "Use expanded view" : "Use compact view";
  }

  modeButton.addEventListener("click", function () {
    panel.toggleAttribute("compact");
    updateModeControl();

    try {
      localStorage.setItem(
        preferenceKey,
        panel.hasAttribute("compact") ? "compact" : "expanded"
      );
    } catch (error) {
      // Keep the chosen mode for this visit if storage is unavailable.
    }
  });

  updateModeControl();
}());
