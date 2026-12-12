import type { SimpleIcon } from "simple-icons";
import {
  siChainlink,
  siCloudflare,
  siDocker,
  siEthereum,
  siGit,
  siGithub,
  siNextdotjs,
  siNodedotjs,
  siOpenzeppelin,
  siPostgresql,
  siPrisma,
  siReact,
  siRedis,
  siSolidity,
  siTypescript,
  siVercel,
} from "simple-icons";

// Everything on the notebook home page is edited in this file.

export const profile = {
  name: "Ukanna",
  fullName: "Ukanna Raymond",
  tagline:
    "Smart contract engineer building on Ethereum, and the full-stack apps around it.",
  // {circle|words} draws a pen circle round them, {under|words} underlines them.
  about: [
    "I'm a smart contract engineer who likes making risky things feel {circle|safe}. Mostly I write {under|Solidity}: DeFi protocols, tokens and the tests that try to break them.",
    "Right now I'm building {circle|an overcollateralized stablecoin} with a health factor and liquidation, and learning {under|invariant testing} to prove collateral always covers the supply.",
    "Around the contracts I build full-stack apps with {under|Next.js, TypeScript and PostgreSQL}, so I can ship the {circle|whole product}.",
  ],
  resumeUrl: "", // link to your CV; leave empty to hide the button
  email: "ukannaraymond@gmail.com",
  timezone: "Africa/Lagos",
  timezoneLabel: "WAT, Nigeria",
  github: { handle: "UkannaRaymond", href: "https://github.com/UkannaRaymond" },
};

export type SocialName = "github" | "linkedin" | "x";
export const socials: { label: string; href: string; icon: SocialName }[] = [
  { label: "GitHub", href: "https://github.com/UkannaRaymond", icon: "github" },
  {
    label: "LinkedIn",
    href: "https://linkedin.com/in/ukanna-nnachi",
    icon: "linkedin",
  },
  { label: "X", href: "https://x.com/ukannaraymond", icon: "x" }, // TODO: confirm your X handle
];

// "Latest deploy" card. TODO: paste your Sepolia Etherscan address link into href.
export const deploy = {
  title: "Sepolia testnet",
  sub: "Etherscan link",
  href: "",
};

// Entries without an icon render as text chips (simple-icons has no Foundry or viem).
export const skills: { name: string; icon?: SimpleIcon }[] = [
  { name: "Solidity", icon: siSolidity },
  { name: "Ethereum", icon: siEthereum },
  { name: "Chainlink", icon: siChainlink },
  { name: "OpenZeppelin", icon: siOpenzeppelin },
  { name: "Foundry" },
  { name: "viem" },
  { name: "TypeScript", icon: siTypescript },
  { name: "React", icon: siReact },
  { name: "Next.js", icon: siNextdotjs },
  { name: "Node.js", icon: siNodedotjs },
  { name: "PostgreSQL", icon: siPostgresql },
  { name: "Prisma", icon: siPrisma },
  { name: "Redis", icon: siRedis },
  { name: "Docker", icon: siDocker },
  { name: "Cloudflare", icon: siCloudflare },
  { name: "Vercel", icon: siVercel },
  { name: "Git", icon: siGit },
  { name: "GitHub", icon: siGithub },
];

export type Branch = {
  branch: string;
  title: string;
  note: string;
  color: string;
};
export type Merged = { area: string; items: string[] };

export const learning: { now: Branch[]; learned: Merged[] } = {
  now: [
    {
      branch: "invariant-testing",
      title: "Invariant testing",
      note: "Foundry invariant and fuzz tests to prove collateral always exceeds DSC supply.",
      color: "bg-sticker-lilac",
    },
    {
      branch: "dsc-stablecoin",
      title: "Stablecoin design",
      note: "Collateral accounting, health factor and liquidation, loosely based on MakerDAO DSS.",
      color: "bg-sticker-green",
    },
    {
      branch: "fullstack/web3-frontend",
      title: "Contracts in the browser",
      note: "Next.js and TypeScript on the front, with viem talking to the contracts.",
      color: "bg-sticker-blue",
    },
    {
      branch: "fullstack/backend",
      title: "The backend behind it",
      note: "Node.js APIs on PostgreSQL with Prisma, and Redis where speed matters.",
      color: "bg-sticker-orange",
    },
  ],
  learned: [
    {
      area: "contracts",
      items: [
        "Solidity",
        "EVM",
        "ERC20",
        "ERC721",
        "DeFi",
        "Access control",
        "Reentrancy protection",
      ],
    },
    {
      area: "tooling",
      items: [
        "Foundry",
        "OpenZeppelin",
        "Chainlink VRF v2.5",
        "Automation",
        "Price Feeds",
      ],
    },
    { area: "frontend", items: ["React", "Next.js", "viem", "Tailwind CSS"] },
    {
      area: "backend",
      items: [
        "TypeScript",
        "Node.js",
        "PostgreSQL",
        "Prisma",
        "Redis",
        "REST APIs",
      ],
    },
    { area: "infra", items: ["Docker", "AWS", "Cloudflare", "Vercel", "Git"] },
  ],
};

export const principles = [
  {
    title: "Security first",
    body: "Access control, custom errors and reentrancy protection are part of the first draft of a contract, not a later patch.",
    color: "bg-sticker-yellow",
  },
  {
    title: "Test like it holds money",
    body: "Foundry unit and integration tests with mock contracts for every behaviour a contract promises.",
    color: "bg-sticker-green",
  },
  {
    title: "Own the whole product",
    body: "From the Solidity contract to the Next.js interface and the PostgreSQL backend, I can ship the full path a user takes.",
    color: "bg-sticker-pink",
  },
];

export type WorkProject = {
  title: string;
  blurb: string;
  tags: string[];
  github: string;
  live: string;
};

// First tag is the folder tab. TODO: add `github` (and `live`: Sepolia link) per project.
export const projects: WorkProject[] = [
  {
    title: "Decentralized Stablecoin",
    blurb:
      "Overcollateralized, algorithmically minted, USD-pegged stablecoin backed by wETH and wBTC, loosely based on MakerDAO DSS. DSCEngine handles collateral, minting, health factor and liquidation. In development.",
    tags: ["Web3", "Solidity", "Foundry", "OpenZeppelin"],
    github: "",
    live: "",
  },
  {
    title: "Smart Lottery",
    blurb:
      "Round-based Ethereum lottery with an automated lifecycle. Chainlink VRF v2.5 picks the winner, Chainlink Automation runs upkeep, and prizes are claimed through pull-based withdrawals.",
    tags: ["Web3", "Solidity", "Chainlink VRF", "Automation"],
    github: "https://github.com/UkannaRaymond/lottery-smart-contract",
    live: "",
  },
  {
    title: "FundMe",
    blurb:
      "Crowdfunding contract with a minimum USD-denominated contribution, using Chainlink Price Feeds for ETH-to-USD conversion and owner-restricted withdrawals.",
    tags: ["Web3", "Solidity", "Price Feeds"],
    github: "https://github.com/UkannaRaymond/FundMe-smart-contract",
    live: "",
  },
  {
    title: "NFT Collection",
    blurb:
      "Two ERC721 collections: Odogwu NFT with external token URIs, and Mood NFT with dynamic, fully on-chain metadata (Base64 JSON with embedded SVG).",
    tags: ["Web3", "Solidity", "ERC721"],
    github: "https://github.com/UkannaRaymond/NFT",
    live: "",
  },
  {
    title: "CedarToken",
    blurb:
      "Fixed-supply ERC20 (1,000 CT minted to the deployer) with transfers, allowances, deployment scripts and Foundry tests.",
    tags: ["Web3", "Solidity", "ERC20"],
    github: "https://github.com/UkannaRaymond/CedarToken-ERC20Token",
    live: "",
  },
  {
    title: "Workflo",
    blurb:
      "Real-time collaboration platform with channels, threads, presence, role-based access control and encrypted messaging. 143 ms median, 167 ms p95 message latency in a 50-message remote test.",
    tags: ["Web2", "Next.js", "PostgreSQL", "Durable Objects"],
    github: "https://github.com/UkannaRaymond/workflo",
    live: "https://workflo-peach.vercel.app",
  },
];

export type Post = {
  slug: string;
  title: string;
  date: string;
  tag: string;
  body: string[];
};

// Draft written from facts you gave me. Edit freely.
export const posts: Post[] = [
  {
    slug: "building-a-stablecoin-in-public",
    title: "Building a stablecoin in public",
    date: "2026-12-10",
    tag: "Solidity",
    body: [
      "I'm building an overcollateralized stablecoin. Collateral is exogenous (wETH and wBTC), minting is algorithmic, and the peg is USD. It is loosely based on MakerDAO's DSS, with no governance and no fees.",
      "The rule the whole system rests on: the value of all collateral must never fall to or below the dollar value of all DSC minted.",
      "A core DSCEngine contract handles deposits, withdrawals, minting, redeeming, a health factor and liquidation, separate from the token itself. Next I'm writing Foundry invariant tests to try to break that rule.",
    ],
  },
];
