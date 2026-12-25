"use client";
import { useEffect, useState } from "react";
import { Habre } from "@/components/art/Animals";
import { resumeFor } from "@/lib/outbox";
import { Player, type PlayerProps } from "./Player";
/** Looks for unsent answers on this device before starting, so a child carries on where they stopped. */
export function Play({ offline = false, ...props }: PlayerProps & { offline?: boolean }) {
  const [activity, setActivity] = useState<PlayerProps["activity"] | null>(null);
  useEffect(() => {
    let here = true;
    resumeFor(props.studentId, props.activity, offline).catch(() => props.activity.resume).then((resume) => { if (here) setActivity((a) => a ?? { ...props.activity, resume }); });
    return () => { here = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return activity ? <Player {...props} activity={activity} /> : <div className="grid min-h-dvh place-items-center"><Habre className="w-36 animate-float" /></div>;
}
