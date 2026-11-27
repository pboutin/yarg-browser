"use client";

import QRCode from "react-qr-code";

interface Props {
  networkOrigin: string | null;
}

const ShareButton = ({ networkOrigin }: Props) => (
  <div className="card aspect-square items-center justify-center bg-white p-3 text-gray-700">
    {networkOrigin ? (
      <QRCode
        size={256}
        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
        value={networkOrigin}
        viewBox="0 0 256 256"
      />
    ) : (
      <div className="text-center text-sm">No network address found</div>
    )}
  </div>
);

export default ShareButton;
