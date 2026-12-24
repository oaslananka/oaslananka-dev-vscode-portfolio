interface SearchCopy {
  title: string;
  description: string;
}

const PROJECT_SEARCH_COPY: Readonly<Record<string, SearchCopy>> = {
  'sismo-smart': {
    title: 'Sismo Smart: Building Motion Monitoring Case Study',
    description:
      'Sismo Smart is a building-motion recording and structural monitoring case study covering sensing hardware, edge acquisition, secure telemetry and qualified engineering review.',
  },
  'kicad-mcp-pro': {
    title: 'KiCad MCP Pro: MCP Server for AI Agents',
    description:
      'KiCad MCP Pro is an MCP server that lets AI agents inspect, edit and validate KiCad projects with native ERC/DRC checks and gated manufacturing exports.',
  },
  'sky-track-vision': {
    title: 'SkyTrackVision: Edge Vision Tracking and Control',
    description:
      'SkyTrackVision is an edge computer-vision research framework that composes YOLOv8 perception, Kalman tracking, cascade PID control and LLM mission planning in AirSim.',
  },
  adxl355: {
    title: 'ADXL355 Driver Family for Embedded Systems',
    description:
      'The ADXL355 driver family keeps one shared register model and consistent sensor APIs across C, C++, Python, Rust, Node.js and Go.',
  },
  'kicad-studio-kit': {
    title: 'KiCad Studio Kit: KiCad Extension for VS Code',
    description:
      'KiCad Studio Kit is a VS Code extension for navigating KiCad workspaces, inspecting design data and connecting editor workflows to KiCad MCP Pro.',
  },
  'easyeda-mcp-pro': {
    title: 'EasyEDA MCP Pro: MCP Server for AI Agents',
    description:
      'EasyEDA MCP Pro is an MCP server and local bridge that lets AI agents inspect, validate and deliberately modify EasyEDA Pro hardware projects under profile gates.',
  },
  'iot-cloud-monitor': {
    title: 'IoT Cloud Monitor: Device Telemetry REST API',
    description:
      'IoT Cloud Monitor is a staging-ready Express REST API for authenticated, owner-scoped IoT devices and numeric telemetry stored in MongoDB.',
  },
  boardreadyops: {
    title: 'BoardReadyOps: KiCad Manufacturing Release Pipeline',
    description:
      'BoardReadyOps is a local-first KiCad hardware review and manufacturing-release pipeline with policy-as-code checks, pull-request diffs and reviewable release evidence.',
  },
  zaptrace: {
    title: 'ZapTrace: Verification-First EDA Kernel',
    description:
      'ZapTrace is an experimental, verification-first EDA kernel with a Python SDK, CLI, MCP server and REST API for checking and exporting electronic circuits.',
  },
  fovux: {
    title: 'Fovux: YOLO Edge AI Workbench',
    description:
      'Fovux is a local-first YOLO workbench for dataset inspection, training, evaluation and edge export through Python, MCP and Fovux Studio for VS Code.',
  },
};

const ARTICLE_SEARCH_COPY: Readonly<Record<string, SearchCopy>> = {
  'ai-ready-mcp-server-for-kicad': {
    title: 'Building an AI-Ready MCP Server for KiCad',
    description:
      'How a Model Context Protocol server turns KiCad schematic, PCB and manufacturing workflows into typed tools an AI agent can inspect and call.',
  },
  'production-first-edge-ai': {
    title: 'Production-First Edge AI: Lessons from the Field',
    description:
      'Field lessons for production edge AI systems: offline buffering, device health, observability, failure handling, deployment and recovery beyond the model.',
  },
  'safe-ai-assisted-kicad-workflows': {
    title: 'Designing Safe AI-Assisted KiCad Workflows',
    description:
      'A practical architecture for letting AI inspect and assist with KiCad PCB work without confusing tool execution with engineering approval.',
  },
  'edge-vision-tracking-control-pipeline': {
    title: 'Edge Vision Tracking Pipeline: From Detection to Control',
    description:
      'How detection, state estimation, visual servoing, safety checks and an LLM mission layer fit together in an edge vision pipeline without sharing one timing loop.',
  },
  'cross-language-sensor-driver-design': {
    title: 'Cross-Language Sensor Driver Design for ADXL355',
    description:
      'How a shared register specification, transport boundary and golden vectors keep C, Python, Rust, Node.js and Go ADXL355 drivers aligned.',
  },
};

function resolveSearchCopy(
  table: Readonly<Record<string, SearchCopy>>,
  slug: string,
  fallback: SearchCopy,
): SearchCopy {
  return table[slug] ?? fallback;
}

export function projectSearchCopy(project: {
  slug: string;
  title: string;
  description: string;
}): SearchCopy {
  return resolveSearchCopy(PROJECT_SEARCH_COPY, project.slug, {
    title: project.title,
    description: project.description,
  });
}

export function articleSearchCopy(post: {
  slug: string;
  title: string;
  excerpt: string;
}): SearchCopy {
  return resolveSearchCopy(ARTICLE_SEARCH_COPY, post.slug, {
    title: post.title,
    description: post.excerpt,
  });
}

export function listedProjectSearchSlugs(): string[] {
  return Object.keys(PROJECT_SEARCH_COPY);
}

export function listedArticleSearchSlugs(): string[] {
  return Object.keys(ARTICLE_SEARCH_COPY);
}
