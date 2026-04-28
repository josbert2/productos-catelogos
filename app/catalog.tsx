"use client";

import { useMemo, useState } from "react";
import {
  type Category,
  formatCLP,
  groupProducts,
  type Product,
} from "@/lib/products";

type Filter = "Todos" | Category;

export default function Catalog({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const [filter, setFilter] = useState<Filter>("Todos");

  const visible = useMemo(
    () =>
      filter === "Todos"
        ? products
        : products.filter((p) => p.category === filter),
    [filter, products],
  );

  const grouped = useMemo(() => groupProducts(visible), [visible]);
  const total = products.length;
  const filters: Filter[] = ["Todos", ...categories];

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12 sm:py-16">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
          Catálogo de Productos
        </h1>
        <p className="mt-2 text-sm text-neutral-500">
          {total} productos disponibles
        </p>
      </header>

      <nav
        aria-label="Filtros de categoría"
        className="mb-10 flex flex-wrap gap-2"
      >
        {filters.map((f) => {
          const active = f === filter;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={[
                "rounded-full px-4 py-2 text-sm font-medium transition",
                active
                  ? "bg-neutral-900 text-white shadow-sm"
                  : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200",
              ].join(" ")}
            >
              {f}
            </button>
          );
        })}
      </nav>

      <div className="space-y-12">
        {grouped.map((group) => (
          <section key={group.category}>
            <div className="mb-5 flex items-baseline gap-3 border-b border-neutral-200 pb-3">
              <h2 className="text-xl font-bold text-neutral-900">
                {group.category}
              </h2>
              <span className="text-xs text-neutral-400">
                {group.count} productos
              </span>
            </div>

            <div className="space-y-8">
              {group.subgroups.map((sg) => (
                <div key={sg.name}>
                  <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                    {sg.name}
                  </h3>
                  <ul className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                    {sg.products.map((p, idx) => (
                      <li
                        key={p.id + idx}
                        className={[
                          "flex items-center justify-between gap-4 px-5 py-4",
                          idx !== sg.products.length - 1
                            ? "border-b border-neutral-100"
                            : "",
                        ].join(" ")}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-neutral-900">
                            {p.name}
                          </p>
                          {p.brand ? (
                            <p className="mt-0.5 truncate text-xs text-neutral-400">
                              {p.brand}
                            </p>
                          ) : null}
                        </div>
                        <span className="shrink-0 text-sm font-semibold tabular-nums text-neutral-900">
                          {formatCLP(p.price)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}

        {grouped.length === 0 && (
          <p className="py-16 text-center text-sm text-neutral-400">
            No hay productos en esta categoría.
          </p>
        )}
      </div>
    </main>
  );
}
