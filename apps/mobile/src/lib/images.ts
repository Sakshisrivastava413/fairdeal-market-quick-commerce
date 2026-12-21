/**
 * Photos bundled with the app, keyed by the paths used in the shared catalog
 * (products.json, promos.json). Bundled so they load offline, without a deploy.
 * Generated from apps/web/public/images; credits are in assets/images/CREDITS-*.md.
 */
/** Metro turns each require() into a numeric asset id. */
const IMAGES: Record<string, number> = {
  "/images/products/aashirvaad-atta.jpg": require("../../assets/images/products/aashirvaad-atta.jpg"),
  "/images/products/amul-butter.jpg": require("../../assets/images/products/amul-butter.jpg"),
  "/images/products/amul-cheese-slices.jpg": require("../../assets/images/products/amul-cheese-slices.jpg"),
  "/images/products/amul-paneer.jpg": require("../../assets/images/products/amul-paneer.jpg"),
  "/images/products/amul-taaza.jpg": require("../../assets/images/products/amul-taaza.jpg"),
  "/images/products/coca-cola.jpg": require("../../assets/images/products/coca-cola.jpg"),
  "/images/products/colgate-strong-teeth.jpg": require("../../assets/images/products/colgate-strong-teeth.jpg"),
  "/images/products/dairy-milk.jpg": require("../../assets/images/products/dairy-milk.jpg"),
  "/images/products/dark-fantasy.jpg": require("../../assets/images/products/dark-fantasy.jpg"),
  "/images/products/dettol-handwash.jpg": require("../../assets/images/products/dettol-handwash.jpg"),
  "/images/products/dove-soap.jpg": require("../../assets/images/products/dove-soap.jpg"),
  "/images/products/epigamia-greek-yogurt.jpg": require("../../assets/images/products/epigamia-greek-yogurt.jpg"),
  "/images/products/farm-eggs.jpg": require("../../assets/images/products/farm-eggs.jpg"),
  "/images/products/fortune-sunflower-oil.jpg": require("../../assets/images/products/fortune-sunflower-oil.jpg"),
  "/images/products/good-knight-refill.jpg": require("../../assets/images/products/good-knight-refill.jpg"),
  "/images/products/haldirams-bhujia.jpg": require("../../assets/images/products/haldirams-bhujia.jpg"),
  "/images/products/harvest-gold-bread.jpg": require("../../assets/images/products/harvest-gold-bread.jpg"),
  "/images/products/head-shoulders.jpg": require("../../assets/images/products/head-shoulders.jpg"),
  "/images/products/india-gate-basmati.jpg": require("../../assets/images/products/india-gate-basmati.jpg"),
  "/images/products/kelloggs-corn-flakes.jpg": require("../../assets/images/products/kelloggs-corn-flakes.jpg"),
  "/images/products/kurkure-masala.jpg": require("../../assets/images/products/kurkure-masala.jpg"),
  "/images/products/lays-classic.jpg": require("../../assets/images/products/lays-classic.jpg"),
  "/images/products/madhur-sugar.jpg": require("../../assets/images/products/madhur-sugar.jpg"),
  "/images/products/mother-dairy-curd.jpg": require("../../assets/images/products/mother-dairy-curd.jpg"),
  "/images/products/nescafe-classic.jpg": require("../../assets/images/products/nescafe-classic.jpg"),
  "/images/products/origami-kitchen-towels.jpg": require("../../assets/images/products/origami-kitchen-towels.jpg"),
  "/images/products/real-mixed-fruit.jpg": require("../../assets/images/products/real-mixed-fruit.jpg"),
  "/images/products/red-bull.jpg": require("../../assets/images/products/red-bull.jpg"),
  "/images/products/sprite.jpg": require("../../assets/images/products/sprite.jpg"),
  "/images/products/surf-excel.jpg": require("../../assets/images/products/surf-excel.jpg"),
  "/images/products/tata-sampann-toor-dal.jpg": require("../../assets/images/products/tata-sampann-toor-dal.jpg"),
  "/images/products/tata-tea-gold.jpg": require("../../assets/images/products/tata-tea-gold.jpg"),
  "/images/products/thums-up.jpg": require("../../assets/images/products/thums-up.jpg"),
  "/images/products/tropicana-orange.jpg": require("../../assets/images/products/tropicana-orange.jpg"),
  "/images/products/vim-gel.jpg": require("../../assets/images/products/vim-gel.jpg"),
  "/images/promos/dairy.jpg": require("../../assets/images/promos/dairy.jpg"),
  "/images/promos/masala.jpg": require("../../assets/images/promos/masala.jpg"),
  "/images/promos/snacks.jpg": require("../../assets/images/promos/snacks.jpg"),
};

export function localImage(path: string | undefined): number | undefined {
  return path ? IMAGES[path] : undefined;
}
