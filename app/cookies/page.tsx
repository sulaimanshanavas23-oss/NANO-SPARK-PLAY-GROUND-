import type { Metadata } from "next";
import { LegalDocument, type LegalSection } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Cookie Policy for Nano Playground — how we use cookies and similar technologies, and how you can manage them.",
};

const sections: LegalSection[] = [
  {
    title: "What Are Cookies?",
    paragraphs: [
      "Cookies are small text files stored on your device when you visit a website. They help websites remember preferences, maintain sessions, and understand how visitors interact with their services.",
    ],
  },
  {
    title: "Why We Use Cookies",
    paragraphs: ["Nano Playground may use cookies and similar technologies to:"],
    bullets: [
      "Keep the website functioning correctly.",
      "Maintain secure login sessions.",
      "Remember user preferences.",
      "Understand website performance.",
      "Improve the overall user experience.",
    ],
  },
  {
    title: "Types of Cookies",
    paragraphs: [
      "Essential Cookies — These cookies are necessary for core website functionality, such as authentication, security, and session management.",
      "Functional Cookies — These cookies remember your preferences and settings to provide a more convenient experience.",
      "Analytics Cookies — These cookies help us understand website usage, page performance, visitor interactions, and areas that need improvement.",
      "Marketing Cookies — If enabled, these cookies may be used to measure campaigns or provide relevant promotional content.",
      "Non-essential cookies should only be activated after the user provides the required consent.",
    ],
  },
  {
    title: "Third-Party Cookies",
    paragraphs: [
      "Some services integrated into Nano Playground may use their own cookies or similar tracking technologies.",
      "Examples may include analytics providers, embedded content, and external integrations, depending on which services are actually enabled.",
      "Please refer to the respective third-party privacy policies for more information.",
    ],
  },
  {
    title: "Managing Cookie Preferences",
    paragraphs: [
      "You can manage your cookie preferences through the Cookie Settings option on our website.",
      "You should be able to:",
    ],
    bullets: [
      "Accept all cookies.",
      "Reject non-essential cookies.",
      "Choose individual cookie categories.",
      "Change or withdraw your consent at any time.",
    ],
  },
  {
    title: "Browser Cookie Controls",
    paragraphs: [
      "Essential cookies may remain active because they are required for the website to function.",
      "You can also manage or delete cookies through your browser settings. Disabling certain cookies may affect some website functionality.",
    ],
  },
  {
    title: "Updates to This Policy",
    paragraphs: [
      "We may update this Cookie Policy to reflect changes in our website, technology, or applicable legal requirements.",
      "The latest version will always be published on this page.",
    ],
  },
  {
    title: "Contact Us",
    paragraphs: [
      "For questions regarding cookies or cookie preferences, contact the Nano Playground team at nanospark46@gmail.com.",
    ],
  },
];

export default function CookiesPage() {
  return (
    <LegalDocument
      eyebrow="Legal · Cookies"
      title="Cookie Policy"
      updated="December 13, 2026"
      intro="This Cookie Policy explains how Nano Playground uses cookies and similar technologies to keep the platform working, remember your preferences, and improve your experience."
      sections={sections}
    />
  );
}
