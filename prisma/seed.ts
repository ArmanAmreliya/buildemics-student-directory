import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export const SEED_STUDENTS = [
  {
    email: "aarav.sharma@student.buildemics.org",
    name: "Aarav Sharma",
    slug: "aarav-sharma",
    school: "National Public School, Indiranagar",
    grade: "Grade 11",
    location: "Bengaluru, India",
    headline: "AI & Urban Climate Modeling Researcher · Predicting Bengaluru Heat Islands",
    bio: "High school researcher passionate about applying satellite remote sensing and machine learning to urban climate resilience. Completed a 12-week Buildemics mentorship modeling micro-climate heat islands across Bengaluru wards.",
    skills: ["Python", "PyTorch", "QGIS", "Remote Sensing", "Climate Modeling", "Pandas"],
    subjects: ["Climate & Sustainability", "Artificial Intelligence", "Computer Science"],
    links: {
      github: "https://github.com/aarav-climate",
      linkedin: "https://linkedin.com/in/aarav-sharma-stem",
      website: "https://aaravsharma.dev",
    },
    isBuildemicsResearcher: true,
    mentorNote: "Buildemics Summer 2026 Cohort · Mentored by Dr. Kavita Rao (IISc Atmospheric Sciences)",
    projects: [
      {
        title: "Bengaluru Urban Heat Island Predictor",
        description:
          "Trained a U-Net model on Landsat-8 thermal bands and tree-canopy density to forecast ward-level surface temperatures with 1.2°C RMSE.",
        category: "Research",
        url: "https://github.com/aarav-climate/uhi-bengaluru",
        tags: ["Climate", "PyTorch", "Landsat-8", "GIS"],
        highlight: "IRIS National Science Fair Finalist 2026",
      },
      {
        title: "OpenAQI Ward Monitor",
        description:
          "Open-source dashboard aggregating low-cost PM2.5 sensor streams across 18 Bengaluru schools with real-time exposure alerts.",
        category: "Open Source",
        url: "https://github.com/aarav-climate/open-aqi",
        tags: ["IoT", "Python", "Air Quality"],
        highlight: "Adopted by 6 local schools",
      },
    ],
  },
  {
    email: "meera.iyer@student.buildemics.org",
    name: "Meera Iyer",
    slug: "meera-iyer",
    school: "The International School Bangalore (TISB)",
    grade: "Grade 12",
    location: "Bengaluru, India",
    headline: "Computational Biology & Low-Cost Antimicrobial Resistance Diagnostics",
    bio: "Exploring the intersection of bioinformatics and accessible healthcare. Under Buildemics PhD mentorship, built an interpretable ML pipeline to predict antibiotic resistance markers from whole-genome sequencing data.",
    skills: ["Python", "Bioinformatics", "Scikit-learn", "CRISPR", "R", "LaTeX"],
    subjects: ["Biotechnology & Medicine", "Artificial Intelligence"],
    links: {
      github: "https://github.com/meera-bio",
      scholar: "https://scholar.google.com/citations?user=meera-iyer-demo",
    },
    isBuildemicsResearcher: true,
    mentorNote: "Buildemics Spring 2026 Cohort · Mentored by Dr. Siddharth Menon (NCBS)",
    projects: [
      {
        title: "ResisScan: Rapid AMR Gene Classifier",
        description:
          "Lightweight gradient-boosted model identifying beta-lactamase resistance genes in Klebsiella pneumoniae isolates in under 4 seconds.",
        category: "Research",
        url: "https://github.com/meera-bio/resis-scan",
        tags: ["Bioinformatics", "Genomics", "Machine Learning"],
        highlight: "Preprint on bioRxiv High School Track",
      },
      {
        title: "FoldViz Interactive Protein Explorer",
        description:
          "Browser-based educational tool helping high school biology students visualize point mutations on enzyme active sites.",
        category: "Project",
        url: "https://github.com/meera-bio/foldviz",
        tags: ["Biology", "WebGL", "Education"],
      },
    ],
  },
  {
    email: "rohan.kulkarni@student.buildemics.org",
    name: "Rohan Kulkarni",
    slug: "rohan-kulkarni",
    school: "Delhi Public School, R.K. Puram",
    grade: "Grade 11",
    location: "New Delhi, India",
    headline: "Autonomous Robotics & Computer Vision for Agricultural Pest Detection",
    bio: "Hardware tinkerer and robotics builder focused on precision agriculture for smallholder farms. Built a solar-assisted rover prototype during my Buildemics research fellowship.",
    skills: ["C++", "ROS", "Arduino", "OpenCV", "Raspberry Pi", "Python"],
    subjects: ["Robotics & Hardware", "Computer Science", "Climate & Sustainability"],
    links: {
      github: "https://github.com/rohan-robotics",
      linkedin: "https://linkedin.com/in/rohan-kulkarni-robotics",
    },
    isBuildemicsResearcher: true,
    mentorNote: "Buildemics Summer 2026 Cohort · Mentored by Dr. Ananya Verma (IIT Delhi Robotics)",
    projects: [
      {
        title: "AgroScout Autonomous Crop Rover",
        description:
          "Low-cost 4WD rover running quantized YOLOv8n on Raspberry Pi 5 to detect early-stage tomato leaf blight offline in the field.",
        category: "Research",
        url: "https://github.com/rohan-robotics/agroscout",
        tags: ["Robotics", "Computer Vision", "Edge AI"],
        highlight: "92.4% field detection accuracy",
      },
    ],
  },
  {
    email: "ananya.desai@student.buildemics.org",
    name: "Ananya Desai",
    slug: "ananya-desai",
    school: "Dhirubhai Ambani International School",
    grade: "Grade 12",
    location: "Mumbai, India",
    headline: "Astrophysics & Exoplanet Transit Light-Curve Analysis with Deep Learning",
    bio: "Amateur astronomer and data scientist hunting for exoplanet candidates in TESS photometry archives. Published a reproducible transit-vetting pipeline with my Buildemics PhD mentor.",
    skills: ["Python", "TensorFlow", "Astropy", "Data Science", "NumPy", "LaTeX"],
    subjects: ["Physics & Astronomy", "Artificial Intelligence"],
    links: {
      github: "https://github.com/ananya-astro",
      website: "https://ananyadesai.space",
    },
    isBuildemicsResearcher: true,
    mentorNote: "Buildemics Winter 2025 Cohort · Mentored by Dr. Vikram Sethi (IUCAA Pune)",
    projects: [
      {
        title: "TESS-Net: False-Positive Exoplanet Vetting",
        description:
          "1D-CNN classifier trained on 14,000 TESS light curves to separate eclipsing binaries from genuine planetary transits.",
        category: "Publication",
        url: "https://github.com/ananya-astro/tess-net",
        tags: ["Astrophysics", "Deep Learning", "TESS"],
        highlight: "Published in Journal of Emerging Investigators",
      },
    ],
  },
  {
    email: "kabir.malhotra@student.buildemics.org",
    name: "Kabir Malhotra",
    slug: "kabir-malhotra",
    school: "Modern School, Barakhamba Road",
    grade: "Grade 10",
    location: "New Delhi, India",
    headline: "Full-Stack EdTech & Indic Language Voice Tutors for Rural Classrooms",
    bio: "Building accessible voice-first learning tools for first-generation smartphone users. Passionate about speech recognition in Hindi and Marathi.",
    skills: ["TypeScript", "React", "Next.js", "Node.js", "Python", "NLP"],
    subjects: ["Computer Science", "Economics & Social Impact"],
    links: {
      github: "https://github.com/kabir-edtech",
    },
    isBuildemicsResearcher: false,
    mentorNote: "",
    projects: [
      {
        title: "BhashaBuddy Voice Math Tutor",
        description:
          "WhatsApp & web voice assistant that walks middle-school students through NCERT algebra problems in conversational Hindi.",
        category: "Project",
        url: "https://github.com/kabir-edtech/bhashabuddy",
        tags: ["EdTech", "NLP", "Next.js"],
        highlight: "400+ weekly active students in pilot",
      },
    ],
  },
  {
    email: "diya.nair@student.buildemics.org",
    name: "Diya Nair",
    slug: "diya-nair",
    school: "Choice School, Kochi",
    grade: "Grade 11",
    location: "Kochi, India",
    headline: "Coastal Ecology & Mangrove Carbon Sequestration Mapping",
    bio: "Studying how Kerala's mangrove restoration zones sequester blue carbon using Sentinel-2 imagery and field water-salinity sampling.",
    skills: ["Python", "QGIS", "Remote Sensing", "Climate Modeling", "R"],
    subjects: ["Climate & Sustainability", "Biotechnology & Medicine"],
    links: {
      github: "https://github.com/diya-mangroves",
      linkedin: "https://linkedin.com/in/diya-nair-ecology",
    },
    isBuildemicsResearcher: false,
    mentorNote: "",
    projects: [
      {
        title: "BlueCarbon Kerala Atlas",
        description:
          "Interactive spatial map estimating above-ground biomass and carbon storage across 120 hectares of Vembanad mangrove wetlands.",
        category: "Research",
        url: "https://github.com/diya-mangroves/bluecarbon-atlas",
        tags: ["Climate", "Mangroves", "GIS", "Carbon"],
      },
    ],
  },
  {
    email: "vivaan.patel@student.buildemics.org",
    name: "Vivaan Patel",
    slug: "vivaan-patel",
    school: "Navrachana International School",
    grade: "Grade 12",
    location: "Vadodara, India",
    headline: "Embedded IoT & Smart Solar Microgrid Load Balancing",
    bio: "Electrical engineering enthusiast designing low-cost MPPT charge controllers and peer-to-peer solar energy sharing algorithms for rural microgrids.",
    skills: ["C++", "Arduino", "Python", "MATLAB", "FastAPI"],
    subjects: ["Robotics & Hardware", "Climate & Sustainability"],
    links: {
      github: "https://github.com/vivaan-solar",
    },
    isBuildemicsResearcher: false,
    mentorNote: "",
    projects: [
      {
        title: "SunShare Microgrid Simulator",
        description:
          "Hardware-in-the-loop testbed simulating battery dispatch across 10 households to reduce diesel backup usage by 38%.",
        category: "Project",
        url: "https://github.com/vivaan-solar/sunshare",
        tags: ["Solar", "Microgrid", "IoT", "Climate"],
      },
    ],
  },
  {
    email: "sana.qureshi@student.buildemics.org",
    name: "Sana Qureshi",
    slug: "sana-qureshi",
    school: "La Martiniere for Girls",
    grade: "Grade 11",
    location: "Kolkata, India",
    headline: "Behavioral Economics & Microfinance Repayment Analytics",
    bio: "Investigating how flexible repayment schedules impact women-led micro-enterprises in West Bengal using survey data and causal inference.",
    skills: ["R", "Python", "Pandas", "Data Science", "SQL", "LaTeX"],
    subjects: ["Economics & Social Impact", "Computer Science"],
    links: {
      linkedin: "https://linkedin.com/in/sana-qureshi-econ",
      github: "https://github.com/sana-econ",
    },
    isBuildemicsResearcher: false,
    mentorNote: "",
    projects: [
      {
        title: "FlexiLoan Causal Impact Study",
        description:
          "Analyzed 1,200 anonymized SHG loan records using difference-in-differences to quantify default reduction under seasonal grace periods.",
        category: "Research",
        url: "https://github.com/sana-econ/flexiloan-study",
        tags: ["Economics", "Causal Inference", "R"],
      },
    ],
  },
  {
    email: "ishaan.reddy@student.buildemics.org",
    name: "Ishaan Reddy",
    slug: "ishaan-reddy",
    school: "Chirec International School",
    grade: "Grade 12",
    location: "Hyderabad, India",
    headline: "Quantum Circuit Simulation & Variational Algorithms Explorer",
    bio: "High schooler obsessed with quantum computing, linear algebra, and building visual simulators that make quantum gates intuitive.",
    skills: ["Python", "TypeScript", "React", "NumPy", "C++"],
    subjects: ["Physics & Astronomy", "Computer Science"],
    links: {
      github: "https://github.com/ishaan-quantum",
      website: "https://ishaanquantum.io",
    },
    isBuildemicsResearcher: false,
    mentorNote: "",
    projects: [
      {
        title: "QubitPlayground Browser Simulator",
        description:
          "Interactive Bloch-sphere and 8-qubit circuit visualizer with step-by-step statevector probabilities.",
        category: "Open Source",
        url: "https://github.com/ishaan-quantum/qubit-playground",
        tags: ["Quantum", "TypeScript", "Physics"],
        highlight: "1.1k stars on GitHub",
      },
    ],
  },
  {
    email: "tara.menon@student.buildemics.org",
    name: "Tara Menon",
    slug: "tara-menon",
    school: "Greenwood High International School",
    grade: "Grade 10",
    location: "Bengaluru, India",
    headline: "Assistive AI & Real-Time Sign Language Translation on Mobile",
    bio: "Building inclusive computer vision tools for the deaf and hard-of-hearing community. Focused on Indian Sign Language (ISL) gesture recognition.",
    skills: ["Python", "OpenCV", "TensorFlow", "React", "Figma"],
    subjects: ["Artificial Intelligence", "Computer Science", "Economics & Social Impact"],
    links: {
      github: "https://github.com/tara-isl",
    },
    isBuildemicsResearcher: false,
    mentorNote: "",
    projects: [
      {
        title: "SignBridge ISL Translator",
        description:
          "MediaPipe + LSTM mobile web app translating 120 common Indian Sign Language phrases to spoken audio in real time.",
        category: "Project",
        url: "https://github.com/tara-isl/signbridge",
        tags: ["Accessibility", "Computer Vision", "ISL"],
        highlight: "Winner, Bengaluru Youth Hack 2026",
      },
    ],
  },
];

export async function runSeed() {
  // Create Admin account for evaluators
  await prisma.user.upsert({
    where: { email: "admin@buildemics.com" },
    update: {},
    create: {
      email: "admin@buildemics.com",
      name: "Buildemics Admin",
      passwordHash: hashPassword("buildemics2026"),
      role: "admin",
    },
  });

  // Create Demo Student account (Arman Amreliya — starts with draft profile so reviewer can test consent & AI upload)
  const demoUser = await prisma.user.upsert({
    where: { email: "demo@buildemics.com" },
    update: { name: "Arman Amreliya" },
    create: {
      email: "demo@buildemics.com",
      name: "Arman Amreliya",
      passwordHash: hashPassword("student2026"),
      role: "student",
    },
  });

  const existingDemoProfile = await prisma.profile.findUnique({
    where: { userId: demoUser.id },
  });

  const armanData = {
    slug: "arman-amreliya",
    name: "Arman Amreliya",
    school: "LDCE Ahmedabad (GTU)",
    grade: "B.E. CE (2023–27)",
    location: "Ahmedabad, India",
    headline:
      "Software Engineer & Full-Stack AI Builder · Next.js, GraphQL, PostgreSQL & GenAI",
    bio: "Computer Engineering undergraduate at LDCE Ahmedabad (CPI 8.34), Google Student Ambassador, and Project Lead Developer at Vyoma Learning Systems. Experienced in building real-time AI SaaS products, procurement ERPs, and scalable full-stack systems with Next.js, TypeScript, GraphQL, Prisma, and AWS.",
    skills: JSON.stringify([
      "TypeScript",
      "JavaScript",
      "Next.js",
      "React.js",
      "Python",
      "Java",
      "C++",
      "Node.js",
      "GraphQL",
      "PostgreSQL",
      "Prisma",
      "Docker",
    ]),
    subjects: JSON.stringify([
      "Computer Science",
      "Artificial Intelligence",
      "Full-Stack Engineering",
    ]),
    links: JSON.stringify({
      github: "https://github.com/ArmanAmreliya",
      linkedin: "https://linkedin.com/in/ArmanAmreliya",
      website: "https://aicruiter.me",
    }),
    consentPublic: false,
    hideEmail: true,
  };

  const armanProjects = [
    {
      title: "AIcruiter — Real-Time AI Recruitment Platform",
      description:
        "Built an AI-powered recruitment platform using Next.js and GraphQL with real-time WebSocket audio interviews and optimized PostgreSQL/Prisma connection handling.",
      category: "Project",
      url: "https://aicruiter.me",
      tags: JSON.stringify(["Next.js", "GraphQL", "WebSockets", "PostgreSQL"]),
      highlight: "Full-Stack Lead Engineer",
    },
    {
      title: "Vendor Bridge — Role-Based Procurement ERP",
      description:
        "Built a role-based procurement ERP using React.js supporting 4+ core workflow stages from RFQ creation and quotations to invoice and payment auditing.",
      category: "Project",
      url: "https://github.com/ArmanAmreliya",
      tags: JSON.stringify(["React.js", "ERP", "Procurement"]),
      highlight: "4+ Core Workflow Stages",
    },
    {
      title: "Vyoma Learning Systems — Production SaaS Features",
      description:
        "Delivered 3+ production SaaS features as Project Lead Developer, driving code reviews, API integration, performance optimization, and automated CI/CD workflows.",
      category: "Project",
      url: "",
      tags: JSON.stringify(["SaaS", "CI/CD", "API Integration"]),
      highlight: "Project Lead Developer (2025–26)",
    },
    {
      title: "6DOF Robotic Arm & FinTech Hackathon Systems",
      description:
        "Secured SSIP engineering grants for 2 projects; FinTech Domain Winner at Craftathon, Vikas Saptah National Hackathon Finalist, and 1st Runner-Up at Lakshya 2.0 TechFest 2026.",
      category: "Research",
      url: "https://github.com/ArmanAmreliya",
      tags: JSON.stringify(["Robotics", "FinTech", "SSIP Grant"]),
      highlight: "Google Student Ambassador · SSIP Grant",
    },
  ];

  if (!existingDemoProfile) {
    await prisma.profile.create({
      data: {
        userId: demoUser.id,
        ...armanData,
        projects: { create: armanProjects },
      },
    });
  } else {
    await prisma.project.deleteMany({
      where: { profileId: existingDemoProfile.id },
    });
    await prisma.profile.update({
      where: { id: existingDemoProfile.id },
      data: {
        ...armanData,
        projects: { create: armanProjects },
      },
    });
  }

  for (const s of SEED_STUDENTS) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        email: s.email,
        name: s.name,
        passwordHash: hashPassword("buildemics-seed-2026"),
        role: "student",
      },
    });

    const existing = await prisma.profile.findUnique({
      where: { userId: user.id },
    });

    if (!existing) {
      await prisma.profile.create({
        data: {
          userId: user.id,
          slug: s.slug,
          name: s.name,
          school: s.school,
          grade: s.grade,
          location: s.location,
          headline: s.headline,
          bio: s.bio,
          skills: JSON.stringify(s.skills),
          subjects: JSON.stringify(s.subjects),
          links: JSON.stringify(s.links),
          consentPublic: true,
          hideSchool: false,
          hideGrade: false,
          hideEmail: true,
          isBuildemicsResearcher: s.isBuildemicsResearcher,
          mentorNote: s.mentorNote,
          aiGeneratedAt: new Date(),
          projects: {
            create: s.projects.map((p) => ({
              title: p.title,
              description: p.description,
              category: p.category,
              url: p.url,
              tags: JSON.stringify(p.tags),
              highlight: (p as { highlight?: string }).highlight ?? "",
            })),
          },
        },
      });
    }
  }
}

if (require.main === module) {
  runSeed()
    .then(() => {
      console.log("Seeded Buildemics Student Directory successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
