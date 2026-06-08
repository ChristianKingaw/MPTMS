"use client";

import { useState } from "react";
import api from "@/lib/api";

interface Props {
  bookingId: number;
  amount: number;
  onPaid: () => void;
}

export default function PaymentSection({ bookingId, amount, onPaid }: Props) {
  const [method, setMethod] = useState<"gcash" | "card" | "paymaya" | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleCheckout = async () => {
    if (!method) return;
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await api.post("/tourist/payment/checkout", {
        booking_id: bookingId,
        payment_method: method,
      });

      if (method === "gcash" && res.data.redirect_url) {
        setMessage(
          `Redirecting to GCash checkout... If not redirected, <a href="${res.data.redirect_url}" target="_blank" class="underline">click here</a>.`
        );
        setTimeout(() => {
          window.open(res.data.redirect_url, "_blank");
        }, 500);
      } else if (res.data.client_key && res.data.payment_intent_id) {
        setMessage(
          `Payment intent created (${method}). Complete payment with PayMongo SDK. Payment Intent: ${res.data.payment_intent_id}`
        );
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Payment failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatePaid = async () => {
    setLoading(true);
    setError("");
    try {
      await api.post(`/tourist/payment/attach`, {
        payment_intent_id: `pi_sim_${bookingId}`,
        payment_method_id: `pm_sim_${bookingId}`,
        booking_id: bookingId,
      });
      onPaid();
      setMessage("Payment successful!");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <h3 className="font-bold text-gray-800 mb-1">Payment</h3>
      <p className="text-sm text-gray-500 mb-4">
        Amount:{" "}
        <span className="font-bold text-emerald-700">
          &#8369;{amount.toFixed(2)}
        </span>
      </p>

      {error && (
        <div className="mb-3 p-2 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}
      {message && (
        <div
          className="mb-3 p-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm"
          dangerouslySetInnerHTML={{ __html: message }}
        />
      )}

      <div className="space-y-2 mb-4">
        {(["gcash", "card", "paymaya"] as const).map((m) => (
          <label
            key={m}
            className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition ${
              method === m
                ? "border-emerald-500 bg-emerald-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <input
              type="radio"
              name="payment_method"
              value={m}
              checked={method === m}
              onChange={() => setMethod(m)}
              className="accent-emerald-600"
            />
            <span className="font-medium text-gray-700 capitalize">{m}</span>
          </label>
        ))}
      </div>

      <button
        onClick={handleCheckout}
        disabled={!method || loading}
        className="w-full py-2.5 bg-emerald-700 text-white rounded-lg font-medium hover:bg-emerald-800 disabled:opacity-50 transition cursor-pointer"
      >
        {loading ? "Processing..." : `Pay with ${method || "..."}`}
      </button>

      <div className="mt-4 pt-4 border-t">
        <p className="text-xs text-gray-400 mb-2">
          Demo: Simulate successful payment (dev only):
        </p>
        <button
          onClick={handleSimulatePaid}
          disabled={loading}
          className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition cursor-pointer"
        >
          Mark as Paid (Demo)
        </button>
      </div>
    </div>
  );
}