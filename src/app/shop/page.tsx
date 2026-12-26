import Image from "next/image";
import Link from "next/link";
import { generatePageMetadata } from "@/lib/metadata";
import { shopProducts, shopSections } from "@/lib/shop-products";

export const metadata = {
  ...generatePageMetadata(
    "Shop",
    "A first look at the CUVA Sports range: hoodies, touchline wear, bats, balls and accessories."
  ),
  // Concept designs only. Remove this, and add /shop to sitemap.ts, when the
  // range is actually on sale.
  robots: { index: false, follow: true },
};

const price = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 min-[390px]:px-5 sm:px-6 md:px-8 md:py-14">
      <h1 className="font-heading text-4xl font-bold text-cuva-ink md:text-5xl">
        The CUVA Sports shop
      </h1>
      <p className="mt-4 max-w-[62ch] text-lg leading-relaxed text-cuva-ink">
        A first look at the range. These are computer-generated concept designs
        with guide prices, and nothing is on sale yet.{" "}
        <Link href="/contact" className="text-cuva-link underline underline-offset-2">
          Tell us what you would buy
        </Link>
        .
      </p>

      <nav aria-label="Shop sections" className="mt-8 border-y border-cuva-rule">
        <ul className="flex flex-wrap gap-x-7">
          {shopSections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="font-ui flex min-h-[48px] items-center text-[0.9375rem] font-semibold text-cuva-ink hover:text-cuva-link hover:underline"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {shopSections.map((section, sectionIndex) => {
        const products = shopProducts.filter((p) => p.section === section.id);
        const columns = products.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
        return (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-title`}
            className="scroll-mt-16 pt-12"
          >
            <h2
              id={`${section.id}-title`}
              className="font-heading mb-6 text-2xl font-bold text-cuva-ink md:text-3xl"
            >
              {section.title}
            </h2>
            <ul className={`grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 ${columns}`}>
              {products.map((product) => (
                <li key={product.id} className="min-w-0">
                  <div className="relative aspect-square bg-cuva-tint">
                    <Image
                      src={`/images/shop/${product.id}.jpg`}
                      alt={`${product.name} concept design: ${product.detail}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1023px) 50vw, 420px"
                      priority={sectionIndex === 0}
                    />
                  </div>
                  <h3 className="font-ui mt-4 text-base font-semibold tracking-normal text-cuva-ink">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-sm text-cuva-muted">{product.detail}</p>
                  <p className="font-ui mt-2 text-base font-semibold tabular-nums text-cuva-ink">
                    {price.format(product.price)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
