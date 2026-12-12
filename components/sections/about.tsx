import { SectionHeading } from "@/components/sections/section-heading";
import { Reveal } from "@/components/reveal";

const principles = [
  {
    title: "Security first",
    body: "Access control, custom errors and reentrancy protection are part of the first draft of a contract, not a later patch.",
  },
  {
    title: "Test like it holds money",
    body: "Foundry unit and integration tests with mock contracts for every behaviour a contract promises.",
  },
  {
    title: "Own the whole product",
    body: "From the Solidity contract to the Next.js interface and the PostgreSQL backend, I can ship the full path a user takes.",
  },
];

export function About() {
  return (
    // <section id="about" className="border-t border-border py-24 md:py-32">
    <section
      id="about"
      className="border-t border-border pt-12 pb-20 md:pt-16 md:pb-24"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeading eyebrow="// 01 About" title="Who I am and how I work" />
        </Reveal>

        <div className="mt-10 text-lg grid gap-12 md:grid-cols-2">
          <Reveal delay={0.05} className="space-y-3 text-muted-foreground">
            <p>
              I'm Ukanna Raymond, a smart contract engineer working in Solidity
              and Foundry. I've built a lottery on Chainlink VRF and Automation,
              a price-feed crowdfunding contract, ERC20 and ERC721 tokens, and
              I'm developing an overcollateralized stablecoin.
            </p>
            <p>
              Before and alongside Web3, I've been a full-stack developer:
              Next.js, TypeScript, Node.js and PostgreSQL, including a real-time
              collaboration platform. That's why I can take a product from the
              contract to the interface.
            </p>
            <p>
              I work remotely and like small teams with high ownership. If
              you're building across Web2 and Web3, let's talk.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <ul className="space-y-6 text-lg">
              {principles.map((p) => (
                <li key={p.title} className="border-l-2 border-primary/40 pl-5">
                  <p className="font-medium">{p.title}</p>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {p.body}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
