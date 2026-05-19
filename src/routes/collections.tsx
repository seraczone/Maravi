import { Link, createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/Reveal";
import { defaultCollections, products as fallbackProducts } from "@/lib/products";
import { useCatalogQuery } from "@/lib/queries";

export const Route = createFileRoute("/collections")({
  head: () => ({
    meta: [
      { title: "Collections | Maravi" },
      {
        name: "description",
        content:
          "Discover Maravi collections across signature denim, occasionwear, mini looks, and twinning sets.",
      },
      { property: "og:title", content: "Collections | Maravi" },
      { property: "og:description", content: "The signature houses of Maravi." },
    ],
  }),
  component: CollectionsPage,
});

function CollectionsPage() {
  const catalogQuery = useCatalogQuery();
  const collections = catalogQuery.data?.collections ?? defaultCollections;
  const products = catalogQuery.data?.products ?? fallbackProducts;

  return (
    <>
      <section className="bg-[color:var(--color-cream)] px-6 pb-16 pt-36 md:px-10 md:pt-44">
        <div className="mx-auto max-w-[1400px]">
          <p className="eyebrow mb-6 text-primary">The Houses</p>
          <h1 className="font-serif text-6xl leading-[0.9] tracking-[-0.03em] md:text-[9vw]">
            Five worlds,
            <span className="block italic text-primary">one fabric.</span>
          </h1>
        </div>
      </section>

      <section className="px-6 pb-24 md:px-10">
        <div className="mx-auto max-w-[1400px] space-y-24 md:space-y-40">
          {collections.map((collection, index) => {
            const pieceCount = products.filter(
              (product) => product.collectionId === collection.id,
            ).length;

            return (
              <Reveal key={collection.id}>
                <div
                  className={`grid items-center gap-8 md:grid-cols-12 md:gap-12 ${
                    index % 2 ? "md:[&>*:first-child]:order-2" : ""
                  }`}
                >
                  <div className="aspect-[5/6] overflow-hidden bg-muted md:col-span-7 md:aspect-[7/8]">
                    <img
                      src={collection.heroImage}
                      alt={collection.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1.4s] ease-out hover:scale-105"
                    />
                  </div>

                  <div className="md:col-span-5">
                    <p className="eyebrow mb-4 text-primary">No. 0{index + 1}</p>
                    <h2 className="font-serif text-5xl leading-none tracking-[-0.02em] md:text-7xl">
                      {collection.name}
                    </h2>
                    <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
                      {collection.description}
                    </p>
                    <p className="mt-4 text-sm text-muted-foreground">
                      {pieceCount} published pieces
                    </p>
                    <Link to="/shop" className="mt-8 inline-block eyebrow underline-grow">
                      Explore
                    </Link>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
