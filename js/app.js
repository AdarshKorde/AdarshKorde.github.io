// Renders the portfolio from data/content.json. Edit that file to update the site; no build step.
(function () {
  "use strict";

  // ---- theme toggle (light / dark), remembered per browser
  var toggle = document.getElementById("theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var root = document.documentElement;
      var dark = root.dataset.theme
        ? root.dataset.theme === "dark"
        : window.matchMedia("(prefers-color-scheme: dark)").matches;
      root.dataset.theme = dark ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
    });
  }

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  // one media item: video (with poster, no autoplay download) or image (optionally light/dark pair)
  function media(m) {
    if (m.type === "video") {
      var v = el("video", { controls: "", muted: "", playsinline: "", loop: "", preload: "none",
                            poster: m.poster || "", "aria-label": m.caption || "video" });
      v.muted = true;
      v.appendChild(el("source", { src: m.src, type: "video/mp4" }));
      return v;
    }
    var wrap = document.createDocumentFragment();
    wrap.appendChild(el("img", { src: m.src, alt: m.alt || "", loading: "lazy", class: m.src_dark ? "only-light" : "" }));
    if (m.src_dark) wrap.appendChild(el("img", { src: m.src_dark, alt: m.alt || "", loading: "lazy", class: "only-dark" }));
    return wrap;
  }

  function list(items) {
    return el("ul", {}, (items || []).map(function (t) { return el("li", { text: t }); }));
  }

  function renderHome(d) {
    var p = d.profile;
    document.getElementById("name").textContent = p.name;
    document.getElementById("headline").textContent = p.headline;
    var links = document.getElementById("links");
    p.links.filter(function (l) { return l.url; }).forEach(function (l) {
      links.appendChild(el("li", {}, [el("a", { href: l.url, text: l.label, target: "_blank", rel: "noopener" })]));
    });
    var about = document.getElementById("about-text");
    p.about.forEach(function (t) { about.appendChild(el("p", { text: t })); });

    var pl = document.getElementById("project-list");
    d.projects.forEach(function (pr) {
      var body = el("div", { class: "card-body" }, [
        el("h3", { text: pr.title }),
        el("p", { class: "oneliner", text: pr.oneliner }),
        pr.team ? el("div", { class: "meta" }, [el("span", { class: "badge", text: pr.team })]) : null,
        list(pr.results),
        el("div", { class: "status", text: "Status: " + pr.status }),
        el("div", { class: "tags" }, pr.tags.map(function (t) { return el("span", { class: "tag", text: t }); })),
        pr.page ? el("a", { class: "more", href: "project.html?id=" + encodeURIComponent(pr.id), text: "Details, videos & plots →" }) : null
      ]);
      var card = el("article", { class: "card" + (pr.card ? "" : " no-media") });
      if (pr.card) {
        var m = el("div", { class: "card-media" });
        m.appendChild(media(pr.card));
        card.appendChild(m);
      }
      card.appendChild(body);
      pl.appendChild(card);
    });

    var sk = document.getElementById("skill-list");
    d.skills.forEach(function (g) {
      sk.appendChild(el("div", { class: "skill" }, [el("h3", { text: g.group }), el("p", { text: g.items.join(" · ") })]));
    });
    var edu = document.getElementById("edu-list");
    d.education.forEach(function (e) {
      edu.appendChild(el("li", {}, [el("strong", { text: e.degree }), el("span", { class: "school", text: " — " + e.school + (e.years ? ", " + e.years : "") })]));
    });
    var c = document.getElementById("contact-text");
    var gh = p.links.filter(function (l) { return l.label === "GitHub" && l.url; })[0];
    if (p.email) {
      c.appendChild(document.createTextNode("Email: "));
      c.appendChild(el("a", { href: "mailto:" + p.email, text: p.email }));
      if (gh) c.appendChild(document.createTextNode(" · "));
    }
    if (gh) {
      c.appendChild(document.createTextNode("GitHub: "));
      c.appendChild(el("a", { href: gh.url, text: gh.url.replace("https://", ""), target: "_blank", rel: "noopener" }));
    }
  }

  function renderProject(d) {
    var id = new URLSearchParams(location.search).get("id");
    var pr = d.projects.filter(function (x) { return x.id === id; })[0];
    var root = document.getElementById("project");
    if (!pr || !pr.page) {
      root.appendChild(el("p", {}, [el("a", { href: "index.html#projects", text: "Project not found — back to all projects" })]));
      return;
    }
    document.title = pr.title + " — " + d.profile.name;
    var pg = pr.page;
    root.appendChild(el("h1", { text: pr.title }));
    root.appendChild(el("p", { class: "oneliner", text: pr.oneliner }));
    if (pr.team) root.appendChild(el("div", { class: "meta" }, [el("span", { class: "badge", text: pr.team })]));
    root.appendChild(el("p", { class: "status", text: "Status: " + pr.status }));
    (pg.media || []).forEach(function (m) {
      root.appendChild(el("figure", { class: "figure" }, [media(m), m.caption ? el("figcaption", { text: m.caption }) : null]));
    });
    [["Problem", pg.problem], ["Approach", pg.approach], ["Results", pg.results], ["Limitations & open issues", pg.lessons]]
      .forEach(function (s) {
        if (!s[1] || (Array.isArray(s[1]) && !s[1].length)) return;
        root.appendChild(el("h2", { text: s[0] }));
        root.appendChild(Array.isArray(s[1]) ? list(s[1]) : el("p", { text: s[1] }));
      });
  }

  fetch("data/content.json")
    .then(function (r) { return r.json(); })
    .then(function (d) { (document.getElementById("project") ? renderProject : renderHome)(d); })
    .catch(function (e) { document.body.appendChild(el("p", { text: "Could not load content: " + e })); });
})();
