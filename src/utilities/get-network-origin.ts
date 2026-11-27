import { networkInterfaces } from "node:os";

const findLanAddress = (): string | null => {
  for (const addresses of Object.values(networkInterfaces())) {
    const address = addresses?.find(
      (info) => info.family === "IPv4" && !info.internal,
    );
    if (address) return address.address;
  }

  return null;
};

export const getNetworkOrigin = (hostHeader: string | null): string | null => {
  const address = findLanAddress();
  if (!address) return null;

  const port = hostHeader?.split(":")[1];

  return `http://${address}${port ? `:${port}` : ""}`;
};
