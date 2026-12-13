/**
 * Schema Markup Components for SEO
 * JSON-LD structured data for Google Rich Results
 */
import { useEffect } from "react";
import { collectJsonLd } from "@/lib/prerenderCollector";
import { getMedicalReviewDate } from "@shared/medicalReview";

const SITE_URL = "https://felipebulhoes.com";
const DOCTOR_NAME = "Dr. Felipe de Bulhões Ojeda";
const DOCTOR_IMAGE = "https://d2xsxph8kpxj0f.cloudfront.net/310419663028714945/a5L5opXZE55bTrHskCyAFy/og-image_318a8603.jpg";
const LOGO_URL = `${SITE_URL}/brand/logo-site-fundo-claro.png`;

// Locais que já têm MedicalClinic fixo no client/index.html (um só emissor por @id).
export const CLINICS_IN_INDEX_HTML = new Set(["campinas-day-hospital", "cult-med-vila-olimpia"]);

function useJsonLd(id: string, data: Record<string, unknown> | null) {
  if (data) collectJsonLd(id, data);

  useEffect(() => {
    if (!data) return;
    const existingScript = document.getElementById(id);
    if (existingScript) {
      existingScript.textContent = JSON.stringify(data);
      return;
    }

    const script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);

    return () => {
      const el = document.getElementById(id);
      if (el) el.remove();
    };
  }, [id, JSON.stringify(data)]);
}

// --- Article Schema for Blog Posts ---
interface ArticleSchemaProps {
  title: string;
  description: string;
  slug: string;
  datePublished: string;
  /** Data da última alteração real do conteúdo; sem ela, repete a publicação. */
  dateModified?: string;
  coverImage: string;
  authorName?: string;
  authorCredentials?: string;
  readTime?: string;
  category?: string;
}

export function ArticleSchema({
  title,
  description,
  slug,
  datePublished,
  dateModified,
  coverImage,
  authorName = DOCTOR_NAME,
  authorCredentials = "CRM-SP 202291 | Urologista | TCBC",
  readTime,
  category,
}: ArticleSchemaProps) {
  const articleData: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": title,
    "description": description,
    "url": `${SITE_URL}/blog/${slug}`,
    "image": coverImage,
    "datePublished": datePublished,
    "dateModified": dateModified ?? datePublished,
    "inLanguage": "pt-BR",
    "author": {
      "@type": "Physician",
      "@id": `${SITE_URL}/#medico`,
      "name": authorName,
      "description": authorCredentials,
      "url": SITE_URL,
      "image": DOCTOR_IMAGE,
    },
    "publisher": {
      "@type": "Organization",
      "name": "Dr. Felipe de Bulhões — Urologista",
      "url": SITE_URL,
      "logo": {
        "@type": "ImageObject",
        "url": LOGO_URL,
      },
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${slug}`,
    },
    "isPartOf": {
      "@type": "WebSite",
      "name": "Dr. Felipe de Bulhões | Urologista",
      "url": SITE_URL,
    },
  };

  if (readTime) {
    const minutes = parseInt(readTime);
    if (!isNaN(minutes)) {
      articleData["timeRequired"] = `PT${minutes}M`;
    }
  }

  if (category) {
    articleData["about"] = {
      "@type": "MedicalSpecialty",
      "name": category,
    };
  }

  useJsonLd("schema-article", articleData);
  return null;
}

// --- BreadcrumbList Schema ---
interface BreadcrumbItem {
  name: string;
  url: string;
}

interface BreadcrumbSchemaProps {
  items: BreadcrumbItem[];
}

export function BreadcrumbSchema({ items }: BreadcrumbSchemaProps) {
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.url.startsWith("http") ? item.url : `${SITE_URL}${item.url}`,
    })),
  };

  useJsonLd("schema-breadcrumb", breadcrumbData);
  return null;
}

// --- FAQPage Schema ---
interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSchemaProps {
  questions: FAQItem[];
}

export function FAQSchema({ questions }: FAQSchemaProps) {
  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": questions.map((q) => ({
      "@type": "Question",
      "name": q.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": q.answer,
      },
    })),
  };

  useJsonLd("schema-faq-page", faqData);
  return null;
}

// --- MedicalWebPage Schema for Educational Pages ---
interface MedicalPageSchemaProps {
  title: string;
  description: string;
  path: string;
  medicalCondition?: string;
}

export function MedicalPageSchema({
  title,
  description,
  path,
  medicalCondition,
}: MedicalPageSchemaProps) {
  const lastReviewed = getMedicalReviewDate(path);
  const pageData: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    "name": title,
    "description": description,
    "url": `${SITE_URL}${path}`,
    "inLanguage": "pt-BR",
    ...(lastReviewed ? { "lastReviewed": lastReviewed } : {}),
    "reviewedBy": {
      "@type": "Physician",
      "@id": `${SITE_URL}/#medico`,
      "name": DOCTOR_NAME,
      "url": SITE_URL,
      "jobTitle": "Urologista e Cirurgião Geral",
    },
    "publisher": {
      "@type": "Organization",
      "name": "Dr. Felipe de Bulhões — Urologista",
      "url": SITE_URL,
      "logo": {
        "@type": "ImageObject",
        "url": LOGO_URL,
      },
    },
  };

  if (medicalCondition) {
    pageData["about"] = {
      "@type": "MedicalCondition",
      "name": medicalCondition,
    };
  }

  useJsonLd("schema-medical-page", pageData);
  return null;
}

// --- MedicalClinic Schema for Location Pages ---
interface MedicalClinicSchemaProps {
  name: string;
  description: string;
  address: string;
  city: string;
  postalCode?: string;
  phone: string;
  slug: string;
  type: "particular";
  services: string[];
  hours: string[];
}

export function MedicalClinicSchema({
  name,
  description,
  address,
  city,
  postalCode,
  phone,
  slug,
  services,
  hours,
}: MedicalClinicSchemaProps) {
  // Os locais com bloco fixo no client/index.html já saem em todas as páginas
  // com o mesmo @id. Emitir de novo aqui criaria dois nós com nome, endereço e
  // telefone diferentes para o mesmo @id, e o Google e as IAs juntariam os dois.
  const skip = CLINICS_IN_INDEX_HTML.has(slug);
  void hours;
  const clinicData: Record<string, unknown> | null = skip ? null : {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    "@id": `${SITE_URL}/local/${slug}#clinica`,
    "name": name,
    "description": description,
    "url": `${SITE_URL}/local/${slug}`,
    "telephone": phone,
    "image": LOGO_URL,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": address,
      "addressLocality": city.split(",")[0].trim(),
      "addressRegion": city.split(",")[1]?.trim() || "SP",
      ...(postalCode ? { "postalCode": postalCode } : {}),
      "addressCountry": "BR",
    },
    "medicalSpecialty": "Urologic",
    "availableService": services.map((s) => ({
      "@type": "MedicalProcedure",
      "name": s,
    })),
    "isAcceptingNewPatients": true,
    "employee": {
      "@type": "Physician",
      "@id": `${SITE_URL}/#medico`,
      "name": DOCTOR_NAME,
      "url": SITE_URL,
      "image": DOCTOR_IMAGE,
    },
  };

  useJsonLd(`schema-clinic-${slug}`, clinicData);
  return null;
}
