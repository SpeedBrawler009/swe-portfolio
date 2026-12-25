export type ProjectCategory =
  | "All"
  | "Full-Stack"
  | "AI & Computer Vision";

export interface ProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: Exclude<ProjectCategory, "All">;
  featured?: boolean;
  year: string;
  role: string;
  metrics: string[];
  highlights: string[];
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  accentColor: "cyan" | "violet" | "emerald" | "amber";
}

export interface SkillGroup {
  id: string;
  title: string;
  subtitle: string;
  iconName: "code" | "layout" | "server" | "cloud";
  skills: {
    name: string;
    context?: string;
  }[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  current?: boolean;
  summary: string;
  highlights: string[];
  tech: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  field: string;
  institution: string;
  location: string;
  period: string;
  grade?: string;
  coursework: string[];
  highlights: string[];
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  date: string;
  type: "Publication" | "Certification" | "Hackathon" | "Extracurricular";
  metric?: string;
  description: string;
  link?: string;
  linkLabel?: string;
}

export interface PortfolioData {
  profile: {
    name: string;
    firstName: string;
    handle: string;
    role: string;
    experienceYears: string;
    availability: string;
    location: string;
    timezone: string;
    headlinePrefix: string;
    headlineAccent: string;
    bio: string;
    email: string;
    socials: {
      github: string;
      githubHandle: string;
      linkedin: string;
      linkedinHandle: string;
      leetcode: string;
      leetcodeHandle: string;
    };
    quickStats: {
      label: string;
      value: string;
      detail: string;
    }[];
    terminalSnippets: {
      whoami: string[];
      stack: string[];
      funFacts: string[];
    };
  };
  projects: ProjectItem[];
  skillGroups: SkillGroup[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  achievementsAndExtracurriculars: AchievementItem[];
}

export const portfolioData: PortfolioData = {
  profile: {
    name: "Hrishikesh G Kulkarni",
    firstName: "Hrishikesh",
    handle: "SpeedyG3",
    role: "Software Engineer I",
    experienceYears: "1.5+ Years",
    availability: "Software Engineer I @ Bank of America",
    location: "Hyderabad, India",
    timezone: "IST (UTC+5:30)",
    headlinePrefix: "Engineering scalable microservices &",
    headlineAccent: "intelligent AI systems.",
    bio: "Software Engineer I at Bank of America with experience spanning enterprise conversational banking (Erica Digital), Spring Boot microservices, MERN full-stack engineering, LLMs/RAG automation, and Quantum Machine Learning research.",
    email: "hrishikeshkulkarni009@gmail.com",
    socials: {
      github: "https://github.com/SpeedyG3",
      githubHandle: "github.com/SpeedyG3",
      linkedin: "https://www.linkedin.com/in/hrishikesh-g-kulkarni009/",
      linkedinHandle: "in/hrishikesh-g-kulkarni009",
      leetcode: "https://leetcode.com/u/GK_Hrishikesh009/",
      leetcodeHandle: "leetcode.com/u/GK_Hrishikesh009",
    },
    quickStats: [
      {
        label: "Current Role",
        value: "SWE I",
        detail: "Bank of America",
      },
      {
        label: "VIT",
        value: "9.33 CGPA",
        detail: "CSE + AI/ML",
      },
      {
        label: "Path of Pain",
        value: "03",
        detail: "White Palace",
      },
    ],
    terminalSnippets: {
      whoami: [
        "$ whoami --verbose",
        "> Hrishikesh G Kulkarni — Software Engineer I @ Bank of America",
        "> Education: B.Tech CSE (AI/ML), VIT Chennai — 9.33 CGPA",
        "> Research: Published in AVS Quantum Science (Impact Factor 5.1)",
      ],
      stack: [
        "$ cat stack.json",
        '{ "languages":  ["Java", "Python", "JavaScript"],',
        '  "frameworks": ["Spring", "Spring Boot", "MERN", "Microservices"],',
        '  "databases":  ["MongoDB", "Cassandra", "MySQL"],',
        '  "ai_cloud":   ["AWS", "RAG", "LLMs", "Quantum Computing"] }',
      ],
      funFacts: [
        "$ cat fun_facts.md",
        "• Pasta lover",
        "• Gamer",
        "• Sports",
        "• Travelling",
      ],
    },
  },

  projects: [
    {
      id: "axiom",
      title: "Axiom",
      tagline:
        "Tech, Finance & Math platform with hybrid Gemini + FastAPI AI pipeline.",
      description:
        "Built a Tech, Finance, and Math platform across Next.js, Expo, and Supabase powered by a hybrid AI pipeline (Gemini with FastAPI bart-large-mnli/MiniLM failover) for semantic search, cosine-similarity ranking, TL;DR synthesis, and Reed (guardrailed AI writer), cutting cached API latency from ~1–3s to ~50–70ms.",
      category: "Full-Stack",
      featured: true,
      year: "2025",
      role: "Full-Stack & AI Engineer",
      metrics: [
        "~50–70ms cached latency",
        "Gemini + FastAPI failover",
        "Semantic search & Reed AI",
      ],
      highlights: [
        "Engineered a cross-platform Tech, Finance, and Math platform using Next.js, Expo, and Supabase.",
        "Built a hybrid AI pipeline pairing Gemini with FastAPI bart-large-mnli and MiniLM failover for semantic search, cosine-similarity ranking, and TL;DR synthesis.",
        "Created Reed, a guardrailed AI writer, while cutting cached API latency from ~1–3s down to ~50–70ms.",
      ],
      techStack: [
        "Next.js",
        "Expo",
        "Supabase",
        "FastAPI",
        "Gemini",
        "MiniLM / BART",
        "Semantic Search",
      ],
      githubUrl: "https://github.com/SpeedBrawler009/Blog",
      liveUrl: "https://blog-cyan-mu-85.vercel.app/",
      accentColor: "amber",
    },
    {
      id: "linkup-social",
      title: "Linkup-Social",
      tagline:
        "Real-time social media platform with WebSocket chat & JWT security.",
      description:
        "Engineered a full-featured social media web application supporting real-time messaging, feed interactions, and secure authentication. Achieved 99% reliability in message delivery using Socket.IO, managed client state with RecoilJS, and crafted a responsive UI with Chakra UI.",
      category: "Full-Stack",
      featured: true,
      year: "2024",
      role: "Full-Stack Engineer",
      metrics: [
        "99% delivery reliability",
        "Real-time Socket.IO chat",
        "JWT Auth + RecoilJS",
      ],
      highlights: [
        "Built bi-directional real-time chat channels with Socket.IO ensuring 99% message delivery reliability.",
        "Managed global and asynchronous client state cleanly using RecoilJS alongside JWT-secured REST endpoints.",
        "Designed a responsive, accessible multi-device interface with Chakra UI to boost user engagement.",
      ],
      techStack: [
        "MongoDB",
        "Express.js",
        "React",
        "Node.js",
        "Socket.IO",
        "RecoilJS",
        "Chakra UI",
        "JWT",
      ],
      githubUrl: "https://github.com/SpeedyG3/Project_LinkUp",
      liveUrl: "https://project-linkup.onrender.com/",
      accentColor: "cyan",
    },
    {
      id: "stayhaven",
      title: "StayHaven",
      tagline:
        "Homestay & experiences booking web app with interactive geocoded maps.",
      description:
        "Implemented an intuitive full-stack web application for discovering and booking homestays and local experiences. Integrated geocoded location data via the MapTiler API to elevate spatial discovery and project a 15% increase in user engagement and interactivity.",
      category: "Full-Stack",
      featured: true,
      year: "2024",
      role: "Full-Stack Developer",
      metrics: [
        "+15% projected engagement",
        "MapTiler Geocoding",
        "End-to-end bookings",
      ],
      highlights: [
        "Integrated MapTiler geocoding and interactive map views for location-aware property browsing.",
        "Engineered listing creation, search filtering, and booking workflows with full-stack validation.",
        "Designed clean dark/light responsive layouts tailored for seamless desktop and mobile discovery.",
      ],
      techStack: [
        "JavaScript",
        "Node.js",
        "Express.js",
        "MongoDB",
        "MapTiler API",
        "REST APIs",
      ],
      githubUrl: "https://github.com/SpeedyG3/Project_Stayhaven",
      liveUrl: "https://project-stayhaven.onrender.com/listings",
      accentColor: "violet",
    },
    {
      id: "sports-video-analytics",
      title: "Sports Video Analytics",
      tagline:
        "Football computer-vision pipeline tracking player speeds & camera perspective.",
      description:
        "Crafted an automated football sports video analytics system achieving over 95% accuracy in detecting and tracking players, calculating real-world speeds and distances covered, and compensating for broadcast camera movement and perspective shifts using YOLO and OpenCV.",
      category: "AI & Computer Vision",
      featured: true,
      year: "2024",
      role: "ML & Computer Vision Engineer",
      metrics: [
        ">95% tracking accuracy",
        "Speed & distance metrics",
        "Perspective calibration",
      ],
      highlights: [
        "Trained and tuned YOLO object detection + multi-object tracking pipelines achieving >95% player tracking accuracy.",
        "Implemented optical-flow camera motion estimation and homography perspective transformation to convert pixel motion into real-world meters/sec.",
        "Generated annotated match telemetry overlays displaying player velocity and cumulative distance covered.",
      ],
      techStack: ["Python", "YOLO", "OpenCV", "Computer Vision", "NumPy"],
      githubUrl: "https://github.com/SpeedyG3/Sports_Video_Analytics",
      accentColor: "emerald",
    },
  ],

  skillGroups: [
    {
      id: "languages",
      title: "Programming Languages",
      subtitle: "Core languages across backend, AI & web",
      iconName: "code",
      skills: [
        { name: "Java", context: "Enterprise Backend" },
        { name: "Python", context: "AI / ML & Tooling" },
        { name: "JavaScript", context: "Full-Stack Web" },
      ],
    },
    {
      id: "frameworks",
      title: "Frameworks & Libraries",
      subtitle: "Production services & responsive interfaces",
      iconName: "layout",
      skills: [
        { name: "Spring", context: "Core & DI" },
        { name: "Spring Boot", context: "Microservices" },
        { name: "MERN Stack", context: "Mongo / Express / React / Node" },
        { name: "RESTful Microservices", context: "Distributed APIs" },
        { name: "Socket.IO", context: "Real-Time" },
        { name: "RecoilJS & Chakra UI", context: "Frontend" },
      ],
    },
    {
      id: "databases",
      title: "Databases",
      subtitle: "Relational, document & wide-column stores",
      iconName: "server",
      skills: [
        { name: "MongoDB", context: "Document Store" },
        { name: "Cassandra", context: "Distributed NoSQL" },
        { name: "MySQL", context: "Relational SQL" },
      ],
    },
    {
      id: "other",
      title: "Cloud, AI & Emerging Tech",
      subtitle: "Infrastructure, LLMs, RAGs & Quantum ML",
      iconName: "cloud",
      skills: [
        { name: "AWS", context: "Certified Cloud Practitioner" },
        { name: "Git", context: "Version Control" },
        { name: "RAGs", context: "Retrieval Pipelines" },
        { name: "AI / ML", context: "YOLO & CNNs" },
        { name: "LLMs", context: "Tool-Calling & Agents" },
        { name: "Quantum Computing", context: "QNN & QML" },
      ],
    },
  ],

  experiences: [
    {
      id: "boa-swe1",
      role: "Software Engineer I",
      company: "Bank of America",
      location: "Hyderabad, India",
      period: "Aug 2025 — Present",
      current: true,
      summary:
        "Engineering high-impact conversational banking features, performance optimizations, and AI-driven operational excellence tools for enterprise financial systems.",
      highlights: [
        "Engineered conversational banking features for Erica Digital — Credit Card Closure (reducing call volume by 82%), MCP-powered Fee Refunds, Card Decline Insights, and Future-of-Rewards driving self-service resolution.",
        "Led performance tuning via a custom Memory Analyzer tool to cut CPU utilization by 18%, while resolving production incidents and managing multi-environment release deployments and configurations.",
        "Automated operational excellence (OpEx) and daily reporting by building an AI-assisted PR Reviewer tool (saving up to 480 hours/year) alongside continuous Splunk log analysis and deployment job monitors (saving 300 hours/year).",
        "Drove R&D innovations including a Text-to-SQL engine, Endpoint Indexing and Dependency Analyzer graph, and Patents on LLMs.",
      ],
      tech: [
        "Java",
        "Spring Boot",
        "REST Microservices",
        "LLMs & MCP",
        "Splunk",
        "Memory Analyzer",
      ],
    },
    {
      id: "techm-ds-intern",
      role: "Data Science Intern",
      company: "Tech Mahindra",
      location: "Hyderabad, India",
      period: "Oct 2023 — Dec 2023",
      current: false,
      summary:
        "Focused on reliable LLM tool integration and fine-tuning data pipelines for enterprise production workflows.",
      highlights: [
        "Built deterministic tool-calling interfaces and data pipelines to fine-tune LLMs for reliable production workflows.",
      ],
      tech: ["Python", "LLMs", "Fine-Tuning", "Data Pipelines", "Tool Calling"],
    },
    {
      id: "cyrrup-dl-intern",
      role: "Deep Learning Intern",
      company: "Cyrrup Solutions Pvt. Ltd.",
      location: "Hyderabad, India",
      period: "Aug 2023 — Nov 2023",
      current: false,
      summary:
        "Developed real-time computer vision and speech recognition deep learning models for edge and road-safety applications.",
      highlights: [
        "Engineered real-time YOLO road-asset classification (>81% accuracy) and CNN-based Automatic Speech Recognition (ASR, >93% accuracy) models.",
      ],
      tech: ["Python", "YOLO", "CNNs", "Deep Learning", "OpenCV", "ASR"],
    },
  ],

  education: [
    {
      id: "vit-chennai",
      degree: "Bachelor of Technology (B.Tech)",
      field: "Computer Science and Engineering (Specialization in AI/ML)",
      institution: "Vellore Institute of Technology (VIT), Chennai",
      location: "Chennai, India",
      period: "Sept 2021 — July 2025",
      grade: "CGPA: 9.33 / 10.0",
      coursework: [
        "Artificial Intelligence & Machine Learning",
        "Data Structures & Algorithms",
        "Object-Oriented Programming",
        "Database Management Systems",
        "Operating Systems",
        "Computer Networks",
      ],
      highlights: [
        "Graduated with a 9.33 CGPA in Computer Science and Engineering with AI/ML specialization.",
        "Published peer-reviewed research on Quantum Neural Networks (QNN) and Quantum Machine Learning (QML) in AVS Quantum Science (Impact Factor 5.1).",
        "Led the technical team at the OpenSource Programming Club (VIT), managing events and shipping impactful club web projects.",
      ],
    },
  ],

  achievementsAndExtracurriculars: [
    {
      id: "avs-quantum-pub",
      title: "Research Publication: Quantum Neural Networks (QNN) & QML",
      organization: "AVS Quantum Science (Peer-Reviewed International Journal)",
      date: "Research",
      type: "Publication",
      metric: "Impact Factor: 5.1",
      description:
        "Authored research on Quantum Neural Networks (QNN) and Quantum Machine Learning (QML), published in the peer-reviewed international journal AVS Quantum Science.",
      link: "https://doi.org/10.1116/5.0310187",
      linkLabel: "Read Research Article",
    },
    {
      id: "aws-ccp",
      title: "AWS Certified Cloud Practitioner",
      organization: "Amazon Web Services",
      date: "Certified",
      type: "Certification",
      metric: "ID: WGYS2XCBYNVEQF53",
      description:
        "Validated foundational cloud architecture, security, pricing, and core AWS infrastructure services knowledge.",
      link: "https://cp.certmetrics.com/amazon/en/public/verify/credential/WGYS2XCBYNVEQF53",
      linkLabel: "Verify Credential",
    },
    {
      id: "smartbridge-ds",
      title: "SmartBridge Applied Data Science",
      organization: "Google Developers / SmartBridge",
      date: "2023",
      type: "Certification",
      metric: "ID: Ext-AIML-2023-73177",
      description:
        "Completed applied data science certification backed by Google Developers covering end-to-end machine learning workflows.",
      link: "https://drive.google.com/file/d/1hINI-UJJhyaml8KJwGD7eVMwMuXFN3HN/view?usp=sharing",
      linkLabel: "View Certificate",
    },
    {
      id: "ospc-vit-lead",
      title: "Technical Team Lead — OpenSource Programming Club",
      organization: "Vellore Institute of Technology (VIT)",
      date: "Leadership",
      type: "Extracurricular",
      metric: "Club Website • Scraper • Crawler",
      description:
        "Managed events and led the technical team at the OpenSource Programming Club (VIT), delivering high-impact web projects including the Club Website, Twitter Scraper, and Web Crawler.",
    },
    {
      id: "linux-club-hackathon",
      title: "Linux Club 24Hr Hackathon — 4th Place",
      organization: "Linux Club (VIT)",
      date: "Hackathon",
      type: "Hackathon",
      metric: "4th Place Overall",
      description:
        "Designed and built a functional proxy server from scratch within 24 hours, securing 4th place in a competitive evaluation.",
    },
    {
      id: "sap-hackfest-2024",
      title: "SAP Hackfest 2024 Hackathon",
      organization: "SAP Hackfest",
      date: "2024",
      type: "Hackathon",
      metric: "Urban Wind Analytics",
      description:
        "Proposed a software solution for strategic placement of wind turbines in urban areas using spatial and environmental modeling.",
    },
    {
      id: "community-volunteering",
      title: "Digital Literacy Advocacy & Medical Camp Volunteering",
      organization: "Community Outreach",
      date: "Volunteering",
      type: "Extracurricular",
      metric: "Community Impact",
      description:
        "Advocated digital literacy within the local community and aided in organizing and running community medical camps.",
    },
  ],
};
