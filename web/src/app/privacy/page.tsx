import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal";

export const metadata: Metadata = {
  title: "Privacy policy · OnRoad",
  description: "What OnRoad collects from agents and their site visitors, why, and the choices you have.",
  icons: { icon: "/logo-mark.svg" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      intro="OnRoad gives real-estate agents a website with an AI concierge. This page explains what we collect, why we collect it, and what you can ask us to do with it. We follow the UAE Personal Data Protection Law (Federal Decree-Law No. 45 of 2021)."
      sections={[
        ["Two kinds of people, two roles", <>
          <p><strong>Agents</strong> who sign up are our customers. For their account details, OnRoad decides how the data is used.</p>
          <p><strong>Visitors</strong> to an agent&apos;s site share their details with that agent. The agent decides how to use enquiries and conversations; OnRoad stores and processes them on the agent&apos;s behalf and only to run the service.</p>
        </>],
        ["What we collect from agents", <>
          <p>Your email address and password (stored as a secure hash), the content you add to your site (business details, projects, photos, pages, FAQ and notes), your settings, and basic records of when you sign in.</p>
        </>],
        ["What agent sites collect from visitors", <>
          <p>When a visitor sends a contact form or asks the concierge to pass on their details: name, email, phone, budget and what they are interested in. When a visitor chats with the concierge: the messages and the replies.</p>
          <p>A visitor&apos;s conversation is also kept in their own browser so it survives a page reload. Agent sites set no advertising or tracking cookies.</p>
        </>],
        ["Why we use it", <>
          <p>To run the agent&apos;s site and dashboard, deliver enquiries to the agent, answer visitor questions from the agent&apos;s own content, prevent abuse (for example by rate-limiting requests), and keep the service secure. We do not sell personal data, and we do not use visitor conversations to advertise to anyone.</p>
        </>],
        ["Services that help us", <>
          <p>We use a small number of providers, each only for its part of the service: hosting and database (Vercel or our own servers, Supabase, Cloudflare), email delivery for lead alerts (Resend), and AI model providers that generate concierge replies and translations (such as Google, Anthropic, Groq and OpenRouter). Concierge messages are sent to the AI provider to produce a reply. Some providers process data outside the UAE; we choose providers with appropriate safeguards.</p>
        </>],
        ["How long we keep it", <>
          <p>Account and site content: while the account is open. Leads and conversations: until the agent deletes them or closes the account. After an account closes we delete its data within 90 days, except where the law requires us to keep records longer.</p>
        </>],
        ["Your rights", <>
          <p>You can ask to see, correct or delete your personal data, or object to how it is used. Visitors should contact the agent whose site they used first, since the agent controls that data; we will help the agent respond. Agents can contact us directly.</p>
        </>],
        ["Security", <>
          <p>Data is encrypted in transit, access is restricted by account, and each agent&apos;s data is separated from every other agent&apos;s at the database level.</p>
        </>],
        ["Changes", <>
          <p>If we change this policy in a way that matters, we will update the date above and tell agents in the dashboard or by email.</p>
        </>],
      ]}
    />
  );
}
