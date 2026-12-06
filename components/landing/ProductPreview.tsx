"use client";

import { Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

type ProductPreviewProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export function ProductPreview({ src, alt, width, height }: ProductPreviewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openPreview() {
    dialogRef.current?.showModal();
  }

  function closePreview() {
    dialogRef.current?.close();
  }

  return <>
    <button className="landing-product-shot-trigger" type="button" aria-label={`Expand ${alt}`} onClick={openPreview}>
      <Image className="landing-product-shot" src={src} alt={alt} width={width} height={height} sizes="(max-width: 640px) calc(100vw - 56px), (max-width: 900px) 92vw, 1100px" />
      <span className="landing-product-shot-hint" aria-hidden="true"><Maximize2 size={14}/>View details</span>
    </button>
    <dialog className="landing-product-dialog" ref={dialogRef} onClick={event => {
      if (event.target === event.currentTarget) closePreview();
    }}>
      <div className="landing-product-dialog-panel">
        <div className="landing-product-dialog-header">
          <span>Product preview</span>
          <button type="button" aria-label="Close product preview" onClick={closePreview}><X aria-hidden="true" size={20}/></button>
        </div>
        <div className="landing-product-dialog-scroll">
          <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 640px) 920px, 1200px" priority />
        </div>
      </div>
    </dialog>
  </>;
}
