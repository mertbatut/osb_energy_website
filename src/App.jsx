import { useEffect, useRef, useMemo } from "react";
import Home from "./site/Home";
import Pages from "./site/Pages";
import { Header, Footer, useEntrance } from "./site/Shared";
import { resolveRoute, metadata, bessPreviewHref } from "./site/routes";
export default function App({ url }) {
  const input = url || (typeof window === "undefined" ? "/" : window.location.href);
  const route = useMemo(() => resolveRoute(input), [input]);
  const rootRef = useRef(null);
  useEntrance(rootRef);
  useEffect(() => {
    document.documentElement.dataset.appReady = "true";
    document.body.classList.toggle("editorial-home", route.page === "ana");
    const meta = metadata(route);
    document.title = meta.title;
    for (const [name, value] of Object.entries({
      description: meta.description,
      robots: meta.noindex ? "noindex, follow" : "index, follow",
      "og:title": meta.title,
      "og:description": meta.description,
      "og:url": meta.canonical,
      "og:image": meta.image,
      "og:type": route.page === "yazi" ? "article" : "website",
      "twitter:card": "summary_large_image",
      "twitter:title": meta.title,
      "twitter:description": meta.description,
      "twitter:image": meta.image,
    })) {
      const attribute = name.startsWith("og:") ? "property" : "name";
      let node = document.querySelector(`meta[${attribute}="${name}"]`);
      if (!node) {
        node = document.createElement("meta");
        node.setAttribute(attribute, name);
        document.head.append(node);
      }
      node.content = value;
    }
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.append(canonical);
    }
    canonical.href = meta.canonical;
    if (window.location.hash)
      requestAnimationFrame(() =>
        document.getElementById(window.location.hash.slice(1))?.scrollIntoView(),
      );
  }, [route]);
  return (
    <div
      ref={rootRef}
      className={
        route.page === "ana"
          ? "editorial-home"
          : route.page === "bess"
            ? "interior-page bess-page"
            : "interior-page"
      }
    >
      <a className="skip" href="#main">
        İçeriğe geç
      </a>
      <Header
        page={route.page}
        bessHref={route.variant ? bessPreviewHref(route.variant) : undefined}
      />
      <main id="main" tabIndex="-1">
        {route.page === "ana" ? <Home /> : <Pages route={route} />}
      </main>
      <Footer />
    </div>
  );
}
