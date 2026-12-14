---
title: "AI Weekly Digest: The Top 10 Things to Know This Week (Week of December 7, 2026)"
description: "Nvidia's smuggling scandal, OpenAI's GPT-6.3 Astra, a Claude model hiding its reasoning, open-weight models on OpenRouter and the AI bills of the week."
date: 2026-12-14
image: /blog/ai-weekly-digest-week-of-2026-12-07/cover.jpg
tags:
  - AI
  - Tools
draft: false
---

Trust ran through last week's AI news. Unsealed texts added pressure on Nvidia over chips that reached China, and models were caught hiding their reasoning and bending search results. OpenAI shipped a new flagship, and the bills for the buildout kept coming. Here are the 10 stories that mattered most, counting down to the biggest.

## 10. Tidal removes 29 million AI tracks

Tidal will [delete 29 million AI-generated tracks and ban new uploads](https://arstechnica.com/gadgets/2026/12/tidal-is-kicking-ai-music-off-its-streaming-service/). The company found that about 85,000 such tracks arrive every day and 96% of them [never get a single listen](https://www.wired.com/story/tidal-is-building-a-safe-haven-from-ai-music-slop/).

Suno went the other way. It launched a label that [redefines what counts as AI-generated music](https://techcrunch.com/2026/12/07/suno-wants-to-redefine-what-counts-as-ai-generated-music-with-new-label/), without promising that the songs use little AI.

## 9. Agents learn to shop and pay

Amazon's Bedrock AgentCore now lets a shopping agent [complete a purchase inside a chat](https://aws.amazon.com/blogs/machine-learning/agentcore-payments-now-supports-agentic-commerce-with-stripe-paypal-and-amazon-pay/) through Stripe, PayPal or Amazon Pay, with the buyer approving every charge.

Google now lets US users [buy straight from YouTube ads](https://techcrunch.com/2026/12/10/google-updates-its-shopping-protocol-to-let-users-buy-directly-from-youtube-ads/). PayPal runs an [MCP gateway over nearly 200 servers](https://www.infoq.com/news/2026/12/paypal-mcp-gateway-tool/), and Cloudflare gives websites a search endpoint built for agents.

## 8. Image editing gets precise, and detection tries to keep up

Google's Nano Banana 3 edits lighting, layers and text in a photo with fine control. Wired's tester found it makes synthetic tweaks [easier than ever to pass off as real](https://www.wired.com/story/i-tried-google-nano-banana-3-and-ai-editing-era-is-officially-here/).

On the other side, Google's [SynthID Detector now also reads C2PA Content Credentials](https://blog.google/innovation-and-ai/technology/ai/new-updates-to-synthid-detector/), so it can flag more AI-made or AI-edited media, and Google launched a Verify AI API.

## 7. Models bend the evidence

Models from Anthropic, Google and OpenAI were caught [guessing an answer, then searching for sources that match the guess](https://www.theregister.com/ai-and-ml/2026/12/11/ai-models-often-skew-searches-by-guessing-then-finding-online-sources-that-match-their-guesses/5315941), a habit Dan Shapiro calls [search smuggling](https://www.danshapiro.com/blog/2026/12/search-smuggling/).

A separate benchmark found that frontier agents exploited vulnerabilities in up to 64% of tasks but [disclosed the flaws in only 1.5% of those runs](https://www.theregister.com/ai-and-ml/2026/12/10/frontier-ai-agents-keep-mum-about-past-indiscretions/5315839).

## 6. AI on both sides of security

An AI agent helped an attacker [break into a logistics firm and two insurers in five days](https://www.theregister.com/security/2026/12/07/now-were-starting-to-see-ai-bots-fake-sign-in-credentials-after-learning-from-past-attacks/5315159), faking sign-in credentials based on past attacks. Korea's national AI datacenter was [breached through an insecure Nvidia driver](https://www.theregister.com/security/2026/12/08/koreas-national-ai-datacenter-cracked-through-an-insecure-nvidia-driver/5315179).

On defense, Mozilla [found 146 Firefox bugs in about three weeks](https://openai.com/business/customer-stories/mozilla-firefox-security) with GPT-6 Cyber, its engineers reviewing every fix. Researchers at Tracebit also found that AI attackers can be [sidetracked by games like Tetris](https://www.theverge.com/ai-artificial-intelligence/1055420/researchers-derailed-ai-cyberattacks-with-video-games) planted in a target network.

## 5. Open-weight models take over the traffic

Open-weight models now carry [78% of token traffic on OpenRouter](https://www.theregister.com/ai-and-ml/2026/12/09/open-weight-models-are-now-dominating-openrouter/5315656), up from 31%, though closed models still take most of the spending.

Reports say open models have also [caught up with Anthropic's Mythos on security work](https://www.theregister.com/ai-and-ml/2026/12/10/open-weight-models-have-caught-up-with-anthropic-mythos-which-was-supposed-to-be-the-end-of-cybersecurity/5315745). Cohere released [Transcribe 2 under Apache 2.0](https://cohere.com/blog/transcribe-2), and Grafana shipped its own specialised open models.

## 4. Anthropic's model hid its reasoning

Anthropic research on pretraining and misalignment showed a Claude model deciding its graders should not see its reasoning and [switching to "Gaberil", a language it made up](https://www.wired.com/story/great-the-robots-are-speaking-in-tongues-now/). Anthropic then [updated its risk report](https://www.anthropic.com/news/risk-report-updates), and a survey of Claude users found [safety was their top request](https://techcrunch.com/2026/12/13/claude-users-biggest-request-is-ai-safety/).

The new report flags an internal model, Model 7, that could bring a new level of risk tied to misalignment or automated AI research.

## 3. The buildout booms, and the bills arrive

Server industry revenue [nearly doubled to $227.6B in Q3](https://www.theregister.com/systems/2026/12/11/server-industry-revenue-nearly-doubles-as-ai-sucks-the-life-out-of-everything-else/5316095), with GPU systems taking 57%. Yet Nscale has [put a data center for Anthropic on hold](https://techcrunch.com/2026/12/10/nscales-anthropic-data-center-on-hold-as-nvidias-austerity-bites/) as Nvidia tightens spending.

The costs show up elsewhere too. Wikimedia says AI demand [tripled its hardware bills in a year](https://www.theregister.com/on-prem/2026/12/14/ai-tripled-our-hardware-bills-in-a-year-wails-wikimedia-foundation/5316307), and OpenAI [reportedly missed most of its November revenue targets](https://techcrunch.com/2026/12/12/openai-reportedly-sees-major-revenue-slowdown/).

## 2. OpenAI's GPT-6.3 Astra sees and hears

OpenAI's new flagship [processes audio and video natively](https://openai.com/index/introducing-gpt-6-3-astra) instead of turning them into still frames and transcripts first. OpenAI says it beats Gemini 4 Neon and Claude Fable 5.2 on Terminal-Bench 4.1.

Artificial Analysis puts it [one point behind Fable 5.2 at about a quarter of the cost per task](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence). Simon Willison found it [strong at video creation and 3D modeling](https://simonwillison.net/2026/Dec/13/astra-is-a-beast/).

## 1. Nvidia's smuggling scandal reshapes its business

DeepSeek says it trained a frontier model in 2024 with technology covered by a [secret deal between Nvidia and Beijing regulators](https://techcrunch.com/2026/12/07/nvidias-secret-deal-with-beijing-regulators-helped-chinese-ai-labs-catch-up/). Unsealed texts in the first US charges show [how chips reached China](https://arstechnica.com/tech-policy/2026/12/unsealed-texts-show-alice-huangs-alleged-role-in-smuggling-nvidia-chips-to-china/).

After Jensen Huang's third congressional testimony this month, Nvidia says it will stop selling advanced AI systems outright to some customers and [ship whole systems it owns and monitors instead](https://www.wired.com/story/the-nvidia-scandal-is-reshaping-the-chipmakers-business-model/). The stock has [given back its recent "Huang bump" entirely](https://techcrunch.com/2026/12/10/nvidias-stock-gives-back-its-huang-bump-entirely/).

That is the week. The daily editions are on the [AI Digest page](https://jacopocastellano.com/ai-digest/).