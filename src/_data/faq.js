// Questions for the FAQ sections and, as plain text, each page's structured
// data. `dev: true` puts a question on the Developers page instead of the
// homepage. Answers may use inline HTML.
export default [
  {
    icon: "lucide:brain-circuit",
    question: "What models can I run?",
    answer:
      'Any <strong class="text-white">GGUF model</strong> that fits your machine: Llama, Qwen, Mistral, DeepSeek, Gemma and whatever llama.cpp supports next, since each model runs with its own chat template. Browse and download them from Hugging Face inside the app or with <code>orionpod pull</code>, or link the ones LM Studio, Ollama, Jan, GPT4All or the Hugging Face cache already downloaded, without copying them. On Apple Silicon, MLX models run too with the optional MLX engine.',
  },
  {
    icon: "lucide:shield-check",
    question: "Is it really private?",
    answer:
      'Yes. Models run on your machine, and there is no account, no telemetry and no analytics in the app. OrionPod only goes online for things you ask for, like downloading a model or checking for an update (which you can turn off), and a network ledger in Settings lists every outbound connection it made, so you can check. Read our <a href="/privacy/" class="text-accent-light hover:underline">privacy policy</a>. It\'s short, because there\'s nothing to collect.',
  },
  {
    icon: "lucide:cpu",
    question: "What hardware do I need?",
    answer:
      "A Mac on macOS 10.15 or later (Apple Silicon recommended, for Metal), a Windows 10 or 11 PC (x64), or Linux (x64, glibc 2.35 or newer). On Windows and Linux, GPU acceleration uses Vulkan, so one build covers NVIDIA, AMD and Intel GPUs. Without one, models run on the CPU. For 7B models, 8 GB of RAM is a comfortable minimum, and the fit advisor tells you how any model fits before you load it.",
  },
  {
    icon: "lucide:terminal",
    question: "Do I need the app open to serve models?",
    dev: true,
    answer:
      "No. The <code>orionpod</code> command ships with the app, and <code>orionpod serve --model &lt;name&gt;</code> starts an instance from any terminal. Instances the app started can keep serving after you quit it, and everything running shows up on the Instances page and in <code>orionpod ps</code>, whoever started it.",
  },
  {
    icon: "lucide:bot",
    question: "Can I use it with Claude Code, Codex or OpenCode?",
    dev: true,
    answer:
      "Yes. Every instance speaks the OpenAI and Anthropic APIs, so <code>orionpod launch claude</code> (or <code>codex</code>, <code>opencode</code>) starts the agent wired to a local model. <code>orionpod check</code> tests a model on tool calls, JSON output and long context first, so you know whether it is up to agent work.",
  },
  {
    icon: "lucide:wifi",
    question: "Can other devices on my network use my models?",
    dev: true,
    answer:
      "Yes. Bind an instance to the network and it announces itself to other OrionPod apps nearby, with no account involved. An instance reachable beyond your own machine needs an API key before it starts, and HTTPS is available with your own certificate.",
  },
  {
    icon: "lucide:heart",
    question: "Is OrionPod free?",
    answer:
      'Yes. OrionPod is free, an individual project built with love: no subscriptions, no paywalls, no premium tiers. Its agent engine, <a href="/developers/#orion-core" class="text-accent-light hover:underline">orion-core</a>, is open source under the MIT license.',
  },
];
