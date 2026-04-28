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

export type GroupedCategory = {
  category: Category;
  count: number;
  subgroups: { name: string; products: Product[] }[];
};

const SHEET_CSV_URL =
  process.env.NEXT_PUBLIC_SHEET_CSV_URL ||
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vQQChkioKjvQoJYwZA_DxocUIwmnZ8JNLClxeEc3FC5sDvdgAKEl3Feum4bjzTtIQ/pub?output=csv";

/* ---------------- helpers ---------------- */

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

/** Minimal RFC-4180 CSV parser: handles quoted fields with embedded commas, quotes and newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

/* ---------------- public API ---------------- */

/**
 * Fetches the live spreadsheet CSV, parses and classifies products.
 * Cached at the framework level (Next.js fetch revalidate).
 */
export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch(SHEET_CSV_URL, {
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch product sheet: ${res.status} ${res.statusText}`);
  }

  const csv = await res.text();
  const rows = parseCsv(csv);
  const [header, ...dataRows] = rows;

  if (!header) return [];

  const idx = (label: string) =>
    header.findIndex((h) => h.trim().toLowerCase().startsWith(label.toLowerCase()));

  const iId = idx("ID_Interno");
  const iName = idx("Titulo");
  const iBrand = idx("Marca");
  const iEan = idx("EAN");
  const iSku = idx("SKU");
  const iPrice = idx("Precio");
  const iOrden = idx("ORDEN");

  const list: Product[] = dataRows
    .map((cols, idx2): Product | null => {
      const rawName = (cols[iName] ?? "").trim();
      if (!rawName) return null;

      const orden = parseInt((cols[iOrden] ?? "0").trim(), 10) || 0;
      const price = parseInt(
        (cols[iPrice] ?? "0").replace(/[^\d]/g, ""),
        10,
      ) || 0;
      const sku = (cols[iSku] ?? "").trim();
      const id = (cols[iId] ?? "").trim() || sku || `row-${idx2}`;

      return {
        id,
        name: cleanName(rawName),
        brand: (cols[iBrand] ?? "").trim(),
        ean: (cols[iEan] ?? "").trim(),
        sku,
        price,
        category: categoryFromOrden(orden),
        subcategory: subcategoryFor(rawName, orden),
        orden,
      };
    })
    .filter((p): p is Product => p !== null);

  return list.sort((a, b) =>
    a.orden - b.orden || a.name.localeCompare(b.name, "es"),
  );
}

/** Categories present in the data, sorted by min ORDEN of their products. */
export function categoriesFor(list: Product[]): Category[] {
  const minOrden = new Map<Category, number>();
  for (const p of list) {
    const cur = minOrden.get(p.category);
    if (cur === undefined || p.orden < cur) minOrden.set(p.category, p.orden);
  }
  return Array.from(minOrden.entries())
    .sort((a, b) => a[1] - b[1])
    .map(([cat]) => cat);
}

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
    prods.reduce((m, p) => (p.orden < m ? p.orden : m), Infinity);

  return categoriesFor(list)
    .filter((c) => byCat.has(c))
    .map((cat) => {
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
