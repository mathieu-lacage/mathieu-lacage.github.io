subtitle/motto is "Build Your Own SLM", BYOS.

I want to talk about naw, utrain and some of its subprojects/containers. https://gitlab.inria.fr/utrain/ (the chess and translate projects have not been published yet).

I will also talk about emk (~/code/emk).

project objecives
-----------------

1. Make it trivial for end users to build their own SLM locally on consumer hardware
2. Target consumer hardware: one RTX5090 (32G VRAM), 1 to 2TB of disk, gigabit fiber
   network connection.

Target workflow 
---------------

(we should take real commands from utrain documentation)

```
pip install utrain
docker download https://...
utrain image add xxxx
utrain run create ...
utrain run start ...
utrain tui (monitor)
utrain export ...
```

How it works
------------

1. dependencies: nvidia kernel drivers, container code, and podman
2. one image: contains cuda + code to download training data, preprocess it, train, track metrics
   via wandb API + code to implement utrain protocol (CLI commands to expose image stages, conifguration
   options, metrics available, etc.)
3. utrain orchestrate "runs": one image version, configuration options, tracks run progress:
   - uses naw to inject a wandb-compatible API implementation to store container metrics locally rather
     than call remote wandb servers
   - uses nvidia-container to manage host GPU access for image container
   - uses podman to isolate image from host filesystem, expose host network, manage access to per-run data
     storage
   - tracks run history, branching, content data store
   - provides sweep management
   - provides a TUI to monitor live runs metrics,

working containers
------------------

- chess: a chess playing bot that gets to 1500 ELO rapid: https://lichess.org/@/utrain-chess-bot
- po-translate: translate application UI strings. Input is po files. Currently built for french and russian
- ongoing mellum: coding agent

Performance
-----------


Objective: 1 week training run. roughly, 350W*24*7 Wh. 
Problem: SLM training is not so efficient because model is small so, matrices used in
matrix multiplications are small so hardware usage is lower (both MFU and MBU). Typically,
down to 25% or 40%. 

Ideally, we would present a back of the envelope estimation of the impact of kernel launch and 
non-fused kernels on training MFU

So, we need less FLOPs to train but our efficiency goes down, so, the gain is not amazing.

We want to improve MFU/MBU at small-scale

-> EMK (Egide Mega Kernel): single kernel launch per forward/backward pass


EMK
---

C++ CUDA kernels are a nightmare to write, read, main/debug: crazy mix of:
  - C  macro #ifdefs and
  - compiler unroll directives
  - C++ template headers
  - cute C++ template library use
  - inline assembly
--> you still need to diassemble the output to check that the compiler did
    not screw you over by spilling registers, etc.
--> it's a way to write assembly in C++


pyptx:
======

pros:
  - only python: no macros, no templates
  - only assembly semantics: we don't need to guess what the compiler will do
  - python-DSL that is less verbose/easier to read than bare assembly
cons:
  - unsure about its maintenance status: submited a few PRs to see if they will be
    reviewed/merged.

inference:
==========
  - Qwen 3.8 27B, NVFP4, 4bit for weights, 8bit for activation
  - RTX 5090 
  - working pipeline end to end, llvm performance comparison 
  - next step is to optimize this usecase until we hit SOTA
  - after, we start work on backward

Open questions
--------------

- can we get better performance than pytorch compiled kernels ?
- Impact on numerical stability. Easy to verify during inference
  because there is an easy reference. Harder to assess the impact
  on training.




