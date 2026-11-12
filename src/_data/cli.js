// Demos for the homepage terminal. Output follows the real `orionpod` formats;
// the numbers are examples.
//
// A line is a string, or an object:
//   { text, cls }            cls: dim | ok | accent | warn
//   { stream: "..." }        typed out word by word, like a model reply
//   { progress: "770.3 MB" } a download bar that fills up
export default [
  {
    group: "Models",
    items: [
      {
        id: "pull",
        blurb: "Download from Hugging Face",
        command: "orionpod pull bartowski/Llama-3.2-1B-Instruct-GGUF",
        lines: [
          "Pulling Llama-3.2-1B-Instruct-Q4_K_M.gguf (770.3 MB)",
          { progress: "770.3 MB" },
          {
            text: "Downloaded Llama-3.2-1B-Instruct-Q4_K_M. Run it with `orionpod run Llama-3.2-1B-Instruct-Q4_K_M`.",
            cls: "ok",
          },
        ],
      },
      {
        id: "import",
        blurb: "Link models from other apps",
        command: "orionpod import",
        lines: [
          {
            text: "Linked 4 model(s) in place (23.1 GB not copied). Removing them in OrionPod never deletes the files.",
            cls: "ok",
          },
        ],
      },
      {
        id: "fit",
        blurb: "How a model fits this machine",
        command: "orionpod fit qwen3-coder",
        lines: [
          { text: "qwen3-coder — fits", cls: "ok" },
          "Device: Apple M3 Pro (21.4 GB free of 36.0 GB)",
          "  • Fits: about 19.6 GB needed of 21.4 GB available",
          "  • Each token of context costs 54 KB of KV cache; 32768 tokens fit beside 17.8 GB of weights",
          "",
          {
            text: "Suggested: orionpod serve --model qwen3-coder --ctx-size 32768",
            cls: "accent",
          },
        ],
      },
    ],
  },
  {
    group: "Run",
    items: [
      {
        id: "run",
        blurb: "Chat in the terminal",
        command: 'orionpod run llama-3.2-1b "Explain mmap in one line"',
        lines: [
          {
            stream:
              "mmap maps a file into memory, so the OS loads each page only when you touch it.",
          },
        ],
      },
      {
        id: "serve",
        blurb: "One model on its own port",
        command: "orionpod serve --model qwen3-coder",
        lines: [
          { text: "OrionPod serving on http://127.0.0.1:8420", cls: "ok" },
          "  OpenAI base URL:    http://127.0.0.1:8420/v1",
          "  Anthropic base URL: http://127.0.0.1:8420",
          "  Model:              qwen3-coder (loading)",
          "  Metrics:            http://127.0.0.1:8420/metrics",
          "  Log:                ~/.orionpod/logs/instances/serve-48213.log",
          { text: "Press Ctrl-C to stop.", cls: "dim" },
        ],
      },
      {
        id: "gateway",
        blurb: "Every model behind one port",
        command: "orionpod gateway",
        lines: [
          { text: "OrionPod gateway on http://127.0.0.1:8400", cls: "ok" },
          "  OpenAI base URL:    http://127.0.0.1:8400/v1  (routed by the request's model)",
          "  Anthropic base URL: http://127.0.0.1:8400",
          "  Instances start on demand and stop after 900s idle.",
          { text: "Press Ctrl-C to stop.", cls: "dim" },
        ],
      },
      {
        id: "launch",
        blurb: "Coding agents on a local model",
        command: "orionpod launch claude --model qwen3-coder",
        lines: [
          "Starting Claude Code with qwen3-coder (port 8420, 32768-token context)",
          "",
          {
            text: "# Claude Code opens here, talking to the model on your machine",
            cls: "dim",
          },
        ],
      },
    ],
  },
  {
    group: "Monitor",
    items: [
      {
        id: "ps",
        blurb: "Every running instance",
        command: "orionpod ps",
        lines: [
          {
            text: "PORT  PID    MODEL         STATE     ORIGIN    CTX    TOK/S  UPTIME   REQUESTS  MEMORY",
            cls: "dim",
          },
          "8420  48213  qwen3-coder   busy (1)  terminal  32768  41.2   2h 14m   318       ~18.4 GB",
          "8421  48377  llama-3.2-1b  idle      app       32768  96.5   38m 12s  42        ~1.3 GB",
          "8400  48102  (gateway)     idle      terminal  -      -      2h 15m   360       24.1 MB",
          "",
          {
            text: "~ estimated: includes the model weights the GPU holds outside the process",
            cls: "dim",
          },
        ],
      },
      {
        id: "bench",
        blurb: "Speed on this machine",
        command: "orionpod bench 8420",
        lines: [
          { text: "qwen3-coder", cls: "accent" },
          "  Prefill:   1840 tok/s (2048 tokens)",
          "  Generate:  41.2 tok/s (256 tokens)",
          "  First token: 1180 ms",
          "  Speculative acceptance: -",
          "  Context:   32768",
          "  Memory:    ~18.4 GB",
        ],
      },
      {
        id: "check",
        blurb: "Is it ready for agents?",
        command: "orionpod check qwen3-coder",
        lines: [
          "✅ Chat                            412 ms",
          "✅ Streaming                       388 ms",
          "✅ Tool call                       934 ms",
          "✅ Tool result round trip         1207 ms",
          "✅ JSON schema output              651 ms",
          "✅ Anthropic Messages + tools     1012 ms",
          "✅ OpenAI Responses                598 ms",
          "✅ Long-context recall            4380 ms",
          "",
          {
            text: "qwen3-coder: 8/8 passed (llama.cpp b11784, 32768-token context)",
            cls: "ok",
          },
        ],
      },
    ],
  },
];
