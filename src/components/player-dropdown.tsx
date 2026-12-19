"use client";

import { Player } from "@/types";

interface Props {
  players: Player[];
  selectedPlayerId?: string;
  onChange: (playerId: string) => void;
  openUp?: boolean;
}

const PlayerDropdown = ({
  players,
  selectedPlayerId,
  onChange,
  openUp,
}: Props) => {
  const selectedPlayer = players.find((p) => p.id === selectedPlayerId);

  const handleSelect = (playerId: string) => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    onChange(playerId);
  };

  return (
    <div className="flex h-10 items-center justify-between gap-3 px-3">
      <span className="text-sm font-semibold text-gray-400">Player</span>
      <div className={`dropdown dropdown-end ${openUp ? "dropdown-top" : ""}`}>
        <div
          tabIndex={0}
          role="button"
          className="btn btn-ghost gap-2 px-3 -mr-3 whitespace-nowrap"
        >
          <span className="font-semibold text-primary">
            {selectedPlayer?.name ?? "Select Player"}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 fill-current opacity-70"
            viewBox="0 0 20 20"
          >
            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
          </svg>
        </div>
        <ul
          tabIndex={-1}
          className="dropdown-content menu bg-base-200 rounded-box z-50 mt-2 w-56 p-2 shadow-lg"
        >
          {players.length === 0 ? (
            <li className="px-2 py-1 text-sm text-gray-400">
              No players found
            </li>
          ) : (
            players.map((player) => {
              const isSelected = player.id === selectedPlayerId;
              return (
                <li key={player.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(player.id)}
                    className={`flex justify-between items-center ${
                      isSelected ? "active font-bold" : ""
                    }`}
                  >
                    <span>{player.name || player.id}</span>
                    {isSelected && <span>✓</span>}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
};

export default PlayerDropdown;
