import { useEffect, useRef } from "react";
import { Image } from "./Shared";
// Perspective-correct the photographed front plane, retaining the original image and labels.
// Coordinates refer to the original 1100 × 734 photographs; no synthetic product pixels are used.
const fronts = {
  konteyner: [
    [153, 174],
    [834, 154],
    [829, 546],
    [145, 491],
  ],
  "endustriyel-kabin": [
    [399, 115],
    [635, 106],
    [615, 580],
    [385, 535],
  ],
  "ac-kabin": [
    [408, 116],
    [619, 108],
    [592, 578],
    [394, 534],
  ],
};
const targets = {
  konteyner: [
    [150, 170],
    [835, 170],
    [835, 520],
    [150, 520],
  ],
  "endustriyel-kabin": [
    [390, 110],
    [635, 110],
    [635, 570],
    [390, 570],
  ],
  "ac-kabin": [
    [398, 110],
    [620, 110],
    [620, 570],
    [398, 570],
  ],
};
function homography(from, to) {
  const rows = [];
  from.forEach(([x, y], i) => {
    const [u, v] = to[i];
    rows.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  });
  for (let col = 0; col < 8; col++) {
    let pivot = col;
    for (let r = col + 1; r < 8; r++)
      if (Math.abs(rows[r][col]) > Math.abs(rows[pivot][col])) pivot = r;
    [rows[col], rows[pivot]] = [rows[pivot], rows[col]];
    const divisor = rows[col][col];
    for (let c = col; c < 9; c++) rows[col][c] /= divisor;
    for (let r = 0; r < 8; r++)
      if (r !== col) {
        const factor = rows[r][col];
        for (let c = col; c < 9; c++) rows[r][c] -= factor * rows[col][c];
      }
  }
  return rows.map((row) => row[8]);
}
const matrices = Object.fromEntries(
  Object.keys(fronts).map((id) => [id, homography(fronts[id], targets[id])]),
);
export default function ProductVisual({ product, eager = false, alt = product.name }) {
  const ref = useRef(null);
  useEffect(() => {
    const frame = ref.current,
      image = frame.querySelector("img");
    const update = () => {
      const s = frame.clientWidth / 1100;
      if (!s) return;
      const [a, b, c, d, e, f, g, h] = matrices[product.id];
      image.style.transform = `matrix3d(${a},${d},0,${g / s},${b},${e},0,${h / s},0,0,1,0,${c * s},${f * s},0,1)`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [product.id]);
  return (
    <span ref={ref} className={"bess-product-image bess-product-image--" + product.id}>
      <Image src={product.image} alt={alt} width="1100" height="734" eager={eager} />
    </span>
  );
}
