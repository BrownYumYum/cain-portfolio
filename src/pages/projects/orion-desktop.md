---
layout: ../../layouts/ProjectLayout.astro
title: "ORION Desktop — Starforge Edition"
description: "Native Windows local AI application with model management, measured inference performance and customizable assistant identity."
category: "Desktop software · Local AI"
---

# ORION Desktop — Starforge Edition

**Version 0.2.3 · Development preview · December 2, 2026**

ORION Desktop is a native Windows local-first AI application. It combines a React and TypeScript interface with Rust and Tauri, bringing local model inference, streaming chat, model management and performance diagnostics together in one application.

## Implemented and observed

- **Two inference paths:** Direct Ollama chat and an optional OpenClaw gateway. Changing engines separates conversation history. Direct inference has been exercised with DeepSeek Coder V2 16B, Gemma 4 12B and Llama 3.1 8B.
- **Model Hub:** Installed model discovery, model selection, preload, loaded-model status, configurable retention, and unload controls.
- **Native chat:** Incremental responses, Markdown, syntax-highlighted code, local conversation storage, and cancellation controls.
- **Performance instrumentation:** First visible text, end-to-end duration, Ollama model load and prompt processing, token count and generation throughput.
- **Resource monitoring:** NVIDIA utilization, device-wide memory, temperature, power, reported model VRAM allocation and a high-occupancy warning.
- **Identity and personality:** Direct-chat system instructions identify ORION as an application developed by Cain Macias and credit the underlying model developer. Professional, conversational, coding and tutor profiles plus custom instructions are implemented. Llama identity and tutor behavior were observed in v0.2.3; other models and custom instructions still need verification.

## Engineering investigation: cold versus warm inference

I instrumented responses to identify why the first visible text was delayed. In a DeepSeek cold run, model loading took 69.57 seconds. A subsequent warm run reported 0.04 seconds of loading and first visible text in 0.55 seconds. I added preload and retention controls to make the startup cost explicit.

| Observed run | First visible text | Model loading | Generation speed | Total time |
| --- | ---: | ---: | ---: | ---: |
| DeepSeek cold | 72.03 s | 69.57 s | 33.4 tok/s | 103.84 s |
| DeepSeek warm | 0.55 s | 0.04 s | 35.3 tok/s | 28.87 s |
| DeepSeek preloaded | 1.20 s | 0.05 s | 34.8 tok/s | 22.40 s |
| Gemma 4 12B | 17.86 s | 0.01 s | 37.9 tok/s | 42.30 s |
| Llama 3.1 8B tutor | 0.48 s | 0.01 s | 23.8 tok/s | 26.60 s |

These are single observed runs with different prompts, on a Windows laptop with an NVIDIA RTX 5070 Ti Laptop GPU and 12 GB VRAM. They are not controlled cross-model benchmarks or guaranteed performance. Preload duration is excluded from the preloaded response measurement. Retention consumes memory; device-wide GPU readings are not per-process attribution.

## Technical design and boundaries

React handles conversation and Model Hub presentation. The native Rust backend communicates with local inference services. Direct Ollama chat does not grant agent tools; OpenClaw retains its separately configured permissions. The identity is supplied through system instructions, not newly trained model weights. Responses can contain inaccuracies.

## Next steps

Agent control and explicit tool approval, CPU and RAM telemetry, broader hardware support, application security hardening, and a validated public installer remain development goals. The preview is not a production-certified release.

## Related project

[ORION Jr. — Portfolio Assistant](/projects/orion-portfolio-ai/) is a separate serverless web application that answers questions about my public work. It is not a browser connection to my local laptop or a hosted version of the desktop models.
