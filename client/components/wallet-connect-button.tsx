import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function WalletConnectButton() {
  const [address, setAddress] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [instance, setInstance] = useState<any>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const mod = await import("@perawallet/connect");
        const PeraWalletConnect = (mod as any).PeraWalletConnect ?? (mod as any).default;
        const pera = new PeraWalletConnect();
        setInstance(pera);
        const accounts: string[] = await pera.reconnectSession();
        if (mounted && accounts?.length) setAddress(accounts[0]);
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setReady(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  let peraSingleton: any = null as any;

  const connectPera = async () => {
    try {
      const mod = await import("@perawallet/connect");
      const PeraWalletConnect = (mod as any).PeraWalletConnect ?? (mod as any).default;
      peraSingleton = peraSingleton || new PeraWalletConnect();
      setInstance(peraSingleton);
      const accounts: string[] = await peraSingleton.connect();
      if (!accounts?.length) throw new Error("No Pera account selected");
      setAddress(accounts[0]);
      toast.success("Pera connected");
      peraSingleton.connector?.on?.("disconnect", () => {
        setAddress(null);
        toast("Pera disconnected");
      });
    } catch (e: any) {
      const type = e?.data?.type || e?.type;
      if (type === "CONNECT_MODAL_CLOSED") {
        toast("Pera connect cancelled");
        return;
      }
      console.error(e);
      if (window.self !== window.top) {
        toast.error("Pera modal may be blocked in iframe. Click Open Preview and try again.");
      } else {
        toast.error(e?.message || "Failed to open Pera Wallet");
      }
    }
  };

  const disconnect = async () => {
    if (instance && typeof instance.disconnect === "function") {
      try { await instance.disconnect(); } catch {}
    }
    setAddress(null);
    toast("Disconnected");
  };

  if (!ready) {
    return (
      <Button variant="outline" disabled>
        Connecting...
      </Button>
    );
  }

  return address ? (
    <Button variant="secondary" onClick={disconnect} title={address}>
      {address.slice(0, 6)}...{address.slice(-4)}
    </Button>
  ) : (
    <Button onClick={connectPera}>Connect Pera</Button>
  );
}
