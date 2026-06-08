"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import type { QrTicket } from "@/lib/types";

interface Props {
  ticket: QrTicket;
  participantName: string;
  packageName: string;
  tourDate: string;
  bookingRef: string;
}

export default function QRDisplay({
  ticket,
  participantName,
  packageName,
  tourDate,
  bookingRef,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showLarge, setShowLarge] = useState(false);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, ticket.qr_token, {
        width: 200,
        margin: 2,
        color: { dark: "#064e3b", light: "#ffffff" },
      });
    }
  }, [ticket.qr_token]);

  return (
    <>
      <div className="border border-gray-200 rounded-xl p-4 text-center">
        <p className="text-sm font-medium text-gray-800 mb-2">
          {participantName}
        </p>
        <canvas
          ref={canvasRef}
          className="mx-auto cursor-pointer"
          onClick={() => setShowLarge(true)}
          width={200}
          height={200}
        />
        <p className="text-xs text-gray-400 mt-2 truncate">
          {ticket.qr_token.slice(0, 16)}...
        </p>
        {ticket.is_scanned ? (
          <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-green-100 text-green-800 rounded-full">
            Scanned
          </span>
        ) : (
          <button
            onClick={() => setShowLarge(true)}
            className="mt-2 text-xs text-emerald-700 hover:underline cursor-pointer"
          >
            Enlarge QR
          </button>
        )}
      </div>

      {showLarge && (
        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() => setShowLarge(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-gray-800 mb-1">
              QR Ticket
            </h3>
            <p className="text-sm text-gray-500 mb-4">{participantName}</p>
            <canvas
              ref={(el) => {
                if (el) {
                  QRCode.toCanvas(el, ticket.qr_token, {
                    width: 320,
                    margin: 2,
                    color: { dark: "#064e3b", light: "#ffffff" },
                  });
                }
              }}
              className="mx-auto"
            />
            <div className="mt-4 text-sm text-gray-700 space-y-1">
              <p>
                <span className="font-medium">Package:</span> {packageName}
              </p>
              <p>
                <span className="font-medium">Date:</span>{" "}
                {new Date(tourDate).toLocaleDateString("en-PH")}
              </p>
              <p>
                <span className="font-medium">Ref:</span> {bookingRef}
              </p>
              <p className="text-xs text-gray-400 break-all mt-2">
                Token: {ticket.qr_token}
              </p>
            </div>
            <button
              onClick={() => setShowLarge(false)}
              className="mt-4 w-full py-2 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200 transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}