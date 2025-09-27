import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { CampaignSkeleton } from "@/components/CampaignSkeleton";
import { formatAlgos } from "@/lib/format";
import type { Campaign, CampaignListResponse } from "@shared/api";

export default function Index() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/campaigns");
      const data = (await res.json()) as CampaignListResponse;
      setCampaigns(data.campaigns);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const totalRaised = useMemo(
    () => campaigns.reduce((s, c) => s + c.raisedAlgos, 0),
    [campaigns],
  );

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-2 items-center">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Decentralized Crowdfunding on Algorand
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Create, fund, and launch ideas using secure PyTEAL smart contracts.
            Connect your Pera/MyAlgo wallet to get started.
          </p>
          <div className="flex flex-wrap gap-3">
            <CreateCampaignDialog onCreated={load} />
            <Button variant="outline" onClick={load} disabled={loading}>
              Refresh
            </Button>
          </div>
          <dl className="grid grid-cols-2 gap-4 pt-4">
            <div>
              <dt className="text-sm text-muted-foreground">Active Campaigns</dt>
              <dd className="text-2xl font-semibold">{campaigns.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Total Raised</dt>
              <dd className="text-2xl font-semibold">{formatAlgos(totalRaised)}</dd>
            </div>
          </dl>
        </div>
        <div className="relative">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <p className="font-medium">How it works</p>
            <ol className="mt-3 list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
              <li>Create a campaign with goal and deadline</li>
              <li>Backers donate via grouped transactions</li>
              <li>Creator withdraws when goal is reached</li>
              <li>Optional refunds after deadline if goal not met</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">Explore Campaigns</h2>
        {loading ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <li key={i}><CampaignSkeleton /></li>
            ))}
          </ul>
        ) : campaigns.length === 0 ? (
          <p className="text-muted-foreground">No campaigns yet. Be the first to create one.</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((c) => (
              <li key={c.id} className="rounded-xl border bg-card p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold leading-tight">{c.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{c.description}</p>
                  </div>
                  <span className="text-xs rounded-full px-2 py-1 border bg-accent text-accent-foreground">
                    {c.status}
                  </span>
                </div>
                <div className="mt-4 space-y-2">
                  <Progress value={Math.min(100, (c.raisedAlgos / c.goalAlgos) * 100)} />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{formatAlgos(c.raisedAlgos)} / {formatAlgos(c.goalAlgos)}</span>
                    <span>by {new Date(c.deadline).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <DonateButton id={c.id} onDone={load} />
                  <Button variant="outline" className="ml-auto">Details</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function CreateCampaignDialog({ onCreated }: { onCreated?: () => void }) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    creator: "",
    title: "",
    description: "",
    goalAlgos: 10,
    deadline: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().slice(0, 10),
  });

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, goalAlgos: Number(form.goalAlgos), deadline: new Date(form.deadline).toISOString() }),
      });
      if (!res.ok) throw new Error("Failed");
      onCreated?.();
      setOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg">Create Campaign</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Campaign</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-2">
            <Label>Creator Address</Label>
            <Input placeholder="Your Algorand address" value={form.creator} onChange={(e) => setForm((f) => ({ ...f, creator: e.target.value }))} />
          </div>
          <div className="grid gap-2">
            <Label>Title</Label>
            <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
          </div>
          <div className="grid gap-2">
            <Label>Description</Label>
            <Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Goal (ALGOs)</Label>
              <Input type="number" value={form.goalAlgos} onChange={(e) => setForm((f) => ({ ...f, goalAlgos: Number(e.target.value) }))} />
            </div>
            <div className="grid gap-2">
              <Label>Deadline</Label>
              <Input type="date" value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={submit} disabled={submitting}>Create</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DonateButton({ id, onDone }: { id: string; onDone?: () => void }) {
  const [amount, setAmount] = useState(1);
  const [loading, setLoading] = useState(false);

  const donate = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/campaigns/${id}/donate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ donor: "anonymous", amountAlgos: amount }),
      });
      if (!res.ok) throw new Error("Failed");
      onDone?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Input
        type="number"
        className="w-28"
        min={0.1}
        step={0.1}
        value={amount}
        onChange={(e) => setAmount(Number(e.target.value))}
      />
      <Button onClick={donate} disabled={loading}>Donate</Button>
    </div>
  );
}
