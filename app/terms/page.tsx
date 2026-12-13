import type { Metadata } from "next";
import { LegalDocument, type LegalSection } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms & Conditions for using Nano Playground — the interactive learning campus from Nano Spark.",
};

const sections: LegalSection[] = [
  {
    title: "Introduction",
    paragraphs: [
      "Welcome to Nano Playground. By accessing or using our website, learning resources, interactive tools, and other available services, you agree to these Terms & Conditions.",
      "If you do not agree with these terms, please discontinue using the platform.",
    ],
  },
  {
    title: "Use of the Platform",
    paragraphs: [
      "Nano Playground is designed to support technology learning, experimentation, innovation, and project development.",
      "Users agree to:",
    ],
    bullets: [
      "Use the platform only for lawful purposes.",
      "Provide accurate information when submitting forms or creating accounts.",
      "Avoid unauthorized access to platform systems.",
      "Avoid uploading malicious software, harmful code, or inappropriate content.",
      "Respect other users and the intellectual property of others.",
      "Not misuse, disrupt, or attempt to damage the platform.",
    ],
  },
  {
    title: "User Accounts and Security",
    paragraphs: ["If account registration is available:"],
    bullets: [
      "You are responsible for maintaining the confidentiality of your login credentials.",
      "You must not share your account credentials with unauthorized individuals.",
      "You should notify the platform administrator if you suspect unauthorized access.",
      "We reserve the right to restrict accounts involved in misuse, subject to applicable law.",
    ],
  },
  {
    title: "Intellectual Property",
    paragraphs: [
      "All original website designs, branding, logos, graphics, written content, and platform materials belong to their respective owners.",
      "Users may access educational resources for personal learning and permitted educational purposes.",
      "You must not reproduce, redistribute, sell, or commercially exploit protected content without appropriate authorization.",
      "Third-party libraries, tools, images, and resources remain subject to their respective licences.",
    ],
  },
  {
    title: "Projects and Educational Resources",
    paragraphs: [
      "Projects, code examples, tutorials, and technical resources are provided for educational and experimental purposes.",
      "Users are responsible for:",
    ],
    bullets: [
      "Testing code before deploying it.",
      "Following electrical and hardware safety precautions.",
      "Verifying the suitability of components and circuits.",
      "Ensuring their projects comply with applicable laws.",
    ],
  },
  {
    title: "Third-Party Services",
    paragraphs: [
      "The platform may use third-party services, software, APIs, hosting providers, or external links.",
      "Such services may have independent terms, privacy policies, and security practices. Nano Playground is not responsible for the policies or availability of third-party services.",
    ],
  },
  {
    title: "Platform Availability",
    paragraphs: [
      "We aim to maintain a reliable platform but cannot guarantee uninterrupted access or error-free operation.",
      "Maintenance, updates, technical problems, or external service failures may temporarily affect availability.",
    ],
  },
  {
    title: "Limitation of Liability",
    paragraphs: [
      "To the extent permitted by applicable law, Nano Playground and its operators shall not be liable for indirect losses, data loss, hardware damage, or other consequences arising from improper use of educational resources or temporary platform interruptions.",
      "Nothing in these terms excludes liability that cannot legally be excluded.",
    ],
  },
  {
    title: "Changes to These Terms",
    paragraphs: [
      "We may update these Terms & Conditions when necessary. Updated versions will be published on this website with a revised Last Updated date.",
    ],
  },
  {
    title: "Governing Law",
    paragraphs: [
      "These terms shall be governed by the applicable laws of India. Disputes shall be subject to the jurisdiction of the competent courts in India.",
    ],
  },
  {
    title: "Contact",
    paragraphs: [
      "For questions about these Terms & Conditions, contact the Nano Playground team at nanospark46@gmail.com.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      eyebrow="Legal · Terms"
      title="Terms & Conditions"
      updated="December 13, 2026"
      intro="Please read these Terms & Conditions carefully before using Nano Playground. They explain the rules for using the platform and the responsibilities of both users and the Nano Spark team."
      sections={sections}
    />
  );
}
