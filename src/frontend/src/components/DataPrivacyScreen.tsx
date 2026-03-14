import { X } from "lucide-react";
import { Button } from "./ui/button";

interface DataPrivacyScreenProps {
  onClose: () => void;
}

export function DataPrivacyScreen({ onClose }: DataPrivacyScreenProps) {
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
            data-ocid="data_privacy.close_button"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold tracking-tight mb-8">
          Data &amp; Privacy
        </h1>

        {/* Section 1 */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Your Data is Yours</h2>
          <p className="text-base leading-relaxed text-foreground">
            Empathy Buddy is built on the Internet Computer (ICP), a
            decentralized blockchain network. There is no central server that
            stores your data. Instead, your information is distributed across
            independent nodes, making it resistant to breaches and single points
            of failure.
          </p>
        </section>

        {/* Section 2 */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Built for Privacy</h2>
          <p className="text-base leading-relaxed text-foreground">
            Your identity on Empathy Buddy is anonymous by design. No names, no
            visible profiles, no tracking. You sign in through Internet
            Identity, which never shares personal information with the app. Your
            voice recordings are stored only for you — expressions you listen to
            from others are never saved to your account.
          </p>
        </section>

        {/* Section 3 */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">
            European Data Protection
          </h2>
          <p className="text-base leading-relaxed text-foreground">
            ICP operates a European subnet where all nodes are located within
            the EU. Your data is processed and stored under European
            jurisdiction, aligned with GDPR requirements. Unlike traditional
            blockchains where all data is public, your data on ICP is private
            and encrypted.
          </p>
        </section>

        {/* Section 4 */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Your Rights</h2>
          <p className="text-base leading-relaxed text-foreground">
            You have full control over your data. You can delete your entire
            account and all associated data at any time from your Profile. This
            permanently removes your expressions, responses, and preferences —
            exercising your right to erasure under GDPR.
          </p>
        </section>

        {/* Section 5 */}
        <section className="mb-10">
          <h2 className="text-xl font-semibold mb-4">AI Moderation</h2>
          <p className="text-base leading-relaxed text-foreground">
            To keep this space safe, expressions and responses may be reviewed
            by AI moderation. This process checks for harmful content only — it
            does not store, analyze, or share your recordings beyond the safety
            check.
          </p>
        </section>
      </div>
    </div>
  );
}
