import { useRef } from "react";
import products from "../data/bess.json";
import { href } from "./routes";
import { Button, Image, Modal } from "./Shared";
import ProductVisual from "./ProductVisual";
import "./bess.css";
function ProductFacts({ product }) {
  return (
    <dl className="bess-unit-facts">
      <div>
        <dt>Kapasite</dt>
        <dd>{product.capacity}</dd>
      </div>
      {["Hücre", "Soğutma ve koruma"].map((label) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{product.specs.find(([key]) => key === label)[1]}</dd>
        </div>
      ))}
    </dl>
  );
}
export default function Bess({ id }) {
  const unit = products.find((product) => product.id === id),
    dialogRef = useRef(null);
  const productHref = (productId) => href("bess", productId);
  return (
    <div className={"bess-design bess-design--katalog" + (unit ? " is-detail" : " is-index")}>
      <header className="bess-intro">
        <div className="wrap bess-intro-grid">
          <div className="bess-copy">
            {unit ? (
              <a className="bess-back" href={productHref() + "#uniteler"}>
                BESS üniteleri
              </a>
            ) : (
              <p className="bess-intro-label">
                BESS <span>/ Batarya sistemleri</span>
              </p>
            )}
            <h1>
              {unit ? (
                unit.name
              ) : (
                <>
                  Batarya enerji
                  <br className="bess-title-break" /> depolama
                </>
              )}
            </h1>
            {unit ? (
              <>
                <p className="bess-detail-meta">
                  <span>{unit.category}</span>
                  <strong>{unit.capacity}</strong>
                </p>
                <p className="bess-description">{unit.description}</p>
              </>
            ) : (
              <>
                <p className="bess-description">
                  Şebeke, sanayi ve ticari tesisler için batarya enerji depolama üniteleri.
                </p>
                <a className="button" href="#uniteler">
                  Üniteleri keşfet
                </a>
              </>
            )}
          </div>
          <div className="bess-product-stage">
            {unit ? (
              <button
                className="bess-visual bess-zoom"
                type="button"
                aria-label="Ürün görselini büyüt"
                onClick={() => dialogRef.current.showModal()}
              >
                <ProductVisual product={unit} eager />
              </button>
            ) : (
              <div className="bess-product-family">
                {products.map((product) => (
                  <div key={product.id}>
                    <ProductVisual product={product} eager />
                  </div>
                ))}
              </div>
            )}
            {unit && <p className="bess-zoom-caption">Görseli büyütmek için seçin</p>}
          </div>
        </div>
      </header>
      <section
        className="wrap bess-units"
        id={unit ? undefined : "uniteler"}
        aria-labelledby="bess-section-title"
      >
        <div className="bess-units-layout">
          <div className="bess-section-heading">
            <p className="bess-intro-label">{unit ? "Ürün bilgileri" : "Ürün ailesi"}</p>
            <h2 id="bess-section-title">{unit ? "Teknik özellikler" : "Depolama üniteleri"}</h2>
          </div>
          {unit ? (
            <dl className="bess-specifications">
              {unit.specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <ul className="bess-unit-list">
              {products.map((product) => (
                <li key={product.id}>
                  <a className="bess-unit" href={productHref(product.id)}>
                    <span className="bess-thumbnail">
                      <ProductVisual product={product} alt="" />
                    </span>
                    <div className="bess-unit-name">
                      <p>{product.category}</p>
                      <h3>{product.name}</h3>
                    </div>
                    <ProductFacts product={product} />
                    <span className="bess-unit-link">Ürünü incele</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="bess-contact">
          <div>
            <h2>İletişime geç</h2>
            <p>Projenize uygun kapasite ve bağlantı seçenekleri için</p>
          </div>
          <Button page="iletisim">İletişime geç</Button>
        </div>
      </section>
      {unit && (
        <Modal dialogRef={dialogRef} label="BESS ürün görseli" className="bess-photo">
          <form method="dialog">
            <button aria-label="Görseli kapat">Kapat</button>
          </form>
          <Image src={unit.image} alt={unit.name} width="1100" height="734" eager />
        </Modal>
      )}
    </div>
  );
}
