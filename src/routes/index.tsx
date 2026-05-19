import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/Hero";
import { Marquee, MarqueeQuote } from "@/components/Marquee";
import { Collections } from "@/components/Collections";
import { FeaturedProducts } from "@/components/ProductCard";
import { CraftStory } from "@/components/CraftStory";
import { VideoShowcase } from "@/components/VideoShowcase";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <>
      <Hero />
      <Marquee />
      <FeaturedProducts />
      <Collections />
      <CraftStory />
      <MarqueeQuote />
      <VideoShowcase />
    </>
  );
}
