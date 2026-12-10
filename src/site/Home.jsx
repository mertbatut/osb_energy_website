import data from "../data/content.json";
import { href } from "./routes";
import { Image, ProjectCard, References, BlogBlock } from "./Shared";
export default function Home() {
  return (
    <>
      <div id="energy-landing">
        <section className="landing-hero landing-hero-photo">
          <div className="landing-container hero-content grid">
            <div className="hero-main">
              <h1 className="hero-statement">
                <span>DENEYİM, KALİTE ve BAŞARIYI</span> <span>BİR ARAYA GETİREREK</span>{" "}
                <span>SEKTÖRÜMÜZDE LİDERLİK EDİYORUZ</span>
              </h1>
              <div className="flex flex-wrap items-center gap-5 hero-links">
                <a className="energy-button" href="#projelerimiz">
                  Projeleri incele
                </a>
                <a className="mobile-hero-action" href="#cozumler">
                  Faaliyet alanları
                </a>
              </div>
            </div>
            <figure className="hero-media">
              <picture>
                <source
                  media="(min-width: 48rem)"
                  srcSet="/assets/hero-wind-wide.webp 1672w, /assets/hero-wind-3840.webp 3840w"
                  sizes="100vw"
                />
                <img
                  src="/assets/hero-wind-mobile.webp"
                  width="720"
                  height="860"
                  alt="Gün doğumunda rüzgar türbinleri ve sisli tarım arazileri"
                  fetchPriority="high"
                />
              </picture>
            </figure>
          </div>
        </section>
        <section className="experience-section">
          <div className="landing-container experience-layout">
            <div className="experience-photos">
              <Image src="assets/official-about-6.webp" alt="Güneş panellerinde saha ekibi" />
              <Image
                src="assets/official-about-7.webp"
                alt="Rüzgar türbini sahasında OSB Energy ekibi"
              />
            </div>
            <div className="experience-copy">
              <h2>
                <span>20 YILLIK</span> YENİLENEBİLİR ENERJİ DENEYİMİ
              </h2>
              <a href={href("hakkimizda")}>Hakkımızda</a>
            </div>
          </div>
        </section>
        <section id="cozumler" className="activity-section">
          <div className="landing-container">
            <h2>FAALİYET ALANLARIMIZ</h2>
            <div className="activity-grid">
              {data.serviceCards.map((s, i) => (
                <a className="activity-card" key={s.title} href={href("hizmet", i)}>
                  <Image src={s.photo} />
                  <div>
                    <h3>{s.title}</h3>
                    <span>Devamını Oku</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
        <section id="projelerimiz" className="portfolio-section">
          <div className="landing-container">
            <div className="editorial-heading">
              <p className="energy-kicker">OSB Enerji Türkiye</p>
              <div>
                <h2>PROJELERİMİZ</h2>
                <a href={href("projeler")}>Tüm projeleri incele</a>
              </div>
            </div>
            <div className="portfolio-grid">
              {data.projects.slice(0, 6).map((p) => (
                <ProjectCard key={p.id} project={p} portfolio />
              ))}
            </div>
          </div>
        </section>
      </div>
      <section className="stats">
        <div className="wrap stats-inner">
          <div>
            <h2>Türkiye&apos;de Başarıyla Gerçekleştirdiğimiz 350 MW+ Proje</h2>
            <p>
              Gelecek nesillerimizi korumak amacıyla, Türkiye&apos;nin dört bir yanındaki
              insanlarımıza temiz, güvenilir, çevre dostu ve uygun maliyetli elektrik enerjisi
              sağlıyoruz.
            </p>
            <a href={href("projeler")}>Proje arşivine git</a>
          </div>
          <Image src={data.brand[1]} alt="OSB Energy proje haritası" />
        </div>
      </section>
      <References />
      <BlogBlock />
    </>
  );
}
