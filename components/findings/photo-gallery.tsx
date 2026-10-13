"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

export function PhotoGallery({ title, urls, empty }: { title: string; urls: string[]; empty: string }) {
  const [open, setOpen] = useState<number>();

  return (
    <section className="space-y-2">
      <h3 className="font-semibold">
        {title} <span className="font-normal text-muted-foreground">({urls.length})</span>
      </h3>
      {urls.length === 0 ? (
        <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="grid grid-cols-3 gap-2">
          {urls.map((url, i) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`${title} ${i + 1}`}
                className="block aspect-square w-full overflow-hidden rounded-lg border bg-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`${title} ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={open !== undefined}
        onClose={() => setOpen(undefined)}
        title={open !== undefined ? `${title} ${open + 1} dari ${urls.length}` : title}
        className="max-w-3xl"
      >
        {open !== undefined && (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={urls[open]} alt={`${title} ${open + 1}`} className="max-h-[70vh] w-full rounded-md object-contain" />
            {urls.length > 1 && (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => setOpen((open - 1 + urls.length) % urls.length)}
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setOpen((open + 1) % urls.length)}
                  aria-label="Foto berikutnya"
                >
                  <ChevronRight />
                </Button>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </section>
  );
}
