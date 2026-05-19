import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Reveal } from "./Reveal";
import { defaultCollections, products as fallbackProducts } from "@/lib/products";
import { useCatalogQuery } from "@/lib/queries";

function countPieces(collectionId: string, productCollectionIds: string[]) {
  return productCollectionIds.filter((entry) => entry === collectionId).length;
}

export function Collections() {
  const catalogQuery = useCatalogQuery();
  const collections = (catalogQuery.data?.collections ?? defaultCollections).slice(0, 4);
  const products = catalogQuery.data?.products ?? fallbackProducts;
  const productCollectionIds = products.map((product) => product.collectionId);

  return (
    <section className="bg-background px-6 py-24 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-16 flex flex-col gap-6 md:mb-24 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <p className="eyebrow mb-4 text-primary">The Houses</p>
            <h2 className="font-serif text-4xl leading-[0.95] tracking-[-0.02em] sm:text-5xl md:text-7xl lg:text-8xl">
              Four collections.
              <br />
              <span className="italic text-primary">One signature.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.2} className="hidden md:block">
            <Link to="/collections" className="eyebrow underline-grow">
              View all
            </Link>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
          {collections.map((collection, index) => (
            <Reveal key={collection.id} delay={index * 0.1}>
              <Link to="/collections" className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                  <motion.img
                    src={collection.heroImage}
                    alt={collection.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    initial={{ scale: 1.08 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ scale: 1.05 }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 transition-opacity duration-700 group-hover:opacity-90" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-[color:var(--color-cream)] md:p-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="eyebrow mb-2 opacity-70">
                          {countPieces(collection.id, productCollectionIds)} pieces
                        </p>
                        <h3 className="font-serif text-3xl leading-none md:text-5xl">
                          {collection.name}
                        </h3>
                        <p className="mt-1 max-w-sm font-serif text-base italic opacity-80 md:text-lg">
                          {collection.description}
                        </p>
                      </div>
                      <motion.span className="text-2xl" whileHover={{ x: 6 }}>
                        &gt;
                      </motion.span>
                    </div>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
