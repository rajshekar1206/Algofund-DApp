import { Link } from "react-router-dom";
import { ThemeToggle } from "@/components/theme-toggle";
import { WalletConnectButton } from "@/components/wallet-connect-button";

export function BrandHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-extrabold">A</span>
          <span className="text-lg font-semibold tracking-tight">AlgoFund</span>
        </Link>
        <div className="flex items-center gap-2">
          <WalletConnectButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
