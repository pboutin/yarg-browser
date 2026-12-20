"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

interface Props {
  children: ReactNode;
  searchIcon?: "left" | "right";
  search: string;
}

const DownloadSearchButton = ({
  children,
  search,
  searchIcon = "right",
}: Props) => {
  const router = useRouter();

  const handleClick = () => {
    router.push(`/download?q=${encodeURIComponent(search)}`);
  };

  const icon = (
    <Search
      className="size-4 shrink-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      aria-hidden
    />
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      className="group inline-flex self-start items-center gap-2 cursor-pointer bg-transparent"
    >
      {searchIcon === "left" ? icon : null}
      {children}
      {searchIcon === "right" ? icon : null}
    </button>
  );
};

export default DownloadSearchButton;
