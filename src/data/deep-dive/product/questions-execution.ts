import { github, questionsFor } from "../helpers";
import type { DeepDiveItem } from "../types";

const sense = questionsFor("PRODUCT", "product-sense");
const metrics = questionsFor("PRODUCT", "product-metrics");
const gtm = questionsFor("PRODUCT", "product-gtm");

/**
 * Product management: execution, strategy, judgment and AI product questions.
 *
 * The existing PRODUCT_QUESTIONS file covers fundamentals, prioritisation and
 * metrics well. The three areas a modern PM loop tests that it did not cover at
 * all are execution and delivery judgment, strategy beyond a single feature,
 * and — increasingly — running an AI-powered product where the output is
 * probabilistic.
 *
 * Sourced from two further public collections that publish their question sets:
 * the Product Manager Interview Project, which organises questions into
 * behavioural, situational, judgment, method, systems-thinking, AI and
 * people-management rounds, and the open-product-management career-prep list.
 * Neither ties a question to a named interview, so every record here is a
 * COMMON_INTERVIEW_QUESTION with no company attributed.
 */

const GH_PMIP = github(
  "deanpeters/The-Product-Manager-Interview-Project",
  "https://github.com/deanpeters/The-Product-Manager-Interview-Project",
  "Question published in an open-source PM interview toolkit organised into behavioural, situational, judgment, method, systems-thinking and AI rounds.",
);
const GH_OPM = github(
  "ProductHired/open-product-management",
  "https://github.com/ProductHired/open-product-management",
  "Question drawn from the career-prep interview section of a curated open product management resource.",
);
const GH_PM2 = github(
  "ferminrp/pm-interview-questions",
  "https://github.com/ferminrp/pm-interview-questions",
  "Question published in an open-source list of product manager interview questions.",
);

export const PRODUCT_QUESTIONS_EXECUTION: DeepDiveItem[] = [
  // ============================================================== EXECUTION
  sense({
    id: "pm-q-slipping-launch",
    category: "Execution",
    title: "Two weeks out, engineering says the launch will slip",
    difficulty: "Hard",
    q: "Two weeks before a committed launch, engineering tells you they need four more weeks. What do you do?",
    hint: "Find out what is actually incomplete before deciding anything. Then reduce scope, not quality.",
    answer:
      "First I find out what specifically is incomplete and why, because 'four more weeks' is an aggregate that usually hides one hard problem plus some padding. Then I test whether the launch is divisible: is there a subset that delivers the core value, can it go to a limited audience, can something ship behind a flag. I reduce scope before I reduce quality, and I never reduce testing — a launch that ships on time and breaks costs more than the delay. Then I take the options to the people who made commitments on this date, with a recommendation, early. The one unacceptable outcome is that anyone finds out in week thirteen.",
    detail:
      "**The diagnostic questions**\n\n- Which specific pieces are incomplete, and what is the confidence on each?\n- Is this new work discovered, or work that was always there and under-estimated?\n- Is the four weeks one hard blocker or many small ones? A single blocker can sometimes be routed around; many small ones mean the estimate was wrong and four may become six.\n- What is already done and demonstrable?\n\n**The levers, in order of preference**\n\n1. *Cut scope.* Which parts of the release actually carry the value? Ship those.\n2. *Narrow the audience.* One market, one segment, internal users, or a percentage rollout.\n3. *Ship behind a flag.* Code lands, exposure comes later.\n4. *Move the date.* Legitimate — but only after the first three have been examined, and only once, with a date the team believes.\n5. *Add people.* Almost never works this late, and usually makes it worse.\n\n**Communication is the graded part**\n\nWho committed to this date and to whom — sales, a customer, a marketing spend, another team's dependency? Each needs to hear it from you, early, with what you are doing about it. A PM who escalates in week eleven with options is doing the job; a PM who reports failure in week thirteen is not.\n\n**What interviewers are checking**\n\nThat you do not immediately blame engineering, do not immediately cut testing, and do not quietly hope. And that you treat the commitment as owned by you, not by the team that missed it.",
    mistakes: [
      "Cutting QA to hold the date.",
      "Accepting the new estimate without understanding what drives it.",
      "Delaying the bad-news conversation until the date is unavoidable.",
    ],
    followUps: [
      "The date is contractual and cannot move. Now what?",
      "How would you prevent this from recurring next quarter?",
    ],
    tags: ["execution", "delivery", "scope", "communication", "scenario"],
    related: ["pm-q-conflicting-priorities", "pm-q-engineering-influence"],
    sources: [GH_PMIP],
  }),

  sense({
    id: "pm-q-say-no",
    category: "Execution",
    title: "Saying no to an executive's feature request",
    difficulty: "Medium",
    q: "A senior executive asks for a feature you believe is wrong for the product. How do you handle it?",
    hint: "Do not argue about the feature. Find the problem behind it, then make the cost visible.",
    answer:
      "I treat the request as evidence rather than as an instruction: something prompted it — a customer call, a competitor, a board question — and understanding that usually reveals a real problem worth solving, often better served by something other than the feature requested. Then I make the trade-off explicit: what it costs, what it displaces, and what we would give up to do it. If we still disagree, I state my recommendation and my reasoning clearly, once, and then either they change their mind or they overrule me — in which case I commit to it properly rather than executing it resentfully. Being overruled is not a failure; going along silently while believing it is wrong is.",
    detail:
      "**Step one is always the same**\n\n\"What made this come up?\" Executives rarely invent feature ideas at random. Behind most requests is a lost deal, a complaint from someone they respect, or a competitor demo. That underlying problem is legitimate and often urgent — and it is frequently solvable in a tenth of the effort.\n\n**Make the cost concrete, not rhetorical**\n\n\"I don't think that's the right priority\" is an opinion. \"That's about six weeks, which means the self-serve onboarding work moves to Q3, and that is the thing currently costing us 30% of trial conversions\" is a decision, and it belongs to them.\n\n**Bring evidence, not conviction**\n\nUsage data, support volume, a quick customer conversation, or a cheap test. A PM who says no from taste loses; a PM who says no from data that the executive can verify wins the argument and the relationship.\n\n**Disagree and commit**\n\nIf you are overruled, build it well and instrument it so everyone learns something from the outcome. Interviewers listen closely here — a candidate who describes slow-rolling a decision they disagreed with has told you how they will handle being overruled by *you*.\n\n**The good version of yes**\n\nOften the answer is \"yes, and smaller\": a two-week version that tests the belief. If it works, invest; if not, you learned cheaply and the executive got a real answer rather than a refusal.",
    mistakes: [
      "Refusing on taste rather than on evidence and trade-off.",
      "Agreeing in the room and deprioritising it quietly afterwards.",
      "Escalating into a battle instead of framing a decision.",
    ],
    followUps: [
      "You built it and it failed. How do you handle that conversation?",
      "How do you keep this from happening every quarter?",
    ],
    tags: ["stakeholders", "influence", "prioritization", "execution"],
    related: ["pm-q-conflicting-priorities", "pm-q-engineering-influence"],
    sources: [GH_PMIP, GH_PM2],
  }),

  sense({
    id: "pm-q-decide-without-certainty",
    category: "Judgment",
    title: "Deciding before you are certain",
    difficulty: "Hard",
    q: "Tell me about a decision you had to make without enough information. How did you decide?",
    hint: "Classify the decision first: reversible or not. That determines how much certainty you should buy.",
    answer:
      "I start by asking how reversible the decision is, because that sets how much evidence is worth buying. A reversible decision made slowly costs more than a wrong reversible decision made fast — so I take those quickly, instrument them, and set a date to look again. For hard-to-reverse decisions I identify the single assumption the outcome most depends on and find the cheapest way to test just that one, rather than trying to reduce uncertainty everywhere. Then I write down what I decided, what I believed at the time, and what would make me change my mind — which is what lets me tell later whether it was a bad decision or just a bad outcome.",
    detail:
      "**Reversible or not**\n\nA pricing page layout, a copy change, a rollout percentage — reversible; decide today. A data model, a platform choice, a public API contract, a pricing *structure* customers sign contracts against — hard to reverse; slow down and test the load-bearing assumption.\n\n**Find the load-bearing assumption**\n\nMost decisions rest on one belief. 'Enterprise buyers will accept self-serve onboarding' — everything downstream depends on it, and it is testable in a week with ten conversations. Reducing uncertainty on the other five assumptions changes nothing.\n\n**The written decision record**\n\nDecision, the options considered, what was believed, what would falsify it, review date. Two months later this is the difference between learning and rationalising — memory reliably rewrites what you believed once you know how it turned out.\n\n**Separate decision quality from outcome quality**\n\nA good decision can have a bad outcome; that is what uncertainty means. Interviewers are specifically testing whether you can tell the difference, so the strongest answers describe a *good* decision that went badly, and explain why the process was still right.\n\n**What sinks the answer**\n\n'I trusted my gut' with nothing behind it, or a story where waiting for more data was framed as diligence when it was actually avoidance.",
    mistakes: [
      "Applying the same rigour to reversible and irreversible decisions.",
      "Delaying to gather data that would not change the decision.",
      "Judging the decision purely by how it turned out.",
    ],
    followUps: [
      "How do you know when you have enough information?",
      "Describe a good decision of yours that had a bad outcome.",
    ],
    tags: ["judgment", "decision making", "ambiguity", "behavioural"],
    related: ["pm-q-limited-data", "pm-q-failed-project"],
    sources: [GH_PMIP],
  }),

  sense({
    id: "pm-q-sunset-feature",
    category: "Judgment",
    title: "Deciding to kill a feature that still has users",
    difficulty: "Hard",
    q: "A feature is used by 3% of your customers and consumes 20% of your engineering maintenance. Do you remove it?",
    hint: "3% of customers is not the same as 3% of revenue. Find out which 3%.",
    answer:
      "Not on those numbers alone — the question is which 3%. If it is a long tail of low-value accounts, removal is straightforward; if it is your ten largest contracts or the reason a regulated segment can use you at all, it is load-bearing and the maintenance cost is simply the price of that revenue. So I would segment the users by revenue and strategic value, check whether the feature is a contractual commitment, and look at whether usage is declining or stable. If removal is right, I would do it properly: migration path or replacement first, long notice, direct contact with the top accounts, and staged deprecation rather than a switch-off.",
    detail:
      "**What to measure before deciding**\n\n| Question | Why it changes the answer |\n|---|---|\n| Who are the 3%? | Revenue concentration flips the decision entirely |\n| Contractual? | A commitment removes the choice |\n| Trend? | Declining usage is a different decision from stable niche use |\n| Is it a wedge? | Some features are rarely used but decisive in evaluations |\n| Where does the 20% go? | Incidents, or one architectural entanglement that could be isolated? |\n\n**The middle options**\n\nSunsetting is not binary. Freeze it — no new investment, keep it running. Isolate it so it stops taxing everything else. Move it behind a flag for existing customers only. Or replace the capability with a supported alternative and migrate people to it. The cheapest real win is often isolation rather than removal.\n\n**If you do remove it**\n\nGenerous notice, a named alternative, proactive contact with the accounts that use it most, and an actual migration path. Removals go wrong publicly not because something was removed but because customers were surprised — and the accounts that shout loudest are usually the ones you most wanted to keep.\n\n**The strategic framing**\n\nMaintenance load is a tax on everything else you could build. Naming that explicitly — 20% of engineering is a permanent, compounding cost — is what turns this from a sentimental discussion into a portfolio decision.",
    mistakes: [
      "Deciding on the usage percentage without segmenting by revenue.",
      "Treating it as keep-or-kill and missing freeze, isolate and replace.",
      "Announcing a removal without a migration path.",
    ],
    followUps: [
      "The 3% includes your two largest customers. What now?",
      "How would you prevent accumulating features like this?",
    ],
    tags: ["strategy", "sunset", "technical debt", "judgment", "scenario"],
    related: ["pm-q-prioritize-initiatives", "pm-q-tech-debt"],
    sources: [GH_PMIP],
  }),

  sense({
    id: "pm-q-tech-debt",
    category: "Execution",
    title: "Justifying technical debt work to the business",
    difficulty: "Medium",
    q: "Engineering wants a quarter for refactoring. The business wants features. How do you decide, and how do you sell it?",
    hint: "Translate debt into the business currency it is already costing: velocity, incidents, churn.",
    answer:
      "I ask engineering to express the debt as a business cost rather than as an architectural argument — how much of each sprint currently goes to firefighting, how much slower a typical feature is now than a year ago, how many incidents trace back to this area, and what specifically we cannot build until it is addressed. That converts 'we need to refactor' into 'we lose about 30% of capacity and three P2 incidents a quarter to this'. Then I almost never approve a whole quarter as one block; I look for the 20% of the work that removes most of the pain, sequence it alongside a feature that depends on it, and fund it continuously — a standing share of capacity — so the debt never rebuilds to the point of needing a quarter again.",
    detail:
      "**Make it measurable**\n\n- Share of sprint capacity spent on unplanned work in that area.\n- Lead time for a typical change now vs a year ago.\n- Incident count and severity attributable to it.\n- Named features that are blocked or grossly more expensive because of it.\n- Onboarding time for a new engineer in that codebase.\n\n**Why a whole quarter is usually the wrong ask**\n\nIt is unfundable politically, it delivers nothing visible until the end, and it invites cancellation halfway when priorities shift — which wastes everything spent. Sequenced debt work tied to features delivers value continuously and is far more likely to survive.\n\n**Pair it with something the business wants**\n\n\"The billing rewrite is what makes usage-based pricing possible.\" Now it is not maintenance, it is the enabler for a revenue initiative, and the conversation is about the outcome rather than the plumbing.\n\n**The standing allocation**\n\nA fixed share of every sprint — commonly 15–20% — spent on debt and reliability. It stops the sawtooth where debt accumulates invisibly until it demands a quarter.\n\n**When engineering is right about the whole quarter**\n\nOccasionally they are: a platform migration with a hard vendor end-of-life date, or a system that has become genuinely unsafe to change. Recognising the difference — and then backing them loudly with the business — is what earns the credibility you need the other 90% of the time.",
    mistakes: [
      "Approving or refusing based on trust rather than on quantified cost.",
      "Framing debt work as 'engineering housekeeping' to stakeholders.",
      "Letting debt accumulate until only a whole quarter can fix it.",
    ],
    followUps: [
      "How would you measure whether the refactor paid off?",
      "Engineering says it is unsafe to ship anything until it is fixed. How do you verify that?",
    ],
    tags: ["technical debt", "execution", "prioritization", "engineering"],
    related: ["pm-q-engineering-influence", "pm-q-sunset-feature"],
    sources: [GH_PMIP, GH_OPM],
  }),

  // ============================================================== STRATEGY
  sense({
    id: "pm-q-competitor-launch",
    category: "Strategy",
    title: "A competitor ships your roadmap",
    difficulty: "Hard",
    q: "Your largest competitor just launched the feature that was next on your roadmap. What do you do?",
    hint: "Do nothing reflexively. Find out whether it actually works for their users before you copy it.",
    answer:
      "Nothing immediately. First I find out what they actually shipped and whether it works — a launch announcement is marketing, not evidence of adoption, and copying a competitor's failure is a common and expensive mistake. Then I check whether this changes anything for our users: are they asking for it, are we losing deals over it, has our win rate moved. If it is genuinely a gap, the interesting question is whether to match it or to go around it, because shipping a worse version of a competitor's feature six months later positions us as the follower. What I resist is reordering the roadmap by reflex, which is how a product ends up as an unfocused copy of the market.",
    detail:
      "**Assess before reacting**\n\n- What exactly shipped — full product, beta, or a press release?\n- Are their users adopting it? Reviews, forums, community reaction, their own follow-up messaging.\n- Do *our* customers care? Sales calls, support requests, churn reasons, win/loss notes.\n- Has anything measurable changed — win rate, pipeline, churn in the affected segment?\n\n**The three responses**\n\n| Response | When |\n|---|---|\n| Match | it is table stakes; being without it loses deals |\n| Differentiate | our users' version of the problem is different; solve that better |\n| Ignore | it serves a segment we do not target, or their execution is weak |\n\n'Ignore' is a legitimate and underused answer, and being willing to say it out loud in an interview signals strategic confidence rather than complacency — provided you say what evidence would change your mind.\n\n**The trap of the fast follow**\n\nA rushed, thinner version invites a direct comparison you will lose, and it consumes the quarter you would have spent on something that is actually yours. If you match, match properly or wait.\n\n**Reframe for the interviewer**\n\nThe strongest answers end on strategy: what is our advantage, does this erode it, and if it does not, why are we changing our plan? Competitors set the pace of anxiety, not the direction of the roadmap.",
    mistakes: [
      "Reprioritising the roadmap on the announcement alone.",
      "Assuming their launch is succeeding because it was launched.",
      "Shipping a thinner copy that invites an unfavourable comparison.",
    ],
    followUps: [
      "Your win rate drops 15% in the next quarter. Does your answer change?",
      "How would you decide between matching and differentiating?",
    ],
    tags: ["strategy", "competition", "roadmap", "judgment", "scenario"],
    related: ["pm-q-align-strategy", "pm-q-moat"],
    sources: [GH_PMIP, GH_PM2],
  }),

  sense({
    id: "pm-q-moat",
    category: "Strategy",
    title: "What makes a product defensible",
    difficulty: "Hard",
    q: "What makes a product defensible, and how would you build defensibility into one that has none?",
    hint: "Features are copyable in a quarter. Name the things that compound.",
    answer:
      "Features are not defensible — anything visible in your UI can be copied in a quarter. What compounds is: network effects, where the product gets better for each user as others join; switching costs, from accumulated data, workflow integration or trained habit; proprietary data that improves the product and cannot be bought; economies of scale that let you price below a smaller competitor; and brand, which is slow but durable. For a product with none of these, I would look for the one that is reachable from where we are — usually accumulated customer data or workflow depth — and design deliberately toward it, accepting that defensibility is built over years rather than shipped.",
    detail:
      "**The moats, ranked by durability**\n\n| Moat | How it works | How fragile |\n|---|---|---|\n| Network effects | value grows with users | very strong; hard to start |\n| Switching costs | data, integrations, habit, training | strong and buildable |\n| Proprietary data | usage improves the product | strong if the loop is real |\n| Scale economics | lower unit cost | strong at scale only |\n| Brand / trust | default choice in the category | slow, durable |\n| Features | none | copyable in a quarter |\n\n**Building switching costs honestly**\n\nThere is a right and a wrong version. The wrong version is making export hard and contracts punitive, which produces resentment and eventual churn plus regulatory attention. The right version is making the product more valuable the longer it is used — accumulated history, tuned configuration, integrations into the customer's own workflow. Both raise switching costs; only one is defensible when a genuinely better competitor appears.\n\n**Data loops need to actually close**\n\n'We have data' is not a moat. The loop must be: usage produces data → data improves the product → the better product attracts more usage. If the data does not measurably improve the experience, you have a warehouse, not an advantage.\n\n**The honest answer for most products**\n\nMost B2B products' real moat is being embedded in a workflow plus being the incumbent nobody has a reason to rip out. That is unglamorous and it is genuinely durable, and saying so is more credible than claiming network effects a product does not have.",
    mistakes: [
      "Calling a feature set a moat.",
      "Claiming a data moat where the feedback loop does not close.",
      "Building switching costs through lock-in rather than accumulated value.",
    ],
    followUps: [
      "Which moat would you build for a B2B analytics tool with 50 customers?",
      "How do you tell a real network effect from a large user base?",
    ],
    tags: ["strategy", "defensibility", "moat", "network effects"],
    related: ["pm-q-competitor-launch", "pm-q-build-buy-partner"],
    sources: [GH_OPM],
  }),

  sense({
    id: "pm-q-build-buy-partner",
    category: "Strategy",
    title: "Build, buy or partner",
    difficulty: "Medium",
    q: "You need a capability the product does not have. How do you decide whether to build it, buy it, or partner?",
    hint: "Build only what is core. Everything else is a cost and a distraction — unless it becomes core later.",
    answer:
      "The primary test is whether the capability is core to the value we are differentiating on. If customers choose us because of it, build it — outsourcing your differentiator is how you become a reseller. If it is necessary but undifferentiated, buy or integrate, because building it means maintaining it forever against vendors whose entire company is dedicated to it. Partnering suits a capability that is valuable, changes fast, and where the relationship is testable before commitment. The two considerations candidates usually miss are the ongoing maintenance cost of anything you build, and how expensive it is to reverse each option — a partnership you can exit in a year is very different from a data model you have built your product on.",
    detail:
      "**The decision grid**\n\n| | Core to differentiation | Not core |\n|---|---|---|\n| **Available off the shelf** | build (or buy and then own it) | buy |\n| **Not available** | build | partner, or defer |\n\n**What people underestimate about building**\n\nThe build is the cheap part. Maintenance, security patching, compliance, edge cases, and the opportunity cost of the team not doing something else are permanent. A capability built in six weeks can consume a fifth of an engineer indefinitely.\n\n**What people underestimate about buying**\n\nIntegration effort, dependency on their roadmap and pricing, data leaving your boundary, and how hard it is to remove later. Ask about the exit at the start: what would it take to move off this in two years?\n\n**Partnering**\n\nGood when you need market access or a fast-moving capability, and when both sides genuinely benefit. Fragile when the partner's incentives can change — particularly when they could plausibly build your product themselves.\n\n**The move that changes the answer**\n\nA capability that is not core today may become core. Payments started as a bought commodity for many companies and became a strategic surface. Ask where this is heading in three years, not only what it is now — that framing is what separates a senior answer from a checklist.",
    mistakes: [
      "Building undifferentiated capability because the team enjoys it.",
      "Ignoring ongoing maintenance in the build estimate.",
      "Buying without asking what exiting the vendor would cost.",
    ],
    followUps: [
      "The vendor doubles their price at renewal. What do you do?",
      "How do you decide when a bought capability should be brought in-house?",
    ],
    tags: ["strategy", "build vs buy", "partnership", "trade-offs"],
    related: ["pm-q-moat", "pm-q-tech-debt"],
    sources: [GH_OPM, GH_PM2],
  }),

  sense({
    id: "pm-q-zero-to-one",
    category: "Strategy",
    title: "The first 90 days on a new product with no users",
    difficulty: "Hard",
    q: "You are the first PM on a new product with no users and no revenue. What do you do in the first 90 days?",
    hint: "Find the riskiest assumption and attack it. Do not start by writing a roadmap.",
    answer:
      "I would spend the first weeks establishing what we believe and which belief is most likely to be wrong, because a roadmap written before that is fiction. Concretely: talk to twenty potential users about the problem — not the product — and find out what they do today and what it costs them; identify the single assumption the whole thing rests on, usually that a specific group has this problem badly enough to change their behaviour; and design the cheapest test of it, which is rarely a build. By day 90 I want either evidence that a defined segment will use and pay for a specific thing, or the knowledge that they will not, plus a narrow first version in front of real users. What I would not have is a twelve-month roadmap.",
    detail:
      "**A rough shape**\n\n| Weeks | Focus |\n|---|---|\n| 1–3 | Problem interviews. What they do today, what it costs, what they have tried |\n| 3–5 | Name the segment narrowly and write down the load-bearing assumption |\n| 4–8 | Cheapest test: concierge, landing page, prototype, manual delivery |\n| 8–12 | Narrow v1 with a handful of design partners; instrument everything |\n\n**Interview the problem, not the product**\n\nAsking 'would you use this?' produces polite yes answers that predict nothing. Ask what they did the last time they had the problem, what it cost, and what they have already tried and abandoned. Past behaviour predicts; stated intent does not.\n\n**Narrow the segment aggressively**\n\n'Small businesses' is not a segment. 'Independent physiotherapy clinics with two to five practitioners who currently book by phone' is one — you can find them, talk to them, and tell whether they converted. Breadth at this stage produces uninterpretable results.\n\n**Signals worth trusting**\n\nPeople using a rough version repeatedly, paying before it is finished, or asking when they can have it. Not: compliments, sign-ups with no usage, or advisers being enthusiastic.\n\n**What an interviewer is listening for**\n\nWhether you can operate without a backlog to manage. Many strong feature PMs cannot, and describing how you would deliberately spend weeks without shipping is the thing that demonstrates you can.",
    mistakes: [
      "Building a roadmap before validating the core assumption.",
      "Asking prospective users whether they would use it.",
      "Defining the target segment too broadly to test.",
    ],
    followUps: [
      "Ten of twenty interviews say the problem is real but nobody pays today. What does that tell you?",
      "How would you decide to stop?",
    ],
    tags: ["zero to one", "discovery", "strategy", "validation"],
    related: ["pm-q-mvp-mlp", "pm-q-jtbd"],
    sources: [GH_OPM, GH_PMIP],
  }),

  sense({
    id: "pm-q-platform-vs-feature",
    category: "Strategy",
    title: "Building a platform versus building features",
    difficulty: "Hard",
    q: "Your team wants to build a general platform capability; the business wants three specific customer features. How do you decide?",
    hint: "The rule of three: build the platform when the third instance arrives, not the first.",
    answer:
      "I use the third-instance rule. Build the specific thing the first time and the second time, and generalise when the third arrives — because by then you know what actually varies and what does not, which is the information a platform design requires and which you simply do not have at instance one. Premature platforms are expensive and usually wrong in exactly the dimension that matters. That said, I would look at whether the three requested features are genuinely the same shape underneath, and whether a shared foundation could deliver the first of them only slightly later; if so it is not a platform bet, it is sequencing. And I would be honest that a general capability nobody has asked for yet is speculation, however elegant.",
    detail:
      "**Why the third instance**\n\nAt one instance you have no idea which parts vary. At two you have a guess, often wrong. At three the axis of variation is visible and the abstraction you build is likely to hold. Generalising earlier means designing for imagined requirements — and paying for the flexibility forever.\n\n**The real cost of a premature platform**\n\nEvery future feature pays a tax to the abstraction; the wrong abstraction is more expensive to work around than duplication is to live with; and delivery slows in the quarter when speed usually matters most.\n\n**When to build the platform early anyway**\n\n- The three uses are already committed with dates.\n- The alternative is three divergent implementations you must keep consistent for compliance.\n- The platform is itself the product — you are selling the API.\n\n**How to have the conversation with engineering**\n\nThe request usually comes from real pain: they can see the duplication coming. Acknowledge that, and offer the middle path — build the first feature with clean internal boundaries so extraction is cheap later. That is genuinely different from either a big platform bet or careless duplication, and it is what most experienced teams actually do.\n\n**The line worth having**\n\n\"Duplicate it twice, then abstract what you have learned. The third time you will build the right platform instead of the imagined one.\"",
    mistakes: [
      "Approving a platform on the first instance because it sounds more strategic.",
      "Refusing all foundational work, which produces three divergent implementations.",
      "Treating it as a values argument rather than a sequencing decision.",
    ],
    followUps: [
      "How would you keep the first implementation cheap to generalise later?",
      "When is the platform genuinely the product?",
    ],
    tags: ["platform", "architecture", "strategy", "engineering", "trade-offs"],
    related: ["pm-q-tech-debt", "pm-q-build-buy-partner"],
    sources: [GH_PMIP],
  }),

  // ============================================================ AI PRODUCTS
  sense({
    id: "pm-q-ai-feature-worth-it",
    category: "AI",
    title: "Deciding whether a problem should be solved with AI at all",
    difficulty: "Medium",
    q: "Leadership wants AI in the product. How do you decide where — or whether — it belongs?",
    hint: "AI earns its place where the task is fuzzy and an imperfect answer still beats no answer.",
    answer:
      "I look for tasks where the input is unstructured or ambiguous, where a rule-based approach would need endless exceptions, and — critically — where a wrong answer is cheap to recover from. Summarising, drafting, classifying, extracting and search-style retrieval fit that shape; anything requiring an exact, auditable, always-correct answer usually does not, and dressing determinism in a model is how you get an impressive demo and an unusable feature. So I would find the two or three places where users are already doing fuzzy work manually, size the time it costs them, and prototype there. And I would say plainly that 'we need AI in the product' is a solution looking for a problem — the useful version is 'which of our users' problems is now solvable that was not before'.",
    detail:
      "**Where AI earns its place**\n\n| Good fit | Poor fit |\n|---|---|\n| Unstructured input (text, images, audio) | Exact calculation |\n| Many exceptions, rules never converge | Small, stable rule set |\n| Wrong answer is cheap to correct | Wrong answer is unrecoverable or unsafe |\n| User can verify quickly | User cannot tell right from wrong |\n| Speed matters more than perfection | Auditability is a requirement |\n\n**The verification question is the sharpest one**\n\nIf the user cannot easily tell whether the output is right, you have shifted work rather than removed it — and you have added risk. Drafting an email is verifiable at a glance. Reconciling a ledger is not, and a plausible wrong answer there is worse than no answer.\n\n**Design for being wrong**\n\nAssume a meaningful error rate and design the experience around it: show sources, make edit cheaper than regenerate, express uncertainty honestly, and always leave a manual path. A feature that only works when the model is right will feel broken constantly.\n\n**Cost and latency are product constraints now**\n\nPer-call cost against the value of the interaction, and a few seconds of latency in a flow users run twenty times a day. Both are product decisions, not engineering details, and being fluent about them is a differentiator in AI PM interviews.\n\n**The honest framing to offer**\n\nStart from the user's problem, not from the technology. If the same problem is better solved by a rule, a better default, or removing the step entirely, that is the right answer and saying so is what makes the rest of your judgment credible.",
    mistakes: [
      "Starting from the technology rather than a user problem.",
      "Applying a probabilistic model where an exact answer is required.",
      "Designing only the success path and treating errors as a bug backlog.",
    ],
    followUps: [
      "Users say the output is right about 80% of the time and they are frustrated. What do you change?",
      "How would you evaluate whether the AI feature is working?",
    ],
    tags: ["AI", "product sense", "scoping", "judgment"],
    related: ["pm-q-ai-metrics", "pm-q-ai-trust"],
    sources: [GH_PMIP],
  }),

  metrics({
    id: "pm-q-ai-metrics",
    category: "Method",
    title: "Measuring an AI feature when there is no single right answer",
    difficulty: "Hard",
    q: "How would you measure the success of an AI feature whose output is subjective?",
    hint: "Three layers: is the output good, does it help the user, does it help the business.",
    answer:
      "I measure in three layers. Model quality — offline, against a curated evaluation set with human ratings, tracked over versions so a change can be shown not to regress. Product behaviour — what users actually do with the output: acceptance rate, edit distance between what we produced and what they kept, regeneration rate, and abandonment; these are the honest signals, because they are revealed preference rather than opinion. Business outcome — task completion time, throughput, retention and support volume. The most valuable single metric on most AI features is the edit rate: heavy editing means it is close but not trusted, and no editing with low usage means people gave up.",
    detail:
      "**The three layers**\n\n| Layer | Example metrics | Answers |\n|---|---|---|\n| Model | eval-set accuracy, human rating, refusal and hallucination rate | is the output good? |\n| Product | acceptance, edit distance, regeneration, time-to-accept, abandonment | does it help? |\n| Business | task time, throughput, retention, support tickets, cost per call | is it worth it? |\n\n**Why the product layer is the one to trust**\n\nUsers rating an output 4/5 and users pasting it unchanged into their document are different claims, and only one of them is behaviour. Thumbs-up widgets have terrible response rates and worse selection bias — the people who respond are the ones with strong feelings.\n\n**Edit distance is underrated**\n\nIt tells you *how* wrong, not just whether. Consistently light edits point at tone or format, fixable with prompting or examples. Heavy rewrites point at a comprehension problem. Two very different roadmaps from one metric.\n\n**Guardrails specific to AI**\n\nHallucination or unsupported-claim rate on a sampled set, harmful-output rate, cost per interaction, p95 latency, and fallback rate when the model fails. These belong on the dashboard next to adoption, because an AI feature can improve engagement while degrading trust.\n\n**Build the evaluation set early**\n\nA few hundred real inputs with agreed good outputs, versioned. Without it every model or prompt change is a guess, and 'it seems better' becomes the standard of evidence.",
    mistakes: [
      "Relying on thumbs-up feedback as the primary signal.",
      "Measuring model accuracy without measuring whether users accept the output.",
      "Shipping without an evaluation set, so regressions are invisible.",
    ],
    followUps: [
      "Acceptance is high but retention is falling. What is happening?",
      "How would you detect a quality regression after a model upgrade?",
    ],
    tags: ["AI", "metrics", "evaluation", "measurement"],
    related: ["pm-q-ai-feature-worth-it", "pm-c-guardrail-metrics"],
    sources: [GH_PMIP],
  }),

  sense({
    id: "pm-q-ai-trust",
    category: "AI",
    title: "Designing for a model that is confidently wrong",
    difficulty: "Hard",
    q: "Your AI feature is right most of the time but confidently wrong occasionally. How do you design around that?",
    hint: "The design problem is not accuracy. It is making the error cheap to catch and cheap to fix.",
    answer:
      "I stop treating it as an accuracy problem and treat it as an error-cost problem. The design questions become: can the user verify the answer quickly, is correcting it cheaper than doing the task manually, and what is the worst thing a wrong answer can cause. So: show the sources or the reasoning so verification is fast, make editing the primary action rather than accept-or-regenerate, keep a human in the loop wherever the consequence is expensive, express uncertainty honestly instead of uniform confidence, and constrain the feature to places where being wrong is recoverable. And I would set the expectation in the interface itself — a tool presented as a first draft is forgiven an error that the same output presented as an answer is not.",
    detail:
      "**Reduce the cost of being wrong, in order**\n\n1. *Make verification fast* — citations, highlighted source passages, showing the input it used.\n2. *Make correction cheap* — inline editing, partial acceptance, keep-this-discard-that.\n3. *Constrain the blast radius* — no irreversible actions without confirmation; never auto-send, auto-delete or auto-pay.\n4. *Signal uncertainty* — flag low-confidence outputs rather than presenting everything identically.\n5. *Always leave the manual path* — a user who cannot get the job done without the model will churn the first time it fails.\n\n**Framing sets the tolerance**\n\n'Suggested reply' invites review. 'Answer' asserts truth. The same output at the same accuracy produces very different trust depending on what you called it — and over-claiming is the fastest way to lose users permanently, because trust recovers far more slowly than it is lost.\n\n**The dangerous zone**\n\nHigh accuracy plus hard verification. At 95% correct, users stop checking — and the 5% goes through unexamined. Counter-intuitively, a slightly worse but obviously fallible feature can be safer than a nearly-right one in a domain where errors are expensive.\n\n**Measure the recovery, not only the failure**\n\nHow often users catch and fix errors, and how long it takes. That is the real quality of the design, and it is what tells you whether the feature is a net gain at its current accuracy.",
    mistakes: [
      "Treating the fix as purely a model-quality problem.",
      "Presenting uncertain output with uniform confidence.",
      "Automating an irreversible action on a probabilistic output.",
    ],
    followUps: [
      "Where would you refuse to ship this feature at all?",
      "How would you decide the accuracy bar for launch?",
    ],
    tags: ["AI", "trust", "design", "error handling", "judgment"],
    related: ["pm-q-ai-feature-worth-it", "pm-q-ai-metrics"],
    sources: [GH_PMIP],
  }),

  // ============================================================== METRICS
  metrics({
    id: "pm-q-metric-up-business-flat",
    category: "Method",
    title: "The metric went up and the business did not move",
    difficulty: "Hard",
    q: "You shipped a change, engagement went up 12%, and revenue did not move at all. What happened?",
    hint: "Four candidates: wrong metric, wrong users, offsetting effect, or not enough time.",
    answer:
      "There are four likely explanations and they are distinguishable. The metric may not be causally connected to revenue — engagement can be a vanity proxy, and 12% more sessions from users who were never going to convert changes nothing. The gain may be in the wrong segment — free users engaging more while paying users are unaffected. There may be an offsetting effect — more engagement in one surface at the expense of another, which a total-only view hides. Or the lag may simply be longer than the observation window, which is common on subscription products. I would segment by user type and by revenue contribution first, then look for cannibalisation, then check whether the effect could even have shown up yet.",
    detail:
      "**Work through them in order**\n\n1. *Segment.* Split engagement change by paying vs free, new vs existing, and by plan. A change concentrated in non-monetising users explains the result immediately.\n2. *Check for cannibalisation.* Did another surface decline? Total engagement flat with a redistribution inside it is very different from real growth.\n3. *Check the causal chain.* Write it out: more sessions → more of what? → which converts how? If a link in that chain is missing, engagement was never going to move revenue.\n4. *Check timing.* Annual contracts, monthly billing cycles and long sales cycles mean revenue effects can lag by a quarter. Also confirm the comparison window is not distorted by seasonality.\n5. *Check magnitude.* 12% of a metric that touches 3% of revenue is a rounding error. Compute the expected revenue effect *before* concluding it failed.\n\n**The uncomfortable possibility**\n\nEngagement may not be the right north star for this product at all. If a 12% move produces nothing, that is evidence about the metric, not only about the feature — and saying so is more valuable than defending the launch.\n\n**What good looks like**\n\nThe strongest answers state the expected revenue impact that was predicted *before* shipping, and compare against that. If nobody predicted one, the real finding is that the change shipped without a hypothesis.",
    mistakes: [
      "Concluding the feature failed without segmenting.",
      "Ignoring cannibalisation from another surface.",
      "Never having stated the expected revenue impact before launch.",
    ],
    followUps: [
      "The gain is entirely in free users. What do you do next?",
      "Would you keep the change?",
    ],
    tags: ["metrics", "root cause", "analysis", "scenario"],
    related: ["pm-c-north-star", "pm-c-guardrail-metrics"],
    sources: [GH_PM2, GH_PMIP],
  }),

  metrics({
    id: "pm-q-leading-lagging",
    category: "Method",
    title: "Leading and lagging indicators",
    difficulty: "Medium",
    q: "What is the difference between a leading and a lagging indicator, and why does a PM need both?",
    hint: "One you can steer by. The other confirms you were right, too late to act on.",
    answer:
      "A lagging indicator reports an outcome that has already happened — revenue, churn, retention. It is the truth, and it arrives too late to act on. A leading indicator moves earlier and predicts that outcome — for a subscription product, activation within the first week, or usage frequency in month one. You need both because a dashboard of only lagging metrics is a scoreboard you cannot steer by, while leading metrics alone can drift into proxies you optimise without moving anything real. The discipline is validating that your leading indicator actually predicts the lagging one, rather than assuming it, and re-checking that relationship as the product changes.",
    detail:
      "**Paired up**\n\n| Lagging (outcome) | Leading (predictive) |\n|---|---|\n| Quarterly revenue | qualified pipeline, trial starts |\n| Annual churn | week-one activation, monthly active use |\n| NPS | support ticket volume, time-to-resolution |\n| Expansion revenue | seats activated per account |\n\n**Validating the link**\n\nTake a historic cohort and check whether the leading indicator actually separated the users who later converted or retained from those who did not. If it does not separate them, it is a metric you like, not a predictor. Products that skip this end up with an 'activation' definition that everyone optimises and nothing follows from.\n\n**Why leading indicators drift**\n\nThe relationship is empirical, and product changes break it. An activation definition tuned before onboarding was redesigned may no longer predict anything. Re-validate periodically; it is a quiet source of badly aimed roadmaps.\n\n**How this shapes a team's rhythm**\n\nLeading indicators are what a team can move week to week and should sit on the team dashboard. Lagging indicators belong in the quarterly review. Confusing the two produces either paralysis — waiting on revenue to judge a sprint — or theatre, celebrating proxies that never showed up in the outcome.",
    mistakes: [
      "Assuming a leading indicator predicts without checking against cohorts.",
      "Judging weekly work by lagging outcomes.",
      "Keeping a leading metric after the product change that invalidated it.",
    ],
    followUps: [
      "How would you find a leading indicator for a product you just joined?",
      "Your leading indicator improves but the lagging one does not. What do you check?",
    ],
    tags: ["metrics", "leading indicators", "measurement", "method"],
    related: ["pm-c-north-star", "pm-q-metric-up-business-flat"],
    sources: [GH_PM2],
  }),

  // ================================================================== GTM
  gtm({
    id: "pm-q-launch-tiers",
    category: "Launch",
    title: "Not every release deserves a launch",
    difficulty: "Medium",
    q: "How do you decide how big a launch a given release deserves?",
    hint: "Tier it by who needs to change behaviour, and by whether it changes how the product is positioned.",
    answer:
      "I tier launches by how much behaviour has to change and how much it changes what the product *is*. A tier-three release is invisible to most users — in-product notes and a changelog entry, nothing more. Tier two is a meaningful capability for a defined segment: in-product messaging to those users, documentation, sales enablement, a targeted email. Tier one changes the positioning or opens a new segment: analyst and press briefing, launch content, a sales motion, pricing changes, and executive involvement. The judgment is that treating everything as tier one exhausts your audience and your team, and burns the attention you will need when something genuinely matters.",
    detail:
      "**The tiers**\n\n| Tier | Trigger | Activities |\n|---|---|---|\n| 3 | improvement, no behaviour change | release notes, changelog |\n| 2 | new capability for a segment | in-product messaging, docs, enablement, targeted email |\n| 1 | changes positioning or opens a segment | press/analysts, campaign, pricing, sales motion, exec support |\n\n**Internal readiness is the part that gets skipped**\n\nSupport must know before customers do; sales needs to know what it can promise; success needs to know which accounts to talk to. A feature launched externally before support has seen it produces a bad week that costs more than the launch gained. This is the single most common launch failure and it is entirely preventable.\n\n**Every tier still needs success criteria**\n\nDefine before launch what adoption at 30 days would count as success, so the release is evaluated rather than merely announced. Even tier three deserves a number.\n\n**The discipline nobody enjoys**\n\nSaying no to a tier-one launch for something that does not warrant it — usually because someone senior is attached to it. The cost is invisible and real: audiences that learn your announcements do not matter stop reading them.\n\n**Beta as its own decision**\n\nWhether to run a limited beta is separate from tier. Beta is for reducing risk on something operationally complex; a simple tier-one feature may need no beta, and a risky tier-three change may need one.",
    mistakes: [
      "Treating every release as a major launch.",
      "Launching externally before support and sales are ready.",
      "Defining no success criteria for smaller tiers.",
    ],
    followUps: [
      "An executive wants a press launch for a tier-three feature. What do you say?",
      "How would you measure a tier-two launch at 30 days?",
    ],
    tags: ["launch", "go-to-market", "enablement", "method"],
    related: ["pm-c-gtm", "pm-q-launch-success"],
    sources: [GH_OPM, GH_PM2],
  }),

  gtm({
    id: "pm-q-pricing-change-existing",
    category: "Pricing",
    title: "Raising the price for existing customers",
    difficulty: "Hard",
    q: "You need to raise prices on a product with existing customers. How do you approach it?",
    hint: "Model the revenue and the churn, then decide who is grandfathered and for how long.",
    answer:
      "I would model it before designing it: segment customers by plan, tenure and usage, estimate the churn response for each segment, and check whether the increase is net positive per segment rather than in aggregate — an increase that is strongly positive overall can still be badly negative in the segment you most want to keep. Then design the rollout: apply new pricing to new customers immediately, grandfather existing ones for a defined period, give long notice, and pair the increase with something that has genuinely improved. I would give the largest accounts a personal conversation rather than an email, and I would prepare the retention path — an annual commitment or a lower tier — so a customer's only options are not pay more or leave.",
    detail:
      "**Model first**\n\nBy segment: current revenue, proposed revenue, estimated churn, net effect. A 20% rise that loses 5% of small accounts is excellent; the same rise losing 5% of enterprise accounts may be a disaster. Aggregate numbers hide exactly the thing you need to see.\n\n**The mechanics that reduce damage**\n\n- New pricing for new customers first — it tests the market with no churn risk.\n- Grandfather existing customers for a defined period, and say when it ends.\n- 60–90 days' notice, never a surprise on an invoice.\n- Pair with real added value delivered *before* the increase, not promised after.\n- Offer an annual commitment at the old rate; many customers prefer certainty and you gain retention.\n- Personal outreach to the top accounts, from a human, before any announcement.\n\n**Why grandfathering is usually right**\n\nIt separates the fairness reaction from the price reaction. Most churn from price increases is about feeling ambushed rather than about the money — customers who feel dealt with fairly renew at higher prices far more often than the model predicts.\n\n**Watch the leading indicators**\n\nSupport sentiment, downgrade requests and renewal-conversation tone move within weeks; churn takes a full renewal cycle to appear. Do not conclude it went well after a month.\n\n**Be ready for the segment that walks**\n\nSometimes losing the price-sensitive tail is the intended outcome. If so, say it explicitly up front — it is a legitimate strategy, and it is very different from being surprised by churn afterwards.",
    mistakes: [
      "Judging the increase on aggregate revenue without segmenting.",
      "Announcing with short notice and no grandfathering.",
      "Promising future value instead of shipping it first.",
    ],
    followUps: [
      "Churn in the enterprise segment doubles. What do you do?",
      "How would you price differently for new customers than existing ones without it leaking?",
    ],
    tags: ["pricing", "monetization", "churn", "go-to-market", "scenario"],
    related: ["pm-q-pricing-new-product", "pm-q-saas-metrics"],
    sources: [GH_PM2, GH_OPM],
  }),

  // =========================================================== BEHAVIOURAL
  sense({
    id: "pm-q-influence-without-authority",
    category: "Leadership",
    title: "Influence without authority",
    difficulty: "Medium",
    q: "You need another team to prioritise work for you and you have no authority over them. How do you get it done?",
    hint: "Their roadmap has goals. Find where yours serves theirs, or find a path that does not need them.",
    answer:
      "I start from their goals rather than my request — the ask that gets prioritised is the one that helps them hit something they are already measured on, so the first job is understanding what that is. Then I make it as cheap as possible to say yes: precise scope, the analysis already done, a clear date and a clear reason. If it genuinely does not serve their goals, I stop trying to persuade at their level and get the priority set where both roadmaps are decided, with the business impact quantified. And in parallel I look for a version that does not need them at all, because a plan that depends entirely on another team's goodwill is a fragile plan.",
    detail:
      "**The sequence**\n\n1. *Understand their goals and their current load.* Ask, do not assume; teams are usually more constrained than they look from outside.\n2. *Find the overlap.* Often your request touches something they already want to do, and framing it that way changes the answer.\n3. *Reduce the cost of yes.* Bring the spec, the data, the design and the deadline. Vague asks lose to precise ones every time.\n4. *Build the relationship before you need it.* The PM who has helped that team before gets a different answer.\n5. *Escalate on impact, not on urgency.* At the level where both roadmaps are set, with numbers.\n6. *Have a plan B.* A worse version you can build yourself is real leverage, and sometimes it is simply the right answer.\n\n**What does not work**\n\nGoing over their PM's head first — it wins once and costs you every future request. Repeating the ask more urgently. Or implying your work matters more than theirs, which is exactly how it lands even when you do not say it.\n\n**What interviewers are testing**\n\nThat you understand a PM's job is mostly influence, and that you distinguish escalation as a legitimate tool from escalation as an act of aggression. The best answers include a case where the answer was no and you accepted it and adapted — that is more credible than an unbroken record of getting your way.",
    mistakes: [
      "Escalating before understanding their priorities.",
      "Bringing a vague ask and expecting them to scope it.",
      "Having no alternative if the answer is no.",
    ],
    followUps: [
      "They agree and then keep deprioritising it. What now?",
      "When is escalation the right first move rather than the last?",
    ],
    tags: ["influence", "leadership", "stakeholders", "behavioural"],
    related: ["pm-q-engineering-influence", "pm-q-say-no"],
    sources: [GH_PMIP, GH_OPM],
  }),

  sense({
    id: "pm-q-wrong-decision",
    category: "Judgment",
    title: "A decision you got wrong",
    difficulty: "Medium",
    q: "Tell me about a product decision you got wrong. How did you find out, and what did you do?",
    hint: "Name what you believed, why it was wrong, how fast you noticed, and what you changed in how you decide.",
    answer:
      "The answer needs five parts: what I decided and what I believed at the time, what actually happened, how I found out — and how quickly, which is the part most people skip — what I did once I knew, and what I changed about how I make that kind of decision. The strongest version is a decision that was defensible on the information available and still wrong, because it shows judgment rather than carelessness; and it should include the uncomfortable detail of what the mistake cost. A story where the error was spotted immediately and cost nothing is not a story about being wrong.",
    detail:
      "**The shape that works**\n\n*Decision.* We rebuilt onboarding around a guided setup wizard, believing drop-off was caused by users not knowing what to do first.\n\n*What happened.* Completion of the wizard was high and week-two retention did not move at all.\n\n*How I found out.* We had instrumented retention as the success measure before shipping, so it was visible at four weeks rather than at the quarterly review. I also went back and watched ten session recordings, which is what actually explained it.\n\n*What was really going on.* Users were not confused; they had not yet connected their data, so the product had nothing to show them. The wizard taught them how to use an empty product.\n\n*What I did.* Kept the wizard, reordered it around the data connection as the first step, and made the empty state useful with sample data.\n\n*What I changed.* I no longer accept a diagnosis of a funnel drop that comes only from the funnel. Now I watch sessions or talk to users before choosing which cause to build against.\n\n**What weakens it**\n\nA mistake with no cost. Blaming data quality, a stakeholder, or the team. And no durable change — without that it reads as a story you have told rather than a lesson you took.",
    mistakes: [
      "Choosing a low-stakes error that cost nothing.",
      "Attributing the failure to someone else.",
      "Ending without a specific change to how you now decide.",
    ],
    followUps: [
      "How long did it take you to admit it was wrong?",
      "What would have made you catch it sooner?",
    ],
    tags: ["behavioural", "judgment", "learning", "STAR"],
    related: ["pm-q-failed-project", "pm-q-decide-without-certainty"],
    sources: [GH_PMIP],
  }),

  sense({
    id: "pm-q-user-vs-data",
    category: "Trade-offs",
    title: "When the data and the users disagree",
    difficulty: "Hard",
    q: "Your analytics say the feature is working. Your customer interviews say people hate it. Which do you believe?",
    hint: "Both are true. They are measuring different things, and the disagreement itself is the finding.",
    answer:
      "Both, because they answer different questions and the contradiction is usually informative rather than a conflict to resolve. Analytics tell you what people do at scale but not why, and usage can be high because something is mandatory, because there is no alternative, or because it is on the only path to something people want. Interviews tell you why but from a small and self-selected group who are typically the most engaged or the most annoyed. So I would check whether the interviewees are representative, look for behavioural evidence of the dissatisfaction they describe — rage clicks, repeated attempts, support tickets, workarounds — and segment the analytics by the profile the interviewees match. Very often the answer is that the feature works for most users and is genuinely bad for a specific segment that happens to be loud, valuable, or both.",
    detail:
      "**Why 'working' can be an illusion**\n\nHigh usage of a step that is mandatory says nothing about satisfaction. A checkout flow has 100% usage among people who buy. Ask whether the metric could go up while the experience gets worse — if it could, it is not measuring quality.\n\n**Why interviews mislead**\n\nSelf-selection is severe: people who agree to talk are the enthusiasts and the frustrated. Eight people are not a distribution, and a vivid quote will outweigh a chart in a meeting even when the chart is right.\n\n**How to reconcile them**\n\n1. Identify the segment your interviewees belong to, then cut the analytics that way.\n2. Look for behavioural signatures of frustration — repeat attempts, abandonment mid-task, rage clicks, support volume, workarounds in exports or spreadsheets.\n3. Check *adjacent* metrics: usage flat but retention or expansion declining in that segment is the tell.\n4. If it is still ambiguous, run a targeted survey to size what the interviews described.\n\n**The senior framing**\n\n\"Quantitative tells me what and how much; qualitative tells me why. When they disagree, one of them is measuring the wrong thing — and finding out which is the actual work.\" Then say what you would do differently depending on the answer.",
    mistakes: [
      "Dismissing interviews as anecdote.",
      "Overriding the data because one interview was vivid.",
      "Not checking whether interviewees represent a distinct segment.",
    ],
    followUps: [
      "The unhappy users are 8% of accounts and 40% of revenue. What now?",
      "How many interviews would change your mind about a metric?",
    ],
    tags: ["research", "metrics", "qualitative", "trade-offs", "judgment"],
    related: ["pm-q-user-research-impact", "pm-q-metric-up-business-flat"],
    sources: [GH_PMIP, GH_PM2],
  }),
];
