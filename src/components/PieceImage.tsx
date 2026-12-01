import Image from "next/image";
import {
  AnkletArt,
  BanglesArt,
  ChainArt,
  JimikkiArt,
  MogappuArt,
  NecklaceArt,
  PendantArt,
  RingArt,
  StudArt,
} from "@/components/icons";
import type { Piece } from "@/config/catalogue";

const artMap = {
  necklace: NecklaceArt,
  bangles: BanglesArt,
  jimikki: JimikkiArt,
  ring: RingArt,
  chain: ChainArt,
  pendant: PendantArt,
  stud: StudArt,
  anklet: AnkletArt,
  mogappu: MogappuArt,
} as const;

/** A piece's photo, or — until a photo is added — its illustrated motif on wine velvet. */
export default function PieceImage({
  piece,
  sizes,
  priority,
  className = "",
}: {
  piece: Piece;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const Art = artMap[piece.art];
  const silver = piece.metal === "Silver";
  return (
    <div
      className={`relative overflow-hidden ${
        silver
          ? "bg-[radial-gradient(ellipse_at_50%_35%,#3a3436_0%,#151213_75%)]"
          : "bg-[radial-gradient(ellipse_at_50%_35%,#6e1b2e_0%,#3d0d19_72%)]"
      } ${className}`}
    >
      {piece.image ? (
        <Image
          src={piece.image}
          alt={piece.name}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={/^(\/api\/uploads\/|https:)/.test(piece.image)}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      ) : (
        <>
          <span aria-hidden className="lattice-dark absolute inset-0" />
          <span aria-hidden className="absolute inset-[8px] border border-gold/25" />
          <span className="absolute inset-0 flex items-center justify-center">
            <Art
              className={`h-[48%] w-[48%] transition-transform duration-700 ease-out group-hover:scale-110 ${
                silver ? "text-[#e6e3de]" : "text-gold-bright"
              }`}
            />
          </span>
        </>
      )}
    </div>
  );
}
