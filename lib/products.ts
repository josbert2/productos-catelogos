export type Category = "Dulces" | "Bebidas" | "Snacks" | "Packs" | "Otros";

export type Product = {
  id: string;
  name: string;
  brand: string;
  ean: string;
  sku: string;
  price: number;
  category: Category;
  subcategory: string;
  /** Original ORDEN column from the source spreadsheet — drives sort hierarchy */
  orden: number;
};

const cleanName = (raw: string) =>
  raw
    .replace(/^HEL\s+/i, "")
    .replace(/^HELADO\s+/i, "")
    .replace(/\s+/g, " ")
    .trim();

const categoryFromOrden = (orden: number): Category => {
  if (orden === 4) return "Dulces";
  if (orden === 1 || orden === 3) return "Bebidas";
  if (orden === 6) return "Snacks";
  if (orden === 2 || orden === 5) return "Packs";
  return "Otros";
};

const subcategoryFor = (name: string, orden: number): string => {
  const u = name.toUpperCase();

  if (orden === 4) {
    if (/KREM|CREM|MAGNUM|NOGGER|ROLLS|ORLY/.test(u)) return "Helados de Crema";
    return "Helados de Agua";
  }
  if (orden === 6) {
    if (/KIT KAT|SUPER 8/.test(u)) return "Chocolates";
    if (/GALLETA/.test(u)) return "Galletas";
    if (/POP CORN/.test(u)) return "Pop Corn";
    return "Papas Fritas y Snacks";
  }
  if (orden === 3) {
    if (/AGUA MANANTIAL/.test(u)) return "Aguas";
    if (/WATTS|MAS PETT/.test(u)) return "Jugos";
    return "Bebidas Gaseosas";
  }
  if (orden === 1) return "Cafés";
  if (orden === 2) return "Packs Combo";
  if (orden === 5) return "Snack Packs";
  return "Otros";
};

type Raw = [string, string, string, number];

const raw: Raw[] = [
  ["CAFÉ AMERICANO", "", "", 1],
  ["CAFE CAPUCCINO", "", "", 1],
  ["CAFÉ CAPUCCINO VAINILLA", "", "", 1],
  ["CAFÉ MOCHACCINO", "", "", 1],
  ["PACK 2 AGUAS C/GAS", "Manantial", "871392", 2],
  ["PACK 2 AGUAS S/GAS", "Manantial", "871393", 2],
  ["PACK 2 PEPSI", "", "", 2],
  ["HEL FRUGELE PIÑA 60ML", "Bresler", "140094", 4],
  ["HEL FRUGELE FRAM 60ML", "Bresler", "140095", 4],
  ["HEL FRUGELE KREM CHIRI 60ML", "Bresler", "140098", 4],
  ["HEL ORLY FRUTOS ROJOS 70ML", "Bresler", "140161", 4],
  ["HEL LOOP 60ML", "Bresler", "140131", 4],
  ["HEL CUP CREM FRB.CREMA 170ML", "Bresler", "140140", 4],
  ["HEL NOGGER CHOCOLATE 85ML", "Bresler", "140003", 4],
  ["HEL CALIPPO LIMA LIMON 100ML", "Bresler", "140116", 4],
  ["HEL FRUGELE KREM FRAMB.CREMA 75ML", "Bresler", "140185", 4],
  ["HEL ORLY CH.ALEGRE 70ML", "Bresler", "140186", 4],
  ["MAGNUM ALMENDRAS 90ML", "Bresler", "140203", 4],
  ["MAGNUM BLANCO FRAMBUESA 90ML", "Bresler", "140204", 4],
  ["HEL FLIPY 60ML", "Bresler", "140132", 4],
  ["HEL CUP ROLLS 170ML", "Bresler", "140134", 4],
  ["HEL CALIPPO FRUTILLA 100ML", "Bresler", "140118", 4],
  ["AMBROSITO TUTI PIÑA 50ML", "Bresler", "140183", 4],
  ["HELADO POP 60ML", "Bresler", "140227", 4],
  ["SUPER 8 29GR", "Nestle", "100850015", 6],
  ["KIT KAT 4 FINGERS MILK 41GR", "Nestle", "100850001", 6],
  ["GALLETA TRITON CLASICA CHOCOLATE 126GR", "Mckay", "100852001", 6],
  ["GALLETA KUKY CLASICA 120GR", "Mckay", "100852002", 6],
  ["GALLETA OBLEA SABOR HELADO 40GR", "Mckay", "100852005", 6],
  ["GALLETA TUAREG 35 UN X 120GR", "Costa", "100852024", 6],
  ["GALLETA CHAMPAÑITA 85GR", "Costa", "100852007", 6],
  ["GALLETA MINI DULCITAS 40GR", "Costa", "103480002", 6],
  ["GALLETA MINI CHIPS CHOC 35GR", "Costa", "103480000", 6],
  ["GALLETA TRITON VAINILLA 126GR", "Mckay", "100852009", 6],
  ["GALLETA MINI COCADITAS 40GR", "Costa", "103480001", 6],
  ["GALLETA MINI DE MANTEQUILLA 40GR", "Costa", "103480003", 6],
  ["GALLETA MINI PALMERITAS 40GR", "Costa", "103480004", 6],
  ["GALLETA MINI DE VINO 35GR", "Costa", "103480005", 6],
  ["TIKA PATAGONIA 35GR", "Tika", "100854002", 6],
  ["PAPAS HILO TIKA 180GR", "Tika", "100854012", 6],
  ["TIKA PATAGONIA 170GR", "Tika", "100854015", 6],
  ["PAPAS FRITAS KRYZPO ORIGINAL 37GR", "Kryzpo", "100854010", 6],
  ["POP CORN DULCE CLÁSICO", "Mundo Popcorn", "11501350", 6],
  ["AGUA MANANTIAL S/G 600CC", "Manantial", "871390", 3],
  ["AGUA MANANTIAL C/G 600CC", "Manantial", "871391", 3],
  ["BILZ Pet 600", "CCU", "871173", 3],
  ["CRUSH Pet 600", "CCU", "871175", 3],
  ["GINGER ALE Pet 600", "CCU", "871177", 3],
  ["KEM Pet 600", "CCU", "871180", 3],
  ["PAP Pet 600", "CCU", "871186", 3],
  ["PEPSI Pet 600", "CCU", "871189", 3],
  ["PEPSI ZERO Pet 600", "CCU", "871191", 3],
  ["7UP Pet 600", "CCU", "871192", 3],
  ["LAYS 50GR", "Pepsico", "300065833", 6],
  ["RAMITAS QUESO 40GR", "Pepsico", "300065657", 6],
  ["RAMITAS SAL 40GR", "Pepsico", "300065656", 6],
  ["CHEETOS PALITO 64GR", "Pepsico", "300065824", 6],
  ["DETODITO 64GR", "Pepsico", "300065900", 6],
  ["DORITOS QUESO 54GR", "Pepsico", "300065875", 6],
  ["CHEETOS PALITOS 250GR", "Pepsico", "300064336", 6],
  ["DETODITO FAMILIAR 275GR", "Pepsico", "300064405", 6],
  ["DORITOS QUESO 285GR", "Pepsico", "300064649", 6],
  ["RAMITAS QUESO 230GR", "Pepsico", "300058650", 6],
  ["RAMITAS SAL 230GR", "Pepsico", "300058529", 6],
  ["LAYS FAMILIAR 250GR", "Pepsico", "300061949", 6],
  ["PET MINI PEPSI 250CC", "CCU", "1657", 3],
  ["PET GINGER 2L", "CCU", "909", 3],
  ["PET GINGER ZERO 2L", "CCU", "870851", 3],
  ["PET PEPSI ZERO 2L", "CCU", "870690", 3],
  ["PET PEPSI 2L", "CCU", "1325", 3],
  ["MAS PETT MANZANA 600CC", "CCU", "871207", 3],
  ["MAS PETT PERA 600CC", "CCU", "871208", 3],
  ["WATTS TETRA NARANJA 200CC", "Watts", "305754", 3],
  ["MAS PETT CITRUS 600CC", "CCU", "871209", 3],
  ["LAYS 34GR", "Pepsico", "300058531", 6],
  ["DORITOS 43GR", "Pepsico", "300058532", 6],
  ["PISTOLA DE AGUA", "Genérica", "123321", 7],
  ["SNACK PACK", "Combo", "PACK-L", 5],
  ["SNACK PACK M", "Combo", "PACK-M", 5],
  ["SNACK PACK S", "Combo", "PACK-S", 5],
];

const prices: Record<string, number> = {
  "CAFÉ AMERICANO": 2500,
  "CAFE CAPUCCINO": 2500,
  "CAFÉ CAPUCCINO VAINILLA": 2500,
  "CAFÉ MOCHACCINO": 2500,
  "PACK 2 AGUAS C/GAS": 2500,
  "PACK 2 AGUAS S/GAS": 2500,
  "PACK 2 PEPSI": 3990,
  "HEL FRUGELE PIÑA 60ML": 600,
  "HEL FRUGELE FRAM 60ML": 600,
  "HEL FRUGELE KREM CHIRI 60ML": 1500,
  "HEL ORLY FRUTOS ROJOS 70ML": 1500,
  "HEL LOOP 60ML": 800,
  "HEL CUP CREM FRB.CREMA 170ML": 2500,
  "HEL NOGGER CHOCOLATE 85ML": 2000,
  "HEL CALIPPO LIMA LIMON 100ML": 1800,
  "HEL FRUGELE KREM FRAMB.CREMA 75ML": 1500,
  "HEL ORLY CH.ALEGRE 70ML": 1500,
  "MAGNUM ALMENDRAS 90ML": 3000,
  "MAGNUM BLANCO FRAMBUESA 90ML": 3000,
  "HEL FLIPY 60ML": 900,
  "HEL CUP ROLLS 170ML": 2500,
  "HEL CALIPPO FRUTILLA 100ML": 1800,
  "AMBROSITO TUTI PIÑA 50ML": 600,
  "HELADO POP 60ML": 1000,
  "SUPER 8 29GR": 700,
  "KIT KAT 4 FINGERS MILK 41GR": 1900,
  "GALLETA TRITON CLASICA CHOCOLATE 126GR": 1400,
  "GALLETA KUKY CLASICA 120GR": 2000,
  "GALLETA OBLEA SABOR HELADO 40GR": 2300,
  "GALLETA TUAREG 35 UN X 120GR": 1400,
  "GALLETA CHAMPAÑITA 85GR": 1400,
  "GALLETA MINI DULCITAS 40GR": 500,
  "GALLETA MINI CHIPS CHOC 35GR": 500,
  "GALLETA TRITON VAINILLA 126GR": 1400,
  "GALLETA MINI COCADITAS 40GR": 500,
  "GALLETA MINI DE MANTEQUILLA 40GR": 500,
  "GALLETA MINI PALMERITAS 40GR": 500,
  "GALLETA MINI DE VINO 35GR": 500,
  "TIKA PATAGONIA 35GR": 1400,
  "PAPAS HILO TIKA 180GR": 4900,
  "TIKA PATAGONIA 170GR": 5000,
  "PAPAS FRITAS KRYZPO ORIGINAL 37GR": 1300,
  "POP CORN DULCE CLÁSICO": 2000,
  "AGUA MANANTIAL S/G 600CC": 1500,
  "AGUA MANANTIAL C/G 600CC": 1500,
  "BILZ Pet 600": 2200,
  "CRUSH Pet 600": 2200,
  "GINGER ALE Pet 600": 2200,
  "KEM Pet 600": 2200,
  "PAP Pet 600": 2200,
  "PEPSI Pet 600": 2200,
  "PEPSI ZERO Pet 600": 2200,
  "7UP Pet 600": 2200,
  "LAYS 50GR": 1200,
  "RAMITAS QUESO 40GR": 1200,
  "RAMITAS SAL 40GR": 1200,
  "CHEETOS PALITO 64GR": 1200,
  "DETODITO 64GR": 1200,
  "DORITOS QUESO 54GR": 1200,
  "CHEETOS PALITOS 250GR": 3000,
  "DETODITO FAMILIAR 275GR": 3000,
  "DORITOS QUESO 285GR": 3000,
  "RAMITAS QUESO 230GR": 3000,
  "RAMITAS SAL 230GR": 3000,
  "LAYS FAMILIAR 250GR": 3000,
  "PET MINI PEPSI 250CC": 1000,
  "PET GINGER 2L": 4500,
  "PET GINGER ZERO 2L": 4500,
  "PET PEPSI ZERO 2L": 4500,
  "PET PEPSI 2L": 4500,
  "MAS PETT MANZANA 600CC": 2000,
  "MAS PETT PERA 600CC": 2000,
  "WATTS TETRA NARANJA 200CC": 700,
  "MAS PETT CITRUS 600CC": 2000,
  "LAYS 34GR": 900,
  "DORITOS 43GR": 900,
  "PISTOLA DE AGUA": 3000,
  "SNACK PACK": 25000,
  "SNACK PACK M": 20000,
  "SNACK PACK S": 15000,
};

export const products: Product[] = raw
  .map(([rawName, brand, sku, orden], idx): Product => {
    const category = categoryFromOrden(orden);
    return {
      id: sku || `${rawName}-${idx}`,
      name: cleanName(rawName),
      brand,
      ean: "",
      sku,
      price: prices[rawName] ?? 0,
      category,
      subcategory: subcategoryFor(rawName, orden),
      orden,
    };
  })
  .sort((a, b) => a.orden - b.orden || a.name.localeCompare(b.name, "es"));

/** Categories ordered by the lowest ORDEN value present in the source data. */
export const CATEGORIES: Category[] = (() => {
  const minOrdenByCat = new Map<Category, number>();
  for (const p of products) {
    const cur = minOrdenByCat.get(p.category);
    if (cur === undefined || p.orden < cur) minOrdenByCat.set(p.category, p.orden);
  }
  return Array.from(minOrdenByCat.entries())
    .sort((a, b) => a[1] - b[1])
    .map(([cat]) => cat);
})();

export type GroupedCategory = {
  category: Category;
  count: number;
  subgroups: { name: string; products: Product[] }[];
};

export function groupProducts(list: Product[]): GroupedCategory[] {
  const byCat = new Map<Category, Map<string, Product[]>>();
  for (const p of list) {
    const cat = byCat.get(p.category) ?? new Map<string, Product[]>();
    const sub = cat.get(p.subcategory) ?? [];
    sub.push(p);
    cat.set(p.subcategory, sub);
    byCat.set(p.category, cat);
  }

  const minOrden = (prods: Product[]) =>
    prods.reduce((min, p) => (p.orden < min ? p.orden : min), Infinity);

  return CATEGORIES.filter((c) => byCat.has(c)).map((cat) => {
    const subMap = byCat.get(cat)!;
    const subgroups = Array.from(subMap.entries())
      .map(([name, prods]) => ({
        name,
        products: [...prods].sort(
          (a, b) => a.orden - b.orden || a.name.localeCompare(b.name, "es"),
        ),
      }))
      .sort(
        (a, b) =>
          minOrden(a.products) - minOrden(b.products) ||
          a.name.localeCompare(b.name, "es"),
      );
    const count = subgroups.reduce((acc, g) => acc + g.products.length, 0);
    return { category: cat, count, subgroups };
  });
}

export function formatCLP(n: number): string {
  return "$" + n.toLocaleString("es-CL");
}
