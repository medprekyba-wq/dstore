import { formatPrice } from "@/utils/formatePrice";
import Image from "next/image";
import Link from "next/link";

export interface ProductSearchHit {
  id: string;
  url: string;
  name: string;
  imageURL: string;
  price: number;
  discountedPrice: number | null;
}

interface SingleProductResultProps {
  hit: ProductSearchHit;
  setSearchModalOpen: (open: boolean) => void;
}

export default function SingleProductResult({
  hit,
  setSearchModalOpen,
}: SingleProductResultProps) {
  return (
    <div className="w-full p-2 mb-2 bg-white result-template group rounded-xl hover:bg-gray-2">
      <Link
        onClick={() => setSearchModalOpen(false)}
        className="flex items-center"
        href={hit.url}
      >
        {hit.imageURL && (
          <div className="relative overflow-hidden flex items-center justify-center rounded-lg border border-gray-3 bg-gray-2 w-[110px] h-[84px]">
            <Image
              src={hit.imageURL}
              alt={hit.name}
              className="object-cover"
              fill
              style={{ objectFit: 'cover' }}
            />
          </div>
        )}
        <div className="w-full ml-3">
          <h4 className="mb-2 text-base font-semibold duration-300 text-dark sm:text-lg">
            {hit.name}
          </h4>
          <div className="flex items-center gap-2">
            <span className="text-dark">
              {formatPrice(hit.discountedPrice ?? hit.price)}
            </span>
            {hit.discountedPrice !== null && (
              <span className="line-through text-dark-4">
                {formatPrice(hit.price)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
