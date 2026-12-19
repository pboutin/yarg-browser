"use client";

import Link from "next/link";
import LiveScoresToggle from "@/components/live-scores-toggle/index";
import ActivePlayerSelector from "@/components/active-player-selector/index";
import ScanSongsButton from "@/components/scan-songs-button";
import ShareButton from "@/components/share-button";
import { useState } from "react";
import { Player } from "@/types";
import { Download, Library, Menu, X } from "lucide-react";
import classNames from "classnames";

interface Props {
  players: Player[];
  activePlayerId: string | undefined;
  networkOrigin: string | null;
}

const MainNav = ({ players, activePlayerId, networkOrigin }: Props) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div
        aria-hidden
        onClick={() => setIsOpen(false)}
        className={classNames(
          "fixed inset-0 z-90 bg-black/50 transition-opacity duration-300 ease-out",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <div className="main-nav pointer-events-none fixed bottom-4 right-4 z-100 flex flex-col items-end gap-3">
        <nav
          className={classNames(
            "flex w-[28rem] origin-bottom-right flex-col gap-4 rounded-box border-4 border-layout-dark bg-background p-5 text-white shadow-xl transition-[opacity,scale,translate,visibility] duration-300 ease-out",
            isOpen
              ? "pointer-events-auto visible scale-100 opacity-100"
              : "invisible translate-y-4 scale-95 opacity-0",
          )}
        >
          <div className="text-xl font-extrabold uppercase text-primary">
            YARG Browser
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Link
              href="/"
              className="card aspect-square items-center justify-center gap-2 bg-base-200 text-lg font-semibold transition-colors hover:bg-base-300"
              onClick={() => setIsOpen(false)}
            >
              <Library className="h-12 w-12 text-primary" />
              Library
            </Link>
            <Link
              href="/download"
              className="card aspect-square items-center justify-center gap-2 bg-base-200 text-lg font-semibold transition-colors hover:bg-base-300"
              onClick={() => setIsOpen(false)}
            >
              <Download className="h-12 w-12 text-primary" />
              Download
            </Link>
            <ShareButton networkOrigin={networkOrigin} />
          </div>

          <div className="flex items-stretch">
            <div className="flex-1">
              <ActivePlayerSelector
                players={players}
                activePlayerId={activePlayerId}
                openUp
              />
            </div>
            <div className="divider divider-horizontal mx-0" />
            <div className="flex flex-1 items-center">
              <LiveScoresToggle />
            </div>
          </div>

          <ScanSongsButton className="btn btn-primary w-full" />
        </nav>

        <button
          type="button"
          className="btn btn-circle btn-primary btn-lg main-nav-fab pointer-events-auto shadow-lg"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          <span
            className={classNames(
              "transition-transform duration-300 ease-out",
              isOpen && "rotate-90",
            )}
          >
            {isOpen ? <X /> : <Menu />}
          </span>
        </button>
      </div>
    </>
  );
};

export default MainNav;
