import DownloadScreen from "@/screens/download";

type RawSearchParams = Promise<{ q?: string | string[] }>;

interface Props {
  searchParams: RawSearchParams;
}

const Download = async ({ searchParams }: Props) => {
  const { q } = await searchParams;
  const initialQuery = typeof q === "string" ? q : "";
  // Keyed so that navigating to a new `q` (e.g. from DownloadSearchButton while
  // already on this page) remounts the screen, resetting its input and re-running the search.
  return <DownloadScreen key={initialQuery} initialQuery={initialQuery} />;
};

export default Download;
