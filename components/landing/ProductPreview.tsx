import Image from "next/image";

type ProductPreviewProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export function ProductPreview({ src, alt, width, height }: ProductPreviewProps) {
  return <Image className="landing-product-shot" src={src} alt={alt} width={width} height={height} sizes="(max-width: 640px) calc(100vw - 56px), (max-width: 900px) 92vw, 1100px" />;
}
