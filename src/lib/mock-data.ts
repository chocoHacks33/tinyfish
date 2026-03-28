export const dashboardMetrics = [
  {
    accent: "#050060",
    helper: "+12% vs LY",
    label: "Total Bids Found",
    value: "1,284",
  },
  {
    accent: "#03c6b2",
    helper: "8 Priority",
    label: "Bids in Pipeline",
    value: "42",
  },
  {
    accent: "#050060",
    helper: "This Month",
    label: "Time Saved",
    value: "482h",
  },
  {
    accent: "#03c6b2",
    helper: "+4% trend",
    label: "Success Rate",
    value: "64%",
  },
] as const;

export const pipelineVelocity = [
  { color: "#c0c1ff", count: "1,284 Leads", progress: 100, step: "TinyFish Discovery" },
  { color: "#44e2cd", count: "412 Analyzed", progress: 66, step: "Document Extraction" },
  { color: "#0500c6", count: "98 Qualified", progress: 38, step: "Strategic Analysis" },
  { color: "#32d6ca", count: "42 Active", progress: 26, step: "Response Generation" },
  { color: "#7e7bff", count: "14 Final", progress: 14, step: "Submission Ready" },
] as const;

export const liveAgents = [
  {
    accent: "#44e2cd",
    detail: "Scanning FedBizOpps for infrastructure bids...",
    label: "TinyFish Discovery",
    status: "RUNNING",
    tone: "teal",
  },
  {
    accent: "#6d70fb",
    detail: "Waiting for PDF download completion...",
    label: "Document Agent",
    status: "PENDING",
    tone: "neutral",
  },
  {
    accent: "#6d70fb",
    detail: "Completed risk assessment for Project Nova.",
    label: "Analysis Agent",
    status: "SUCCESS",
    tone: "violet",
  },
] as const;

export const procurementLog = [
  {
    action: "Review",
    agent: "Pre-fill Agent",
    confidence: 92,
    deadline: "Oct 24,\n14:00",
    issuer: "DoD Cyber\nCommand",
    reference: "RFP-2024-\nOMEGA",
    tone: "#44e2cd",
  },
  {
    action: "Review",
    agent: "Analysis Agent",
    confidence: 78,
    deadline: "Oct 28,\n09:00",
    issuer: "General Services\nAdmin",
    reference: "GSA-SCHED-70",
    tone: "#c0c1ff",
  },
  {
    action: "Review",
    agent: "Document Agent",
    confidence: 45,
    deadline: "Nov 02,\n17:00",
    issuer: "Texas DOT",
    reference: "TX-DOT-\nMODERN",
    tone: "#45464d",
  },
] as const;

export const discoveryResults: DiscoveryResult[] = [
  {
    budget: "$12,400,000",
    deadline: "Oct 14, 2024",
    description:
      "Research and development for advanced electromagnetic resilience across defense networks.",
    id: "FA8500-24-S-1234",
    location: "Washington, DC",
    source: "SAM.GOV",
    sourceUrl: "https://sam.gov/",
    title: "Cognitive EW Defensive Systems Modernization",
  },
  {
    budget: "$3,250,000",
    deadline: "Nov 02, 2024",
    description:
      "Implementation of secure access service edge capabilities for a zero trust cloud estate.",
    id: "GSA-SCHED-47-2",
    location: "Denver, CO",
    source: "GSA ADVANTAGE",
    sourceUrl: "https://www.gsaadvantage.gov/",
    title: "Zero Trust Cloud Gateway Deployment",
  },
  {
    budget: "$850,000",
    deadline: "Sep 30, 2024",
    description:
      "Standardizing digital credentials across multi-jurisdictional public sector systems.",
    id: "NY-S-22485",
    location: "Albany, NY",
    source: "STATE.GOV",
    sourceUrl: "https://www.nyscr.ny.gov/",
    title: "Digital Identity Management Framework",
  },
  {
    budget: "$24,800,000",
    deadline: "Jan 12, 2025",
    description:
      "Ruggedized AI inference platforms for disconnected field operations and tactical edge teams.",
    id: "W911NF-24-R-0012",
    location: "Huntsville, AL",
    source: "US ARMY",
    sourceUrl: "https://sam.gov/",
    title: "Tactical Edge Computing Solutions",
  },
];

export const discoveryInsights = [
  {
    body: "Currently scanning 48 high-value procurement gateways with real-time API hooks.",
    icon: "pipeline",
    title: "Portal Coverage",
  },
  {
    body: "Industry demand for 'Generative AI Engineering' has increased 142% this quarter.",
    icon: "sparkle",
    title: "Trend Analysis",
  },
  {
    body: "9 of 12 new bids match your existing CMMC Level 2 certification requirements.",
    icon: "shield",
    title: "Compliance Match",
  },
] as const;

export const documentStats = [
  { label: "Total Pages", value: "118" },
  { label: "OCR Status", value: "Verified" },
  { label: "Entities", value: "42 Found" },
] as const;

export const extractedFields = [
  {
    confidence: "98% CONF",
    icon: "calendar",
    lines: ["Submission: Oct 24, 2024", "Source: Page 42, Para 3"],
    title: "Deadlines",
    tone: "teal",
  },
  {
    confidence: "92% CONF",
    icon: "requirements",
    lines: ["Redundant cloud architecture (3 AZs)", "RTO < 15min / RPO near-zero"],
    title: "Requirements",
    tone: "teal",
  },
  {
    confidence: "87% CONF",
    icon: "certificate",
    lines: ["SOC 2 Type II, ISO 27001 Required."],
    title: "Certifications",
    tone: "teal",
  },
] as const;

type QueueItem = {
  meta: string;
  note: string;
  progress?: number;
  status: string;
  title: string;
  tone: "neutral" | "teal" | "violet";
};

export const queueItems: QueueItem[] = [
  {
    meta: "City Municipal Authority • $2.4M",
    note: "Pre-fill Completed",
    status: "Needs Approval",
    title: "Infrastructure Expansion 2024",
    tone: "teal",
  },
  {
    meta: "Global Finance Corp • $850k",
    note: "TinyFish Agent Active",
    progress: 67,
    status: "Submitting",
    title: "Cloud Migration Phase 2",
    tone: "violet",
  },
  {
    meta: "EcoPower Systems • $1.2M",
    note: "Edited by AI Assistant • 5m ago",
    status: "Drafting",
    title: "Renewable Energy Pilot",
    tone: "neutral",
  },
] as const;

export const pipelineStats = [
  {
    body: "Real-time procurement database",
    icon: "cloud",
    title: "Sync Status",
    value: "99.2% Integrated",
  },
  {
    body: "Encrypted via Sovereign-Link",
    icon: "shield",
    title: "Security Audit",
    value: "Verified",
  },
] as const;

export const activityFeed = [
  "[14:22:01] Submission Agent (TinyFish) initiated handshake with Portal 02...",
  "[14:21:45] Validation complete: All 42 required fields satisfy RFP criteria.",
] as const;
import type { DiscoveryResult } from "@/lib/discovery";
