import { Hero } from "@/components/sections/Hero";
import { Plans } from "@/components/sections/Plans";
import { Proof } from "@/components/sections/Proof";
import { Work } from "@/components/sections/Work";
import { WhatIDo } from "@/components/sections/WhatIDo";
import { HowIWork } from "@/components/sections/HowIWork";
import { PlayInvite } from "@/components/sections/PlayInvite";

export default function Home() {
  return (
    <>
      <Hero />
      <Plans />
      <Proof />
      <Work />
      <WhatIDo />
      <HowIWork />
      <PlayInvite />
    </>
  );
}
