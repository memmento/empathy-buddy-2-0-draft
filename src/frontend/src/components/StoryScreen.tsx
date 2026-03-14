import { X } from "lucide-react";
import { Button } from "./ui/button";

interface StoryScreenProps {
  onClose: () => void;
}

export function StoryScreen({ onClose }: StoryScreenProps) {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-y-auto">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Close button */}
        <div className="flex justify-end mb-6">
          <Button
            onClick={onClose}
            variant="ghost"
            size="icon"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold tracking-tight mb-8">Our Story</h1>

        {/* Intro section */}
        <p className="text-base leading-relaxed text-foreground mb-10">
          My name is Márton Kabai — I'm a designer, artist, and educator.
          Originally from Hungary, now based in the Netherlands. A few years
          ago, I discovered Nonviolent Communication, and with it, the
          transformative power of empathy — both being heard and truly hearing
          someone else. I experienced how a few minutes of genuine listening can
          shift something deep inside. Not fixing, not advising — just being
          present with what's alive in another person. I built Empathy Buddy
          because I believe this experience shouldn't be rare. Anyone, anywhere
          in the world, should be able to share what's on their heart and know
          that someone is listening.
        </p>

        {/* How it works */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">How it works</h2>
          <p className="text-base leading-relaxed text-foreground">
            You record a voice expression — whatever feelings and needs are
            present for you right now. The platform matches you anonymously with
            a listener somewhere in the world. You never know who will hear you,
            or where they are. That's part of the beauty — empathy without
            judgment, without identity, without expectation. As a listener, you
            can respond in three ways: with silent presence (simply
            acknowledging I heard you), with a reflection (mirroring back what
            you heard), or with needs guessing (sensing what needs might be
            alive beneath the feelings). Each of these is a gift.
          </p>
        </section>

        {/* Where we are */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Where we are</h2>
          <p className="text-base leading-relaxed text-foreground">
            Empathy Buddy is in its early stages — being built with care, one
            step at a time. The design is still evolving, but the heart of it is
            already beating. Every expression shared, every response given, adds
            life to this space. I'm building this in my free time because it
            matters to me. If this platform has given you something — a moment
            of being heard, a sense of connection — and you're able to
            contribute, your support helps keep this space alive. Even a small
            amount makes a difference. Thank you for being here. I hope you find
            empathy in this space. — Márton
          </p>
        </section>
      </div>
    </div>
  );
}
