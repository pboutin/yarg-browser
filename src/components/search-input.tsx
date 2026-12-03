import { ChangeEvent } from "react";
import { Search } from "lucide-react";
import classNames from "classnames";

interface Props {
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
}

const SearchInput = ({
  value,
  onChange,
  placeholder = "Search…",
  className,
}: Props) => {
  return (
    <label
      className={classNames(
        "input input-md w-full min-w-0 gap-3 border-0 bg-white text-neutral-900 shadow-lg shadow-black/40 focus-within:ring-4 focus-within:ring-white/30",
        className,
      )}
    >
      <Search className="size-4 shrink-0 text-neutral-500" aria-hidden />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        className="grow min-w-0 bg-transparent text-lg font-bold text-neutral-900 placeholder:text-neutral-500"
        onChange={onChange}
      />
    </label>
  );
};

export default SearchInput;
