-- Refresh public summaries so search snippets and case-study openings match
-- the queries people actually use. Product titles stay unchanged.
-- Each update is gated on the previously published wording so later owner
-- edits are preserved.

UPDATE "projects"
SET
  "description" = $search$Sismo Smart is a building-motion recording and structural monitoring case study covering sensing hardware, edge acquisition, secure telemetry and qualified engineering review.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'sismo-smart'
  AND "description" = $search$An engineering case study of Sismo Smart's proposed building-motion recording and structural monitoring system, spanning sensing, edge data acquisition, secure telemetry and qualified review.$search$;

UPDATE "projects"
SET
  "description" = $search$KiCad MCP Pro is an MCP server that lets AI agents inspect, edit and validate KiCad projects with native ERC/DRC checks and gated manufacturing exports.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'kicad-mcp-pro'
  AND "description" = $search$An AI-ready MCP server and desktop workflow for inspecting, editing and validating KiCad projects with explicit engineering quality gates.$search$;

UPDATE "projects"
SET
  "description" = $search$SkyTrackVision is an edge computer-vision research framework that composes YOLOv8 perception, Kalman tracking, cascade PID control and LLM mission planning in AirSim.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'sky-track-vision'
  AND "description" = $search$A research framework that composes YOLOv8 perception, Kalman tracking, cascade PID control and LLM mission planning in AirSim.$search$;

UPDATE "projects"
SET
  "description" = $search$The ADXL355 driver family keeps one shared register model and consistent sensor APIs across C, C++, Python, Rust, Node.js and Go.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'adxl355'
  AND "description" = $search$A transport-agnostic ADXL355 driver family with a shared register model and consistent APIs across six languages.$search$;

UPDATE "projects"
SET
  "description" = $search$KiCad Studio Kit is a VS Code extension for navigating KiCad workspaces, inspecting design data and connecting editor workflows to KiCad MCP Pro.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'kicad-studio-kit'
  AND "description" = $search$A released VS Code extension for navigating KiCad workspaces, inspecting design data and connecting editor workflows to KiCad MCP Pro.$search$;

UPDATE "projects"
SET
  "description" = $search$EasyEDA MCP Pro is an MCP server and local bridge that lets AI agents inspect, validate and deliberately modify EasyEDA Pro hardware projects under profile gates.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'easyeda-mcp-pro'
  AND "description" = $search$A profile-gated MCP server and local bridge for inspecting, validating and deliberately modifying EasyEDA Pro hardware projects.$search$;

UPDATE "projects"
SET
  "description" = $search$IoT Cloud Monitor is a staging-ready Express REST API for authenticated, owner-scoped IoT devices and numeric telemetry stored in MongoDB.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'iot-cloud-monitor'
  AND "description" = $search$A staging-ready Express REST API for authenticated, owner-scoped IoT devices and numeric telemetry stored in MongoDB.$search$;

UPDATE "projects"
SET
  "description" = $search$BoardReadyOps is a local-first KiCad hardware review and manufacturing-release pipeline with policy-as-code checks, pull-request diffs and reviewable release evidence.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'boardreadyops'
  AND "description" = $search$Local-first KiCad hardware review and manufacturing-release tooling: policy-as-code checks, pull-request engineering diffs, and reviewable release evidence.$search$;

UPDATE "projects"
SET
  "description" = $search$ZapTrace is an experimental, verification-first EDA kernel with a Python SDK, CLI, MCP server and REST API for checking and exporting electronic circuits.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'zaptrace'
  AND "description" = $search$Experimental, verification-first EDA kernel with a Python SDK, CLI, MCP server and REST API for designing, checking and exporting electronic circuits.$search$;

UPDATE "projects"
SET
  "description" = $search$Fovux is a local-first YOLO workbench for dataset inspection, training, evaluation and edge export through Python, MCP and Fovux Studio for VS Code.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'fovux'
  AND "description" = $search$Local-first YOLO workbench for inspecting datasets, training and evaluating models, and preparing edge exports through Python, MCP and Fovux Studio for VS Code.$search$;

UPDATE "posts"
SET
  "excerpt" = $search$How a Model Context Protocol server turns KiCad schematic, PCB and manufacturing workflows into typed tools an AI agent can inspect and call.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'ai-ready-mcp-server-for-kicad'
  AND "excerpt" = $search$Why I wrapped KiCad in a Model Context Protocol server — and how it turns schematic, PCB and manufacturing workflows into tools an AI agent can actually use.$search$;

UPDATE "posts"
SET
  "excerpt" = $search$Field lessons for production edge AI systems: offline buffering, device health, observability, failure handling, deployment and recovery beyond the model.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'production-first-edge-ai'
  AND (
    "excerpt" = $search$Lessons from connected and embedded systems, including recent edge AI work, on observability, failure handling, deployment, and recovery beyond the model.$search$
    OR "excerpt" = $search$Building connected and embedded systems, including recent edge-AI products, taught me that the model is the easy part. Here is what makes field deployments survive.$search$
  );

UPDATE "posts"
SET
  "excerpt" = $search$A practical architecture for letting AI inspect and assist with KiCad PCB work without confusing tool execution with engineering approval.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'safe-ai-assisted-kicad-workflows'
  AND "excerpt" = $search$A practical architecture for letting AI inspect and assist with PCB work without confusing tool execution with engineering approval.$search$;

UPDATE "posts"
SET
  "excerpt" = $search$How detection, state estimation, visual servoing, safety checks and an LLM mission layer fit together in an edge vision pipeline without sharing one timing loop.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'edge-vision-tracking-control-pipeline'
  AND "excerpt" = $search$How detection, state estimation, visual servoing, safety checks and an LLM mission layer fit together without sharing one timing loop.$search$;

UPDATE "posts"
SET
  "excerpt" = $search$How a shared register specification, transport boundary and golden vectors keep C, Python, Rust, Node.js and Go ADXL355 drivers aligned.$search$,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "slug" = 'cross-language-sensor-driver-design'
  AND "excerpt" = $search$A shared register specification, transport boundary and golden vectors can keep C, Python, Rust, Node.js and Go implementations aligned.$search$;

UPDATE "site_settings"
SET
  "keywords" = $search$["Osman Aslan","edge ai engineer","computer vision engineer","embedded systems engineer","iot systems","device to cloud","AI-assisted EDA","Model Context Protocol","KiCad automation","KiCad MCP server","EasyEDA MCP server","sensor driver development","structural health monitoring","building motion monitoring"]$search$::jsonb,
  "updated_at" = now(),
  "revision" = "revision" + 1
WHERE "id" = 1
  AND "keywords" = $search$["Osman Aslan","edge ai engineer","computer vision engineer","embedded systems engineer","iot systems","device to cloud","AI-assisted EDA","Model Context Protocol","KiCad automation","sensor driver development","structural health monitoring","building motion monitoring"]$search$::jsonb;
