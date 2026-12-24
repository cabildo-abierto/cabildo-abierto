"use client";

import type {CSSProperties} from "react";
import {cn} from "@/lib/utils";

export function ExperienceParticles() {
    const count = 14;
    return <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden")}>
        {Array.from({length: count}, (_, particle) => <i key={particle}
            className={cn("experience-particle absolute rounded-full bg-amber-400 size-1.5")}
            style={{left: `${10 + particle * 80 / (count - 1)}%`, top: "75%",
                "--particle-delay": `${particle * 65}ms`,
                "--particle-x": `${(particle % 2 ? 1 : -1) * (8 + particle * 3)}px`,
                "--particle-y": "-90px"} as CSSProperties}/>)}
    </div>;
}
