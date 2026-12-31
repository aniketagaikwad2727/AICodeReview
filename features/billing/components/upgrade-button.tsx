
"use client";

import { useRouter } from "next/navigation";
import Script from "next/script";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { statusButtonClass } from "@/features/dashboard/lib/status-style";
import { startProSubscription } from "@/lib/billing";

type RazorpayResponse = {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
};

type RazorpayCheckout = new (
  options: Record<string, unknown>
) => {
  open: () => void;
  on: (event: string, callback: (response: unknown) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: RazorpayCheckout;
  }
}

const RAZORPAY_SCRIPT_URL =
  "https://checkout.razorpay.com/v1/checkout.js";

export function UpgradeButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  async function handleUpgrade() {
    const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

    if (!key) {
      toast.error("Razorpay is not configured.");
      return;
    }

    if (!scriptLoaded || !window.Razorpay) {
      toast.error("Razorpay Checkout is still loading.");
      return;
    }

    setLoading(true);

    try {
      const { subscriptionId } = await startProSubscription();

      const checkout = new window.Razorpay({
        key,
        subscription_id: subscriptionId,
        name: "Chai Code Reviewer",
        description: "Pro plan - Unlimited AI reviews",

        handler: (response: RazorpayResponse) => {
          toast.success("Payment completed. Verifying subscription...");
          router.refresh();
        },

        modal: {
          ondismiss: () => {
            toast.info("Payment window closed.");
          },
        },

        theme: {
          color: "#16a34a",
        },
      });

      checkout.open();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not start checkout."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Script
        src={RAZORPAY_SCRIPT_URL}
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
        onError={() => toast.error("Could not load Razorpay Checkout.")}
      />

      <Button
        onClick={handleUpgrade}
        disabled={loading || !scriptLoaded}
        className={cn(statusButtonClass.success)}
      >
        {loading
          ? "Opening checkout..."
          : !scriptLoaded
            ? "Loading payment..."
            : "Upgrade to Pro"}
      </Button>
    </>
  );
}
