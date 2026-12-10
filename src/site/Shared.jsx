import { useEffect, useRef, useState } from "react";
import data from "../data/content.json";
import { href, navItems } from "./routes";
export function Image({ src, alt = "", eager = false, ...props }) {
  return (
    <img
      src={"/" + src.replace(/^\//, "")}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      {...props}
    />
  );
}
export function Button({ page, children, id, ...props }) {
  return (
    <a className="button" href={href(page, id)} {...props}>
      {children}
    </a>
  );
}
export function Brand() {
  return (
    <a href="/" className="brand" aria-label="OSB Energy Ana Sayfa">
      <Image src={data.brand[0]} alt="OSB Energy" eager />
    </a>
  );
}
export function Modal({ dialogRef, label, children, onClose, onKeyDown, ...props }) {
  const trigger = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    const originalShow = dialog.showModal.bind(dialog);
    dialog.showModal = () => {
      trigger.current = document.activeElement;
      originalShow();
      document.body.style.overflow = "hidden";
    };
    const close = () => {
      document.body.style.overflow = "";
      trigger.current?.focus();
    };
    dialog.addEventListener("close", close);
    return () => {
      dialog.showModal = originalShow;
      dialog.removeEventListener("close", close);
      document.body.style.overflow = "";
    };
  }, [dialogRef]);
  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "Tab") {
          const controls = [
            ...dialogRef.current.querySelectorAll(
              'a[href],button:not([disabled]),input:not([disabled]),[tabindex="0"]',
            ),
          ].filter((node) => node.getClientRects().length && !node.hidden);
          const first = controls[0],
            last = controls.at(-1);
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }
        onKeyDown?.(event);
      }}
      {...props}
    >
      {children}
    </dialog>
  );
}
export function Header({ page }) {
  const dialogRef = useRef(null),
    [open, setOpen] = useState(false);
  const active =
    page === "proje"
      ? "projeler"
      : page === "hizmet"
        ? "faaliyet"
        : page === "yazi"
          ? "blog"
          : page;
  function close() {
    dialogRef.current.close();
  }
  useEffect(() => {
    const media = window.matchMedia("(min-width:64rem)");
    const handler = () => {
      if (media.matches && dialogRef.current.open) dialogRef.current.close();
    };
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, []);
  const links = navItems.map(([key, label]) => (
    <a
      key={key}
      href={href(key)}
      aria-current={active === key ? "page" : undefined}
      onClick={close}
    >
      {label}
    </a>
  ));
  return (
    <>
      <header className="header">
        <div className="wrap header-inner">
          <Brand />
          <nav className="desktop" aria-label="Ana menü">
            {links}
          </nav>
          <button
            className="mobile-menu-trigger"
            type="button"
            aria-controls="mobile-navigation"
            aria-expanded={open}
            onClick={() => {
              dialogRef.current.showModal();
              setOpen(true);
            }}
          >
            Menü
          </button>
        </div>
      </header>
      <Modal
        dialogRef={dialogRef}
        id="mobile-navigation"
        label="Mobil menü"
        onClose={() => setOpen(false)}
      >
        <header>
          <Brand />
          <button type="button" onClick={close}>
            Kapat
          </button>
        </header>
        <nav aria-label="Mobil menü">{links}</nav>
      </Modal>
    </>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap footer-inner">
        <Brand />
        <div>
          <p>
            ©{" "}
            <a className="group-link" href="https://osbinternational.com/">
              OSB INTERNATIONAL
            </a>{" "}
            Group iştirakidir
          </p>
          <a href="mailto:contact@osbinternational.com">contact@osbinternational.com</a>
        </div>
        <nav aria-label="Alt menü">
          <a href={href("projeler")}>Projeler</a>
          <a href={href("blog")}>Blog</a>
          <a href={href("kvkk")}>KVKK</a>
          <a href={href("iletisim")}>İletişim</a>
        </nav>
      </div>
    </footer>
  );
}
export function Intro({ heading, section, summary, cover }) {
  const parent = navItems.find(([, name]) => name === section);
  return (
    <header className={"interior-hero" + (cover ? " has-cover" : "")}>
      {cover && <Image src={cover} eager />}
      <div className="wrap interior-hero-inner">
        <nav aria-label="Sayfa konumu">
          <a href="/">Ana Sayfa</a>
          {parent && section !== heading && <a href={href(parent[0])}>{section}</a>}
        </nav>
        <h1>{heading}</h1>
        {summary && <p>{summary}</p>}
      </div>
    </header>
  );
}
export function Paragraphs({ lines }) {
  const nodes = [];
  let list = [];
  const flush = () => {
    if (list.length) {
      nodes.push(
        <ul key={"list" + nodes.length}>
          {list.map((text, i) => (
            <li key={i}>{text}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };
  lines.forEach((line, i) => {
    if (line.startsWith("•")) {
      list.push(line.slice(1).trim());
      return;
    }
    flush();
    const heading =
      /^(Uzmanlık Alanlarımız|Neden OSB Energy\?|Hizmet Kapsamımız|[1-5]\.\s.*|[A-D]\.\s.*|Uzun Vadeli Planlama)$/.test(
        line,
      );
    nodes.push(heading ? <h2 key={i}>{line}</h2> : <p key={i}>{line}</p>);
  });
  flush();
  return nodes;
}
export function Article({ heading, section, cover, children, aside }) {
  return (
    <>
      <Intro heading={heading} section={section || heading} cover={cover} />
      <article className="wrap section editorial-article">
        <aside>
          <p className="meta">{section || heading}</p>
          {aside}
        </aside>
        <div className="prose">{children}</div>
      </article>
    </>
  );
}
export function ProjectCard({ project: p, portfolio = false }) {
  return portfolio ? (
    <a className="portfolio-tile" href={href("proje", p.id)}>
      <Image src={p.image} />
      <div>
        <p>
          {p.type} · {p.place}
        </p>
        <h3>{p.title}</h3>
      </div>
    </a>
  ) : (
    <article className="project">
      <a href={href("proje", p.id)}>
        <Image src={p.image} />
        <div className="project-info">
          <div className="meta">
            <span>{p.type}</span>
            <span>{p.place}</span>
          </div>
          <h3>{p.title}</h3>
        </div>
      </a>
    </article>
  );
}
const logos = import.meta.glob("../assets/images/**/[0-1][0-9]-*.png", {
  eager: true,
  query: "?url",
  import: "default",
});
const logoNames = [
  "Aymes",
  "Işıksoy",
  "Balcıoğlu",
  "Köfteci Yusuf",
  "Sümer Plastik",
  "Arınç Tekstil",
  "Ay-Yıldız",
  "Gürkan",
  "Aluçlar Tekstil",
  "Özüçel",
  "MM Packaging",
];
export function References() {
  const [paused, setPaused] = useState(false);
  const items = logoNames.map((alt, i) => {
    const prefix = String(i + 1).padStart(2, "0") + "-";
    const key = Object.keys(logos).find((path) => path.split("/").pop().startsWith(prefix));
    return (
      <li key={alt}>
        <img src={logos[key]} alt={alt} width="225" height="110" loading="lazy" />
      </li>
    );
  });
  return (
    <section className={"wrap section references" + (paused ? " is-paused" : "")}>
      <div className="reference-heading">
        <h2>Referanslar</h2>
        <button
          className="reference-toggle"
          type="button"
          aria-pressed={paused}
          aria-label={"Referans animasyonunu " + (paused ? "sürdür" : "duraklat")}
          onClick={() => setPaused(!paused)}
        >
          {paused ? "Sürdür" : "Duraklat"}
        </button>
      </div>
      <div className="reference-window">
        <div className="reference-track">
          <ul>{items}</ul>
          <ul aria-hidden="true">{items}</ul>
        </div>
      </div>
    </section>
  );
}
export function BlogCards({ exclude }) {
  return (
    <div className="projects blog-cards">
      {data.blogs.map((b, i) =>
        String(i) === exclude ? null : (
          <article className="project" key={b.title}>
            <a href={href("yazi", i)}>
              <Image src={b.image} />
              <div className="project-info">
                <h3>{b.title}</h3>
              </div>
            </a>
          </article>
        ),
      )}
    </div>
  );
}
export function BlogBlock({ exclude }) {
  return (
    <section className="wrap section">
      <div className="section-head">
        <h2>{exclude ? "İlgili yazılar" : "Birlikte Başarıya Yürüyoruz"}</h2>
        <a href={href("blog")}>Blog</a>
      </div>
      <BlogCards exclude={exclude} />
    </section>
  );
}
export function Services({ exclude }) {
  return (
    <section className="wrap section service-directory">
      <h2>
        {exclude !== undefined ? "Diğer faaliyet alanları" : "Enerji altyapısı için çözümler"}
      </h2>
      <div>
        {data.serviceCards.map((s, i) =>
          String(i) === exclude ? null : (
            <a href={href("hizmet", i)} key={s.title}>
              <span className="meta">{["RES", "GES", "İnşaat", "ENH"][i]}</span>
              <div>
                <h3>{s.title}</h3>
              </div>
            </a>
          ),
        )}
      </div>
    </section>
  );
}
export function useEntrance(rootRef) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          observer.unobserve(target);
          target.animate(
            [
              { opacity: 0.65, transform: "translateY(18px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 240, easing: "cubic-bezier(.2,.65,.2,1)" },
          );
        }),
      { threshold: 0.14 },
    );
    rootRef.current
      ?.querySelectorAll("main > section:not(.landing-hero)")
      .forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [rootRef]);
}
