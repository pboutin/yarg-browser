"use client";

import SongInfos from "@/components/song-infos";
import { CompleteScore, Difficulty, Instrument, Song } from "@/types";
import { useMemo, useState } from "react";
import ScoresHistory from "@/screens/song/scores-history";
import ScoresCharts from "@/screens/song/scores-charts";
import Instruments from "@/components/instruments";
import { useRouter } from "next/navigation";
import Difficulties from "@/components/difficulties";
import ScreenLayout from "@/components/screen-layout";

interface Props {
  song: Song;
  scores: CompleteScore[];
  playedInstruments: Instrument[];
  playedDifficulties: Difficulty[];
  activeInstrument: Instrument;
  activeDifficulty: Difficulty;
}

const SongScreen = ({
  song,
  scores,
  playedInstruments,
  playedDifficulties,
  activeInstrument,
  activeDifficulty,
}: Props) => {
  const router = useRouter();
  const [hoveredScoreId, setHoveredScoreId] = useState<string | null>(null);

  const bestScore = useMemo(() => {
    return scores.reduce((best, score) => {
      return score.score > best.score ? score : best;
    }, scores[0]);
  }, [scores]);

  const handleInstrumentClick = (instrument: Instrument) => {
    router.push(`/song/${song.id}?instrument=${instrument}`);
  };

  const handleDifficultyClick = (difficulty: Difficulty) => {
    router.push(
      `/song/${song.id}?instrument=${activeInstrument}&difficulty=${difficulty}`,
    );
  };

  return (
    <ScreenLayout
      sidePanel={
        <div className="flex flex-col gap-4">
          <div className="text-gray-400 font-semibold text-sm mt-2 -mb-2">
            PLAYED ON
          </div>
          <Instruments
            instruments={playedInstruments}
            active={activeInstrument}
            onClick={handleInstrumentClick}
          />

          <Difficulties
            difficulties={playedDifficulties}
            active={activeDifficulty}
            onClick={handleDifficultyClick}
          />

          <SongInfos song={song} />
        </div>
      }
    >
      <ScoresHistory
        scores={scores}
        bestScore={bestScore}
        hoveredScoreId={hoveredScoreId}
        onScoreHover={setHoveredScoreId}
      />
      <ScoresCharts
        scores={scores}
        hoveredScoreId={hoveredScoreId}
        onScoreHover={setHoveredScoreId}
      />
    </ScreenLayout>
  );
};

export default SongScreen;
