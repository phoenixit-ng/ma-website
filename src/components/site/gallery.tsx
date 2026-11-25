"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog } from "radix-ui";
import { ArrowLeftIcon, ArrowRightIcon, XIcon } from "@phosphor-icons/react";
import { getPhoto, Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/motion/reveal";

const control =
  "grid size-12 place-items-center rounded-full bg-white/90 text-ink shadow-md transition-transform duration-150 ease-soft hover:bg-white active:scale-[0.95]";

/** A wall of photos. Each opens in a dialog; arrow keys move between photos and Escape closes it. */
export function Gallery({ stems }: { stems: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  // Radix returns focus to a single trigger; with many photo buttons we track the opener ourselves.
  const opener = useRef<HTMLButtonElement | null>(null);
  const count = stems.length;
  const move = (step: number) => setOpen((current) => (current === null ? current : (current + step + count) % count));

  useEffect(() => {
    if (open === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open === null, count]);

  const current = open === null ? null : getPhoto(stems[open]);

  return (
    <Dialog.Root open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
      <ul className="columns-2 gap-4 md:columns-3 lg:gap-6">
        {stems.map((stem, index) => {
          const photo = getPhoto(stem);
          return (
            <Reveal as="li" key={stem} order={index % 3} className="mb-4 break-inside-avoid lg:mb-6">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`View photo: ${photo.alt}`}
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setOpen(index);
                }}
                className="group/shot block w-full overflow-hidden rounded-2xl shadow-md"
              >
                <Photo
                  stem={stem}
                  alt=""
                  sizes="(min-width: 768px) 32vw, 46vw"
                  imgClassName="h-auto w-full transition-transform duration-700 ease-soft group-hover/shot:scale-[1.04]"
                />
              </button>
            </Reveal>
          );
        })}
      </ul>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-(--z-overlay) bg-[rgba(0,20,50,0.9)] transition-opacity duration-200 starting:opacity-0" />
        <Dialog.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
          }}
          className="fixed inset-0 z-(--z-overlay) flex flex-col items-center justify-center gap-4 p-4 transition-opacity duration-200 starting:opacity-0"
        >
          <Dialog.Title className="sr-only">Photo viewer</Dialog.Title>
          {current ? (
            <>
              <img
                key={current.stem}
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                className="max-h-[78dvh] w-auto max-w-full rounded-xl object-contain"
              />
              <p data-lightbox-caption aria-live="polite" className="max-w-[60ch] text-center text-white">
                {current.alt}
                <span className="ml-3 text-blue-200">
                  {(open ?? 0) + 1} of {count}
                </span>
              </p>
            </>
          ) : null}
          <div className="flex gap-3">
            <button type="button" aria-label="Previous photo" onClick={() => move(-1)} className={control}>
              <ArrowLeftIcon aria-hidden size={20} weight="bold" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => move(1)} className={control}>
              <ArrowRightIcon aria-hidden size={20} weight="bold" />
            </button>
            <Dialog.Close aria-label="Close photo viewer" className={control}>
              <XIcon aria-hidden size={20} weight="bold" />
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
