import DownloadScreen from "@/screens/download";

type RawSearchParams = Promise<{ q?: string | string[] }>;

interface Props {
  searchParams: RawSearchParams;
}

const Download = async ({ searchParams }: Props) => {
  const { q } = await searchParams;
  return <DownloadScreen initialQuery={typeof q === "string" ? q : ""} />;
};

export default Download;
