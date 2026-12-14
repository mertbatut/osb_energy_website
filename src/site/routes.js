import content from "../data/content.json";
import products from "../data/bess.json";
export const bessVariants = [
  { id: "tas", label: "Açık taş" },
  { id: "antrasit", label: "Antrasit" },
  { id: "katalog", label: "Teknik katalog" },
];
export function bessPreviewHref(variant, id) {
  return `/bess-onizleme/${variant}${id ? "/" + id : ""}`;
}
export const origin = "https://osbenergywebsite.vercel.app";
export const navItems = [
  ["ana", "Ana Sayfa"],
  ["hakkimizda", "Hakkımızda"],
  ["faaliyet", "Faaliyet Alanları"],
  ["bess", "BESS"],
  ["projeler", "Projeler"],
  ["blog", "Blog"],
  ["iletisim", "İletişim"],
];
const paths = {
  ana: "/",
  hakkimizda: "/hakkimizda",
  faaliyet: "/faaliyet-alanlari",
  projeler: "/projeler",
  blog: "/blog",
  bess: "/bess",
  iletisim: "/iletisim",
  kvkk: "/kvkk",
  "tasarim-sistemi": "/tasarim-sistemi",
};
export function href(page = "ana", id) {
  return page === "bess" && id
    ? `/bess/${id}`
    : page === "proje"
      ? `/projeler/${id}`
      : page === "hizmet"
        ? `/faaliyet-alanlari/${id}`
        : page === "yazi"
          ? `/blog/${id}`
          : paths[page] || "/";
}
export function resolveRoute(input = "/") {
  const url = new URL(input, origin),
    path = url.pathname.replace(/\/$/, "") || "/";
  const query = url.searchParams;
  if (query.has("sayfa"))
    return validate({
      page: query.get("sayfa"),
      id: query.get("id"),
      type: query.get("tur"),
      variant: query.get("tasarim") || undefined,
    });
  const preview = path.match(/^\/bess-onizleme\/([^/]+)(?:\/([^/]+))?$/);
  if (preview) return validate({ page: "bess", variant: preview[1], id: preview[2] || null });
  const legacy = {
    "/AboutUs": "hakkimizda",
    "/Products": "projeler",
    "/Blogs": "blog",
    "/Contact": "iletisim",
    "/a": "hizmet",
    "/b": "hizmet",
    "/c": "hizmet",
    "/d": "hizmet",
  };
  if (path === "/ProductDetails") return validate({ page: "proje", id: query.get("id") });
  if (path === "/BlogDetails")
    return validate({
      page: "yazi",
      id: /^[1-3]$/.test(query.get("id") || "") ? String(Number(query.get("id")) - 1) : null,
    });
  if (legacy[path])
    return validate({
      page: legacy[path],
      id: ["/a", "/b", "/c", "/d"].includes(path)
        ? String(["/a", "/b", "/c", "/d"].indexOf(path))
        : null,
    });
  const detail = path.match(/^\/(projeler|faaliyet-alanlari|blog|bess)\/([^/]+)$/);
  if (detail)
    return validate({
      page: { projeler: "proje", "faaliyet-alanlari": "hizmet", blog: "yazi", bess: "bess" }[
        detail[1]
      ],
      id: detail[2],
    });
  const entry = Object.entries(paths).find(([, value]) => value === path);
  return validate({ page: entry?.[0] || "404", id: null, type: query.get("tur") });
}
function validate(route) {
  const { page, id } = route;
  if (route.variant && !bessVariants.some((design) => design.id === route.variant))
    return { ...route, page: "404", parent: "bess" };
  if (
    page === "bess" &&
    id !== null &&
    id !== undefined &&
    !products.some((product) => product.id === id)
  )
    return { ...route, page: "404", parent: "bess" };
  if (page === "proje" && !content.projects.some((p) => p.id === id))
    return { ...route, page: "404", parent: "projeler" };
  if (
    (page === "hizmet" && !/^[0-3]$/.test(id || "")) ||
    (page === "yazi" && !/^[0-2]$/.test(id || ""))
  )
    return { ...route, page: "404", parent: page === "hizmet" ? "faaliyet" : "blog" };
  if (!paths[page] && !["proje", "hizmet", "yazi"].includes(page)) return { ...route, page: "404" };
  return route;
}
export const allRoutes = [
  ...Object.values(paths),
  ...bessVariants.flatMap((design) => [
    bessPreviewHref(design.id),
    ...products.map((product) => bessPreviewHref(design.id, product.id)),
  ]),
  ...products.map((product) => href("bess", product.id)),
  ...content.projects.map((p) => href("proje", p.id)),
  ...content.serviceCards.map((_, i) => href("hizmet", i)),
  ...content.blogs.map((_, i) => href("yazi", i)),
];
export function metadata(route) {
  const { page, id } = route;
  const item =
    page === "bess" && id
      ? products.find((product) => product.id === id)
      : page === "proje"
        ? content.projects.find((p) => p.id === id)
        : page === "hizmet"
          ? content.pages[Number(id) + 1]
          : page === "yazi"
            ? content.blogs[Number(id)]
            : null;
  const label =
    item?.name ||
    item?.title ||
    {
      ana: "OSB Energy Türkiye",
      hakkimizda: "Hakkımızda",
      faaliyet: "Faaliyet Alanları",
      projeler: "Projeler",
      blog: "Blog",
      bess: "Batarya enerji depolama",
      iletisim: "İletişim",
      kvkk: "KVKK",
      "tasarim-sistemi": "Tasarım Sistemi",
      404: "Sayfa bulunamadı",
    }[page];
  const summaries = {
    ana: "OSB Energy Türkiye: rüzgar ve güneş enerjisi, inşai proje yönetimi ve enerji nakil hattı çözümleri.",
    hakkimizda: content.pages[0].text[0],
    faaliyet: "Rüzgar, güneş, inşai proje yönetimi ve enerji nakil hattı çözümlerimiz.",
    projeler:
      "OSB Energy rüzgar ve güneş enerjisi proje arşivi. Projeleri tür ve konuma göre inceleyin.",
    bess: "Şebeke, sanayi ve ticari tesisler için batarya enerji depolama üniteleri.",
    blog: "Enerji yatırımları ve santral işletimi üzerine OSB Energy yazıları.",
    iletisim: "OSB Energy ile projeniz hakkında görüşün: contact@osbinternational.com.",
    kvkk: "OSB Enerji Sanayi ve Ticaret A.Ş. kişisel verilerin korunması aydınlatma metni.",
  };
  return {
    title: page === "ana" ? label : label + " | OSB Energy",
    description: (item?.description || item?.text?.[0] || summaries[page] || label).slice(0, 180),
    canonical: origin + (route.variant ? bessPreviewHref(route.variant, id) : href(page, id)),
    image:
      origin +
      "/" +
      (item?.image ||
        (page === "hizmet"
          ? content.serviceCards[Number(id)]?.photo
          : page === "bess"
            ? products[0].image
            : "assets/hero-wind-wide.webp")),
    noindex: Boolean(route.variant) || page === "404" || page === "tasarim-sistemi",
  };
}
export function normalize(text) {
  return text
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i");
}
