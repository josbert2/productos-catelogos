import Catalog from "./catalog";
import { categoriesFor, fetchProducts } from "@/lib/products";

export const revalidate = 300;

export default async function Home() {
  const products = await fetchProducts();
  const categories = categoriesFor(products);

  return <Catalog products={products} categories={categories} />;
}
