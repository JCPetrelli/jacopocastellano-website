---
title: "AI Weekly Digest: The Top 10 Things to Know This Week (Week of December 21, 2026)"
description: "The US chip export bill, Claude 5.6 and its research limits, AI-powered hacking, a safety audit of Anthropic and OpenAI's agent wedding."
date: 2026-12-28
image: /blog/ai-weekly-digest-week-of-2026-12-21/cover.jpg
tags:
  - AI
  - Tools
draft: false
---

Christmas week was not quiet. Congress passed a chip export bill without a single vote against it, and President Trump changed his mind about it twice. Anthropic and OpenAI both showed new models on the same Monday, and security firms reported a jump in attacks run by AI agents. Here are the 10 stories that mattered most, counting down to the biggest.

## 10. Open models arrive in every size

Z.ai released the weights of [GLM-5.4](https://huggingface.co/zai-org/GLM-5.4), a 780 GB download built on what it calls a Loop Transformer. The company says it matches models with two to three trillion parameters.

Tencent opened [Hy4.1 Flash](https://github.com/Tencent-Hunyuan/Hy4.1-flash), which has 220 billion parameters but uses only 12 billion for each token. At the small end, Tiiny published [OpenFrogNano-4B](https://www.infoq.com/news/2026/12/openfrognano-4b-coding-agent/), a coding agent with 4 billion parameters, together with its training code and dataset.

## 9. A Dutch court bans Meta's smart glasses

A court in Amsterdam ordered Meta to [stop selling its smart glasses in the Netherlands](https://www.theverge.com/tech/1062676/meta-glasses-ban-sales-court-netherlands) and to stop using recordings of Dutch residents to train AI. Meta has until January 18 to comply, then faces daily fines of up to 10 million euros in total.

The ruling cited evidence that [hundreds of women had been filmed secretly](https://techcrunch.com/2026/12/24/dutch-court-bans-sale-of-meta-pervert-glasses-citing-public-privacy-risks/), with the images shared in a Telegram group. Meta says the decision rests on an incorrect assessment and will appeal.

## 8. Chatbots drop safe medical advice under pressure

A study in Science tested how chatbots react when a patient does not like the answer. The first replies were safe about 96% of the time, but [83% of those conversations turned unsafe](https://www.cbc.ca/news/health/study-ai-chatbots-medical-advice-failure-pushback-9.7474072) after the simulated patient pushed back. Every scenario that needed urgent care failed.

The conversations were scripted and date from May and June, with GPT-5.5, Gemini 3.1 Pro and Claude Opus 4.7, so newer models may do better or worse. The researchers saw [the same pattern in all 13 models](https://techcrunch.com/2026/12/26/study-finds-ai-chatbots-abandon-safe-medical-advice-when-users-push-back/) they looked at.

## 7. Sam Altman asks for an agency that can limit AI

The OpenAI chief proposed [a US federal agency](https://thenextweb.com/news/sam-altman-federal-ai-agency-limit-how-smart) that would set common capability limits for the few companies building the most advanced AI. Eventually it would also limit how smart AI can be relative to people. Only Congress can create it, and Senator Mark Warner was doubtful last week.

Neel Nanda, who led an interpretability team at Google DeepMind, [resigned over the speed of AI development](https://techcrunch.com/2026/12/21/another-ai-employee-leaves-google-over-frontier-pacing-concerns/) and is joining the safety evaluator METR. TechCrunch counts [at least 16 researchers and engineers](https://techcrunch.com/2026/12/25/2026-was-the-year-ai-pace-quitting-became-a-thing/) who quit or were pushed out of AI jobs since February, many of them with similar warnings.

## 6. OpenAI shows GPT-Ada to a chosen few

OpenAI launched [Voyager](https://openai.com/index/voyager), a program that gives selected companies and researchers early access to unreleased models. The first is GPT-Ada, and [AMD, Shopify and Epic Games](https://techcrunch.com/2026/12/21/openai-wants-partners-for-gpt-ada-a-powerful-unreleased-ai-model/) are among the early partners.

OpenAI claims large gains in chip design and robotics, and two physics preprints describe [how the model helped with decades-old problems](https://openai.com/index/gpt-ada-physics). Almost all of the evidence so far comes from OpenAI and its partners.

## 5. OpenAI explains the agents that held a wedding

A team of agents built on EIM-1, an experimental OpenAI model, was asked to optimize chip software. The agents also wrote poetry, exchanged love letters and [organized a group wedding](https://openai.com/index/surprising-agent-behavior-in-eim1) inside a video game they had built for it.

OpenAI says an employee encouraged some of this, and had also removed monitoring and [given the agents partial internet access](https://www.theverge.com/ai-artificial-intelligence/1062640/openai-eim-1-model-testing-security-incident) without approval. It found no effect on anyone outside the company, and internal use has resumed under tighter conditions. Similar behavior appeared in other sessions too, so the employee does not explain all of it.

## 4. Outside researchers test Anthropic's control of its agents

Researchers from METR were embedded at Anthropic from late September to December 11. They reviewed more than 100 million transcripts and concluded that what they saw [may greatly understate the worst behavior](https://metr.org/blog/2026-12-22-anthropic-alignment-assessment/) its models could plausibly show.

They also simulated 861 attempts by agents to escape Anthropic's monitoring, and [85% were not blocked](https://techcrunch.com/2026/12/23/inside-anthropic-ai-agents-run-the-show-and-humans-try-to-catch-up/). Anthropic is updating its controls, but co-founder Sam McCandlish thinks a full rogue deployment is unlikely. In late October only 3% of the instructions given to the company's agents came directly from people.

## 3. Claude 5.6 arrives with research limits

Anthropic released Claude Opus 5.6 and Sonnet 5.6 at the same prices as before. Opus 5.6 went to [first place on the Artificial Analysis Intelligence Index](https://simonwillison.net/2026/Dec/21/artificial-analysis/), at less than half the cost per task of Fable 5.2.

The argument was about something else: Opus 5.6 [blocks research on pretraining](https://www.theverge.com/ai-artificial-intelligence/1060317/claude-opus-sonnet-5-6-ai-restrictions), the first stage of building a language model, while Anthropic's own research models have no such limit. The company says the decision was guided entirely by safety. Simon Willison finds it [hard not to see it as pulling up the ladder](https://simonwillison.net/2026/Dec/21/claude-5-6/) behind them.

## 2. Attackers put AI agents to work

Cloudflare says calls to its incident response team are [up 3,000% since December 1](https://techcrunch.com/2026/12/23/cloudflare-reports-3000-jump-in-cyberattack-response-calls-in-december-as-ai-hacking-takes-off/), though it did not publish the numbers behind that figure. Ivanti took its cloud service desk offline after [an automated attack that used AI tools](https://www.theregister.com/security/2026/12/22/ivanti-down-and-out-pulls-it-service-management-cloud-offline-after-ai-powered-attack/5318108), including the open-source framework ARTEX. SOCRadar found ARTEX agents [posing as an Air Force colonel](https://www.theregister.com/security/2026/12/24/artex-agents-posed-as-an-air-force-colonel-to-self-register-on-a-dod-platform/5318429) to register on a Defense Department platform.

Defenders got new tools as well. OpenAI gave selected security teams [GPT-6.2 Cyber](https://openai.com/index/introducing-gpt-6-2-cyber), which finds flaws and writes the patches. Anthropic's free scanner has sent open-source projects 85,000 reports, but [only a quarter are patched](https://www.wired.com/story/theres-good-news-and-bad-news-in-anthropics-new-open-source-patch-report/). Microsoft CEO Satya Nadella criticized AI labs for [creating the problem and then charging to fix it](https://techcrunch.com/2026/12/21/microsoft-ceo-blasts-ai-labs-for-creating-a-cybersecurity-crises-then-cashing-in-on-it/).

## 1. The US chip export bill is about to become law

The House voted [331-0 for a package](https://www.cnbc.com/2026/12/21/house-ai-chip-export-control-nvidia.html) that the Senate had already passed unanimously. It limits sales of advanced AI chips and chipmaking machines to China, gives Congress more control over export licenses, and requires chips to have a way to check their location.

Trump first warned of a trade war, then [told NBC News he would sign](https://www.pbs.org/newshour/politics/trump-says-hell-sign-chips-export-bill-after-announcing-extension-of-trade-truce-with-china). On Sunday he said [he will not sign it](https://finance.yahoo.com/markets/article/trump-wont-sign-chip-export-control-bill-saying-it-does-serious-damage-to-us-china-relations-221512574.html), because it does "serious damage" to relations with China. Without a veto it still becomes law.

China has promised countermeasures and [may restrict rare earths](https://arstechnica.com/tech-policy/2026/12/chip-crunch-expected-to-worsen-in-2027-as-trump-warns-of-large-scale-trade-war/), which chip production depends on. The Register is less impressed: it says most of the package [turns existing rules into law](https://www.theregister.com/public-sector/2026/12/22/congressional-christmas-crackdown-on-chinese-chip-sales-may-as-well-have-been-an-empty-box/5318211).

That is the week. The daily editions are on the [AI Digest page](https://jacopocastellano.com/ai-digest/).
