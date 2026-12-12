import { siteConfig } from "@/lib/data/metadata";
import { socials } from "@/lib/data/socials";
import { projects } from "@/lib/data/portfolio";
import { Nav, type NavItem } from "@/components/notebook/nav";
import { Band } from "@/components/notebook/band";
import { Hero } from "@/components/notebook/hero";
import { StackRibbon } from "@/components/notebook/stack-ribbon";
import { About } from "@/components/notebook/about";
import { Learning } from "@/components/notebook/learning";
import { Work } from "@/components/notebook/work";
import { Blog } from "@/components/notebook/blog";
import { Contact } from "@/components/notebook/contact";
import { Footer } from "@/components/notebook/footer";

const NAV_ITEMS: NavItem[] = [
  { id: "about", label: "About" },
  { id: "learning", label: "Learning" },
  { id: "work", label: "Work" },
  { id: "blog", label: "Writing" },
];

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    jobTitle: siteConfig.role,
    url: siteConfig.url,
    email: siteConfig.email,
    sameAs: socials.filter((s) => s.href.startsWith("http")).map((s) => s.href),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Nav items={NAV_ITEMS} />
      <main>
        <Band tone="paper" edge={false}>
          <Hero />
          <StackRibbon />
          <About />
        </Band>
        <Band tone="night">
          <Learning />
        </Band>
        <Band tone="paper">
          {projects.length > 0 && <Work />}
        </Band>
        <Band tone="night">
          <Blog />
        </Band>
        <Band tone="paper">
          <Contact />
        </Band>
        <Band tone="night">
          <Footer />
        </Band>
      </main>
      <div className="grain" aria-hidden />
    </>
  );
}
