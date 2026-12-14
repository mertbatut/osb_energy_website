import { useRef, useState } from "react";
import Bess from "./Bess";
import data from "../data/content.json";
import { href, normalize, origin } from "./routes";
import {
  Article,
  Intro,
  Paragraphs,
  Button,
  Image,
  Services,
  References,
  BlogCards,
  BlogBlock,
  ProjectCard,
  Modal,
} from "./Shared";
export function Catalog({ type }) {
  const [active, setActive] = useState(["RES", "GES"].includes(type) ? type : "Tümü"),
    [search, setSearch] = useState("");
  const visible = data.projects.filter(
    (p) =>
      (active === "Tümü" || p.type === active) &&
      normalize(p.title + " " + p.place).includes(normalize(search.trim())),
  );
  return (
    <>
      <Intro
        heading="Projeler"
        summary="Rüzgar ve güneş enerjisi proje arşivi."
        cover="assets/proje-8.webp"
      />
      <section className="wrap section catalog">
        <div className="filters">
          <div role="group" aria-label="Proje türü">
            {["Tümü", "RES", "GES"].map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={active === t}
                onClick={() => setActive(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <label className="search">
            Proje veya ilçe ara
            <input
              type="search"
              placeholder="Örn. Balya"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>
        <p className="meta" id="count" role="status">
          {visible.length} proje
        </p>
        <div className="projects">
          {visible.length ? (
            visible.map((p) => <ProjectCard key={p.id} project={p} />)
          ) : (
            <p>Aramanıza uygun proje bulunamadı.</p>
          )}
        </div>
      </section>
    </>
  );
}
export function ProjectDetail({ id }) {
  const p = data.projects.find((p) => p.id === id),
    dialogRef = useRef(null),
    [photo, setPhoto] = useState(0);
  const photos = [p.image, ...p.gallery];
  function show(index) {
    setPhoto(index);
    dialogRef.current.showModal();
  }
  function step(value) {
    setPhoto((i) => (i + value + photos.length) % photos.length);
  }
  return (
    <>
      <Intro section="Projeler" heading={p.title} summary={p.type + " · " + p.place} />
      <article className="wrap section detail project-detail">
        <a className="back" href={href("projeler") + "?tur=" + p.type}>
          {p.type} projelerine dön
        </a>
        <div className="detail-cover">
          <button
            className="cover-button"
            type="button"
            aria-label="Kapak fotoğrafını büyüt"
            onClick={() => show(0)}
          >
            <Image src={p.image} alt={p.title} eager />
          </button>
        </div>
        <div className="project-description">
          <aside>
            <p className="meta">Proje bilgileri</p>
            <dl>
              <dt>Proje türü</dt>
              <dd>{p.type}</dd>
              <dt>Konum</dt>
              <dd>{p.place}</dd>
            </dl>
          </aside>
          <div className="prose">
            {id === "5" && (
              <aside className="notice">
                <strong>Konum bilgisi</strong>
                <p>
                  Proje listesinde ve açıklamanın ilk cümlesinde Altıeylül, ikinci cümlesinde
                  Savaştepe geçiyor. Aşağıdaki kaynak metin bu farkı içeriyor.
                </p>
              </aside>
            )}
            <h2>Proje hakkında</h2>
            <Paragraphs lines={p.text} />
          </div>
        </div>
        {p.gallery.length > 0 && (
          <section className="gallery-section">
            <h2>Proje fotoğrafları</h2>
            <div className="gallery">
              {p.gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={"Fotoğraf " + (i + 1) + " büyüt"}
                  onClick={() => show(i + 1)}
                >
                  <Image src={src} />
                </button>
              ))}
            </div>
          </section>
        )}
      </article>
      <Modal
        dialogRef={dialogRef}
        id="photo"
        label="Proje fotoğrafı"
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            step(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <form method="dialog">
          <button aria-label="Fotoğrafı kapat">Kapat</button>
        </form>
        <Image src={photos[photo]} alt={p.title + " · Fotoğraf " + (photo + 1)} eager />
        <div className="photo-controls">
          <button type="button" hidden={photos.length < 2} onClick={() => step(-1)}>
            Önceki
          </button>
          <output aria-live="polite">
            {photo + 1} / {photos.length}
          </output>
          <button type="button" hidden={photos.length < 2} onClick={() => step(1)}>
            Sonraki
          </button>
        </div>
      </Modal>
    </>
  );
}
export function ServiceDetail({ id }) {
  const p = data.pages[Number(id) + 1],
    introduction = [],
    closing = [],
    sections = [];
  let current;
  for (const line of p.text) {
    if (
      [
        "Uzmanlık Alanlarımız",
        "Hizmet Kapsamımız",
        "Proje Yönetimi Yaklaşımımız",
        "Neden OSB Energy?",
      ].includes(line)
    ) {
      current = { title: line, items: [] };
      sections.push(current);
    } else if (line.startsWith("• ") && current) {
      current.items.push(line.slice(2));
    } else {
      (current ? closing : introduction).push(line);
    }
  }
  return (
    <>
      <Intro
        section="Faaliyet Alanları"
        heading={p.title}
        cover={data.serviceCards[Number(id)].photo}
      />
      <article className="wrap section service-article">
        <div className="service-intro">
          <p className="service-lead">{introduction[0]}</p>
          <div className="prose">
            <Paragraphs lines={introduction.slice(1)} />
          </div>
        </div>
        {sections.map((s) => (
          <section className="service-content" key={s.title}>
            <h2>{s.title}</h2>
            <ul>
              {s.items.map((item) => {
                const separator = item.indexOf(": ");
                return (
                  <li className={separator < 0 ? "service-point" : undefined} key={item}>
                    {separator < 0 ? (
                      item
                    ) : (
                      <>
                        <h3>{item.slice(0, separator)}</h3>
                        <p>{item.slice(separator + 2)}</p>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <div className="service-closing">
          <div className="prose">
            <Paragraphs lines={closing} />
          </div>
          <Button page="iletisim">İletişime geç</Button>
        </div>
      </article>
      <Services exclude={id} />
    </>
  );
}
function Contact() {
  const form = "https://osbenergy.com.tr/Contact";
  const ownHosts = [new URL(origin).hostname, "www.osbenergywebsite.vercel.app"];
  const local =
    typeof window !== "undefined" &&
    new URL(form).hostname.replace(/^www\./, "") === window.location.hostname.replace(/^www\./, "");
  const usable = !local && !ownHosts.includes(new URL(form).hostname);
  return (
    <>
      <Intro heading="İletişim" summary="Projeniz hakkında OSB Energy ile görüşün." />
      <section className="wrap section contact-layout">
        <article>
          <h2>E-posta</h2>
          <a href="mailto:contact@osbinternational.com">contact@osbinternational.com</a>
        </article>
        <article>
          <h2>İletişim formu</h2>
          {usable ? (
            <a href={form}>Firmanın iletişim formunu aç</a>
          ) : (
            <>
              <p>
                İletişim formuna bu adresten erişilemiyor. Projeniz için bize e-posta
                gönderebilirsiniz.
              </p>
              <a href="mailto:contact@osbinternational.com">E-posta gönder</a>
            </>
          )}
        </article>
      </section>
    </>
  );
}
export default function Pages({ route }) {
  const { page, id } = route;
  switch (page) {
    case "bess":
      return <Bess id={id} variant={route.variant} />;
    case "projeler":
      return <Catalog type={route.type} />;
    case "proje":
      return <ProjectDetail id={id} />;
    case "hizmet":
      return <ServiceDetail id={id} />;
    case "hakkimizda":
      return (
        <>
          <Article
            heading="20 Yıllık Yenilenebilir Enerji Deneyimi"
            section="Hakkımızda"
            cover="assets/hero-landscape.webp"
            aside={<Button page="faaliyet">Faaliyet alanlarını incele</Button>}
          >
            <Paragraphs lines={data.pages[0].text} />
          </Article>
          <References />
        </>
      );
    case "faaliyet":
      return (
        <>
          <Intro heading="Faaliyet Alanları" cover="assets/official-service-1.webp" />
          <Services />
        </>
      );
    case "blog":
      return (
        <>
          <Intro heading="Blog" summary="Enerji yatırımları ve santral işletimi üzerine." />
          <section className="wrap section blog-index">
            <BlogCards />
          </section>
        </>
      );
    case "yazi": {
      const b = data.blogs[Number(id)];
      return (
        <>
          <Article
            heading={b.title}
            section="Blog"
            cover={b.image}
            aside={<Button page="blog">Tüm yazılar</Button>}
          >
            <Paragraphs lines={b.text} />
          </Article>
          <BlogBlock exclude={id} />
        </>
      );
    }
    case "kvkk":
      return (
        <Article heading="KVKK">
          <Paragraphs lines={data.pages[5].text} />
        </Article>
      );
    case "iletisim":
      return <Contact />;
    case "tasarim-sistemi":
      return (
        <Article heading="Tasarım Sistemi">
          <dl className="spec">
            <dt>Başlıklar</dt>
            <dd>Manrope</dd>
            <dt>Gövde ve menü</dt>
            <dd>Source Sans 3</dd>
            <dt>Teknik bilgiler</dt>
            <dd>IBM Plex Mono</dd>
            <dt>Renkler</dt>
            <dd>Antrasit, beyaz ve kırık beyaz.</dd>
            <dt>Boşluk ölçeği</dt>
            <dd>4, 8, 12, 16, 24, 32, 48, 64 ve 96 px.</dd>
            <dt>Hareket</dt>
            <dd>
              Kısa bölüm ve menü geçişleri. Hareketi azaltma tercihinde sabit referans ızgarası.
            </dd>
          </dl>
          <h2>Ortak bileşenler</h2>
          <Button page="projeler">Projeleri incele</Button>
        </Article>
      );
    default:
      return (
        <Article heading="Sayfa bulunamadı">
          <p>Aradığınız sayfa veya kayıt bulunamadı.</p>
          <Button page={route.parent || "ana"}>
            {route.parent ? "Arşive dön" : "Ana Sayfaya dön"}
          </Button>
        </Article>
      );
  }
}
