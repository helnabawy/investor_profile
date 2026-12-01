import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/marketing/legal";

export const metadata: Metadata = {
  title: "Terms of service · OnRoad",
  description: "The agreement between OnRoad and the agents who use it.",
  icons: { icon: "/logo-mark.svg" },
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      intro="These terms are the agreement between OnRoad and you, the agent or agency using it. By creating a site you accept them."
      sections={[
        ["The service", <>
          <p>OnRoad provides a property website, an AI concierge that answers visitor questions from your content, a dashboard, and lead capture. We may improve or change features over time; we will not remove a core feature you pay for without notice.</p>
        </>],
        ["Your account", <>
          <p>Keep your password private and tell us promptly if you think someone else has used your account. You are responsible for what happens under your account.</p>
        </>],
        ["Your content and listings", <>
          <p>You own the content you add. You give us permission to host, display and process it to run your site and concierge.</p>
          <p>You are responsible for the accuracy of your listings and for advertising them lawfully, including any licence, permit or advertising number your regulator requires (for example from RERA or the Dubai Land Department). Only upload photos and material you have the right to use.</p>
        </>],
        ["The AI concierge", <>
          <p>The concierge answers from the projects, FAQ and notes you provide, but AI can still make mistakes. Its replies are general information, not financial, legal or investment advice, and they do not create an offer or contract. Review your content and your conversations regularly.</p>
        </>],
        ["Visitors' data", <>
          <p>Enquiries and conversations from your site belong to you. Use them only to respond to the person and in line with the law, and honour requests to stop contacting them. Our <Link className="a-link" href="/privacy">privacy policy</Link> explains how we handle this data for you.</p>
        </>],
        ["Plans and payment", <>
          <p>The Free plan has the limits shown on our pricing. Paid plans are billed in advance for each period as agreed with you, and renew until cancelled. If a payment is missed, your site moves to the Free plan limits; your content is kept.</p>
        </>],
        ["Acceptable use", <>
          <p>Do not use OnRoad for false or misleading listings, spam, unlawful content, or to attack or overload the service or other people&apos;s sites.</p>
        </>],
        ["Ending the service", <>
          <p>You can stop using OnRoad at any time. We may suspend a site that breaks these terms, after notice where reasonable. When an account closes we delete its data as described in the privacy policy.</p>
        </>],
        ["Liability", <>
          <p>We work to keep OnRoad available and correct, but provide it &quot;as is&quot;. To the extent the law allows, we are not liable for indirect losses such as lost deals or profits, and our total liability is limited to the fees you paid us in the 12 months before the claim.</p>
        </>],
        ["Law", <>
          <p>These terms are governed by the laws of the United Arab Emirates as applied in the Emirate of Dubai, and disputes go to the courts of Dubai.</p>
        </>],
      ]}
    />
  );
}
