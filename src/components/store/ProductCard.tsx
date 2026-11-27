import Image from "next/image";
import Link from "next/link";
import type { ProductListing } from "@/lib/data/schemas";
import { cn } from "@/lib/cn";
import { sensorLabel } from "@/lib/format";
import { FrameCorners } from "@/components/ui/FrameCorners";
import { PriceBlock } from "@/components/ui/PriceBlock";
import { Tag } from "@/components/ui/Tag";
import { ProductSchematic } from "./ProductSchematic";

export function ProductCard({
  product,
  now,
  className,
  actions,
}: {
  product: ProductListing;
  now: number;
  className?: string;
  /** Controls above the stretched link (compare, quick view). */
  actions?: React.ReactNode;
}) {
  const v = product.variants[0];
  const stock = product.variants.reduce((n, x) => n + x.stock, 0);
  const img = product.media.images[0];

  return (
    <article className={cn("group relative flex flex-col gap-4", className)}>
      <FrameCorners
        className="overflow-hidden bg-graphite"
        cornerClassName="m-2 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {img ? (
          <Image
            src={img.url}
            alt={img.alt}
            width={img.width ?? 1200}
            height={img.height ?? 900}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <ProductSchematic product={{ ...product, mountName: product.mount?.name }} />
        )}
      </FrameCorners>

      <div className="flex flex-1 flex-col gap-3">
        <div>
          <p className="font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
            {product.brand.name}
          </p>
          <h3 className="mt-1 font-sans text-base leading-snug font-medium tracking-normal">
            <Link
              href={`/product/${product.slug}`}
              className="after:absolute after:inset-0 focus-visible:outline-none"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {product.condition === "used" && <Tag dot="amber">Grade {product.usedGrade}</Tag>}
          {product.mount && <Tag>{product.mount.name}</Tag>}
          {product.sensor && <Tag>{sensorLabel[product.sensor]}</Tag>}
          {stock === 0 ? (
            <Tag dot="steel">Sold out</Tag>
          ) : stock <= 2 ? (
            <Tag dot="amber">{stock} left</Tag>
          ) : (
            <Tag dot="focus">In stock</Tag>
          )}
        </div>

        {v && (
          <PriceBlock price={v.price} now={now} priceOnRequest={product.priceOnRequest} className="mt-auto" />
        )}
        {actions && (
          <div className="relative z-10 flex items-center gap-4 border-t border-rule pt-3">{actions}</div>
        )}
      </div>
      {/* keyboard focus ring for the stretched link */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-2 hidden outline-2 outline-bone group-has-[a:focus-visible]:block"
      />
    </article>
  );
}
