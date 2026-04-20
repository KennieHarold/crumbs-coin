"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function BillQR({ billId, code }: { billId: string; code: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    const full = `${window.location.origin}/bill/${billId}`;
    setUrl(full);
    QRCode.toDataURL(full, {
      margin: 1,
      width: 320,
      color: { dark: "#241409", light: "#fbf8f3" },
    }).then(setDataUrl);
  }, [billId]);

  return (
    <div className="text-center">
      <div className="inline-block rounded-2xl bg-white p-5 border border-espresso-800/10 shadow-sm">
        {dataUrl ? (
          <img src={dataUrl} alt="Bill QR code" className="w-64 h-64" />
        ) : (
          <div className="w-64 h-64 animate-pulse bg-cream-100 rounded-lg" />
        )}
      </div>
      <p className="mt-3 font-mono tracking-wider text-espresso-900">#{code}</p>
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-espresso-700/60 hover:text-terracotta-600 break-all"
        >
          {url}
        </a>
      )}
    </div>
  );
}
