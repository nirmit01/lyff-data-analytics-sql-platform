import { common, questionsFor } from "../helpers";
import type { DeepDiveItem } from "../types";
import { GFG_BA, GH_BA_SF } from "./requirements";

const del = questionsFor("DATA", "ba-delivery");

/**
 * Business analysis: delivery, validation and change.
 *
 * What happens to a requirement after it is agreed — how it moves through an
 * Agile or waterfall delivery, how it is tested and accepted, and how the
 * business is carried through the change. This is the half of the BA interview
 * that behavioural and scenario questions come from.
 */

export const BA_DELIVERY: DeepDiveItem[] = [
  del({
    id: "ba-q-agile-vs-waterfall",
    category: "Delivery",
    title: "Agile vs waterfall, and choosing between them",
    difficulty: "Medium",
    q: "What is the difference between Agile and waterfall, and how does the BA role change between them?",
    hint: "The difference is when you commit. The BA role changes from documenting up front to clarifying continuously.",
    answer:
      "Waterfall sequences the work — requirements, design, build, test, deploy — and commits to a full specification before development starts, which works when requirements are stable, the outcome is contractually fixed, or a regulator requires a signed baseline. Agile delivers in increments, committing only to the next slice and using working software to learn what the next requirement should be, which works when requirements are uncertain and feedback is available. The BA role shifts accordingly: in waterfall the BA produces a complete signed specification early and then manages change against it; in Agile the BA works a sprint or two ahead, refining just enough detail just in time, and spends far more time in conversation than in documents.",
    detail:
      "**When each is the right choice**\n\n| Choose waterfall when | Choose Agile when |\n|---|---|\n| Requirements are genuinely stable | Requirements are uncertain or will be discovered |\n| Fixed-price contract with defined scope | Outcome matters more than scope |\n| Regulatory sign-off on a baseline | Feedback loop with real users is available |\n| Hardware or physical dependencies | Software that can ship incrementally |\n\nThe honest answer is that most organisations run a hybrid — an up-front discovery and business case, then incremental delivery — and pretending it is pure either way is a sign of inexperience.\n\n**How the BA's day differs**\n\n| | Waterfall | Agile |\n|---|---|---|\n| Main artefact | BRD/FRD | backlog of stories with acceptance criteria |\n| Timing of detail | all up front | just in time, a sprint ahead |\n| Change | change request against a baseline | reprioritise the backlog |\n| Contact with the team | phases | daily |\n| Biggest risk | building the wrong thing correctly | losing the coherent whole in a stream of slices |\n\n**The risk Agile introduces that BAs must manage**\n\nA sequence of well-formed stories can still add up to an incoherent product. Somebody has to hold the end-to-end journey, the non-functional requirements and the business rules that span stories — in Agile that is usually the BA, and saying so shows you understand why the role still exists on an Agile team.\n\n**What not to say**\n\nThat Agile means no documentation. It means documentation proportionate to its use — and acceptance criteria, business rules and integration specifications are still written down.",
    mistakes: [
      "Presenting Agile as strictly better rather than better suited to uncertainty.",
      "Claiming Agile means no documentation.",
      "Not naming who holds end-to-end coherence on an Agile team.",
    ],
    followUps: [
      "Your organisation is 'Agile' but the budget is approved annually against fixed scope. How do you work?",
      "How do you handle non-functional requirements in a story-based backlog?",
    ],
    tags: ["agile", "waterfall", "SDLC", "delivery", "methodology"],
    related: ["ba-q-ba-in-scrum", "ba-q-backlog-refinement"],
    sources: [GFG_BA, GH_BA_SF],
  }),

  del({
    id: "ba-q-ba-in-scrum",
    category: "Agile",
    title: "The BA's role in Scrum, and the product owner boundary",
    difficulty: "Medium",
    q: "Scrum defines no business analyst role. What do you do on a Scrum team, and how do you work with the product owner?",
    hint: "Scrum names accountabilities, not job titles. Locate the work, then say who is accountable.",
    answer:
      "Scrum defines three accountabilities — product owner, scrum master, developers — and the BA work is real work that has to happen inside them. In practice a BA either *is* the product owner, or supports one by doing the analysis depth the PO has no time for: refining stories and writing acceptance criteria, working with the business between ceremonies, modelling processes and data, specifying integrations, and holding the end-to-end journey across sliced stories. The boundary I keep is that the product owner owns prioritisation and the value decision; I make the options and their trade-offs clear enough for that decision to be a good one. Where a BA gets into trouble is quietly making priority calls the PO should be making.",
    detail:
      "**Where the BA sits in each ceremony**\n\n| Ceremony | The BA's contribution |\n|---|---|\n| Backlog refinement | the main event — clarify stories, write acceptance criteria, split, expose dependencies |\n| Sprint planning | answer questions on committed stories; do not introduce new detail here |\n| Daily standup | unblock clarifications fast, take questions away rather than debating in the standup |\n| Sprint review | make sure the right business people are present and give real feedback |\n| Retrospective | participate as a team member; requirement churn is a retro topic |\n\n**Working a sprint ahead**\n\nThe rhythm that makes it work: while the team builds sprint N, the BA is refining sprint N+1 and doing discovery for N+2. Refining only what is being built now guarantees the team starts sprints with unanswered questions.\n\n**The PO boundary, stated cleanly**\n\n\"I bring the options, the impact and a recommendation. The product owner chooses.\" Keeping that line is what stops the BA from being accountable for value decisions without the authority to make them.\n\n**When the PO is absent or unavailable**\n\nA common and legitimate interview probe. The answer is not 'I decide' — it is to make the cost of unavailability visible (blocked stories, assumptions logged, decisions deferred) and escalate on evidence, while using logged assumptions to keep the team moving in the meantime.",
    mistakes: [
      "Claiming the BA and PO roles are the same thing.",
      "Refining only the current sprint, so planning starts with open questions.",
      "Making priority decisions in the PO's absence rather than escalating.",
    ],
    followUps: [
      "The product owner is unavailable for two sprints. What do you do?",
      "How do you handle a developer who starts a story before refinement is finished?",
    ],
    tags: ["scrum", "product owner", "agile", "ceremonies", "role"],
    related: ["ba-q-agile-vs-waterfall", "ba-q-backlog-refinement"],
    sources: [GH_BA_SF, common("A standard question for Agile business analyst and product owner roles.")],
  }),

  del({
    id: "ba-q-backlog-refinement",
    category: "Agile",
    title: "Running backlog refinement that actually reduces risk",
    difficulty: "Medium",
    q: "How do you run a backlog refinement session, and what makes a story ready to be pulled into a sprint?",
    hint: "Definition of ready. And the questions asked in refinement are worth more than the estimate produced.",
    answer:
      "Refinement is where the team turns a rough backlog item into something they could start on Monday: clarify the intent, agree acceptance criteria, surface dependencies and unknowns, split anything too large, and size it. I prepare beforehand so the session is spent on discussion rather than on me reading out a description, and I bring the genuinely open questions rather than pretending to have answers. A story is ready when the team understands the business intent, acceptance criteria including exception paths exist, dependencies are known and resolvable, it is small enough for one sprint, and there is no unanswered question that could stop work — a definition of ready that the team wrote and enforces.",
    detail:
      "**The definition of ready, as a checklist**\n\n- Business value and intent are clear.\n- Acceptance criteria written, covering unhappy paths.\n- Dependencies identified and either resolved or scheduled.\n- Small enough to finish comfortably within one sprint.\n- Design or UX input available where the story needs it.\n- No open question that would block a developer on day one.\n- Estimated by the people who will do the work.\n\n**What makes a session productive**\n\nCirculate the items beforehand. Timebox each one — five to ten minutes; anything running longer has an unknown that belongs in a spike rather than in the room. Capture decisions in the ticket as they are made, not afterwards from memory. Bring the business rules and data questions, because those are what actually delay a build.\n\n**The estimate is the by-product**\n\nThe value of refinement is the questions surfaced, not the number. When two developers estimate wildly differently, that gap is information — they are imagining different scopes — and chasing it is more useful than averaging it.\n\n**Splitting patterns worth knowing**\n\nBy workflow step, by business rule variation, by data subset, by happy path then edge cases, by interface (API before UI only when the API alone is genuinely demonstrable). Never by technical layer, and never into 'analysis story / build story', which just reintroduces waterfall inside a sprint.\n\n**How much backlog to keep ready**\n\nRoughly one and a half to two sprints. Less and the team starves; more and you have written detail that reprioritisation will throw away.",
    mistakes: [
      "Using refinement to read out descriptions rather than resolve questions.",
      "Marking stories ready with open dependencies to hit a planning date.",
      "Splitting stories by technical layer.",
    ],
    followUps: [
      "A story keeps being carried over across sprints. What is going on?",
      "How would you handle a story the team cannot estimate at all?",
    ],
    tags: ["refinement", "definition of ready", "story splitting", "agile"],
    related: ["ba-q-ba-in-scrum", "ba-q-user-stories"],
    sources: [GH_BA_SF, common("A recurring Agile delivery question in business analyst interviews.")],
  }),

  del({
    id: "ba-q-uat",
    category: "Testing",
    title: "Planning and running user acceptance testing",
    difficulty: "Medium",
    q: "How do you plan and run UAT, and how is it different from system testing?",
    hint: "System testing asks whether it works. UAT asks whether it works for the business, using their data.",
    answer:
      "System testing verifies the software against the specification and is done by QA; UAT validates that the delivered solution lets the business do its actual job, and is done by the people who will use it, on realistic data and end-to-end scenarios rather than isolated features. Planning it means defining entry criteria (system testing complete, environment and data ready, known defects triaged), writing business-scenario scripts traced back to requirements so coverage is provable, naming and freeing the right testers, agreeing exit criteria and a defect severity scale up front, and running a defect triage with the business present. The failure mode is treating UAT as a demonstration — if nothing is found, UAT was not run.",
    detail:
      "**The comparison**\n\n| | System testing | UAT |\n|---|---|---|\n| Question | does it meet the spec? | can we run the business with it? |\n| Run by | QA | business users |\n| Data | test data | production-like data |\n| Scope | features and integrations | end-to-end business scenarios |\n| Failure means | defect | requirement gap or misunderstanding |\n\n**Entry criteria worth insisting on**\n\nSystem testing signed off, no open critical defects, environment stable and refreshed, test data representative, testers trained on the new process. Starting UAT on an unstable build burns the business's goodwill and their limited time, and you will not get either back.\n\n**Getting real testers**\n\nThe most common practical failure is that business users are given UAT on top of a full workload and test at 11pm. Their time must be formally released by their manager, and that is a conversation to have weeks in advance, not the week before.\n\n**Scenarios, not clicks**\n\n\"Process a return for an order paid partly on a gift card\" beats a fifteen-step script, because it exercises what the business actually does and lets the tester notice things a script would walk them past.\n\n**Defect triage**\n\nAgree severities before you start, and hold triage with business and technical people together. Two categories need care: 'it works as specified but not as we need' is a requirement gap and goes to change control, not to the developer's bug queue; and cosmetic issues should not be allowed to block a go-live decision that hinges on critical defects.\n\n**Exit**\n\nExit criteria agreed in advance — all critical and high defects closed, all Must requirements covered by a passed scenario — plus a written sign-off. Anything deferred is listed explicitly with an owner and a date, so nothing is 'closed' by fatigue.",
    mistakes: [
      "Running UAT as a demo, where the BA drives and users watch.",
      "Starting without stable environment and representative data.",
      "Logging requirement gaps as defects, which hides real scope change.",
    ],
    followUps: [
      "UAT finds a requirement gap two days before go-live. What do you do?",
      "How do you get business users released to test?",
    ],
    tags: ["UAT", "testing", "acceptance", "defects", "sign-off"],
    related: ["ba-q-acceptance-criteria", "ba-q-traceability-matrix"],
    sources: [GH_BA_SF],
  }),

  del({
    id: "ba-q-impact-analysis",
    category: "Change",
    title: "Impact analysis on a change request",
    difficulty: "Medium",
    q: "A change request arrives mid-build. How do you assess its impact?",
    hint: "Impact is not just developer days. Trace it across requirements, tests, data, process and people.",
    answer:
      "I trace the change outward rather than estimating it in isolation. First, which requirements it touches directly and which others depend on them, using the traceability links; then the downstream artefacts — design, existing code, test cases that must be rewritten and regression scope; then data, including whether existing records need migration or backfill; then integrations and any external party that has to change; then the business process, training material and go-live plan. Only then do I put effort, cost, schedule and risk on it, and present the options — accept and move the date, accept and drop something equivalent, defer, or reject — to whoever owns the decision.",
    detail:
      "**The dimensions people forget**\n\nRegression testing scope is almost always underestimated; existing data may need backfilling under the new rule; interfaces to other systems may need a partner's release cycle, which you do not control; the change may invalidate training material and process documents already produced; and the sequencing may have knock-on effects on other teams' plans.\n\n**Distinguish urgent from important**\n\n'Urgent' usually means somebody wants it now. Ask what happens if it lands in the next release instead — genuine urgency has a date attached to it, from a regulator, a contract or a customer commitment.\n\n**Present options, not a verdict**\n\n| Option | Impact |\n|---|---|\n| Accept now | +9 days, release slips one sprint |\n| Accept, swap | in this sprint if the export feature moves to the next |\n| Defer to next release | no impact now; manual workaround for six weeks |\n| Reject | £X of benefit forgone |\n\nThe decision belongs to the sponsor or product owner. Your job is that they cannot make it uninformed.\n\n**Record it**\n\nUpdate the baseline, the traceability and the affected test cases when it is approved. A change accepted verbally and never traced is how a requirement silently loses its test coverage.\n\n**The judgement question underneath**\n\nInterviewers use this to see whether you understand that saying yes has a price that someone else must agree to pay — and whether you will do the tracing work rather than guessing.",
    mistakes: [
      "Estimating only the development effort.",
      "Forgetting regression scope and existing data under the new rule.",
      "Approving small changes informally, so the baseline drifts.",
    ],
    followUps: [
      "The change is legally mandated. Does your process differ?",
      "How do you handle a series of small changes that individually seem trivial?",
    ],
    tags: ["change request", "impact analysis", "traceability", "scenario"],
    related: ["ba-q-scope-creep", "ba-q-traceability-matrix"],
    sources: [GH_BA_SF, common("A recurring change-management scenario in business analyst interviews.")],
  }),

  del({
    id: "ba-q-benefits-realisation",
    category: "Outcomes",
    title: "Benefits realisation after go-live",
    difficulty: "Hard",
    q: "The project went live on time and on budget. How do you know it worked?",
    hint: "Against the baseline in the business case — and someone has to still be measuring after the team disbands.",
    answer:
      "On time and on budget describes the delivery, not the outcome. Knowing whether it worked means measuring the benefit metrics named in the business case against their pre-project baseline, at a defined point after go-live — usually three to six months, once the post-implementation dip has passed and behaviour has settled. That requires three things arranged before go-live: a baseline captured while the old process was still running, named benefit owners in the business rather than in the project, and a scheduled review with a date in the diary. Without those the benefits case quietly becomes unfalsifiable, which is why most organisations cannot say whether their projects worked.",
    detail:
      "**Why baselines must be captured early**\n\nOnce the old process is gone, you cannot measure it. If cycle time was never measured before, any post-go-live number is uninterpretable. Capturing the baseline is a discovery-phase task, and forgetting it is the single most common reason benefits cannot be proven.\n\n**Timing the measurement**\n\nProductivity usually *dips* after go-live while people learn, then recovers and improves. Measuring at week two produces a false negative; measuring at month twelve invites so much other change that attribution collapses. Three to six months is the usual compromise, stated in advance so the result is not chosen after the fact.\n\n**Attribution is genuinely hard**\n\nOther things changed too — volumes, staffing, the market. Where possible use a comparison: a region that has not yet migrated, or the same period last year. Where it is not possible, say so and present the number with that caveat rather than claiming causation you cannot support.\n\n**Ownership after the project ends**\n\nThe project team disbands; the benefit does not arrive until months later. Each benefit needs an owner in the line business, with it written into their objectives. A benefit owned by a project that no longer exists is not owned.\n\n**When the benefit did not materialise**\n\nSay so, and find out why: adoption too low, the process changed but the behaviour did not, the baseline was optimistic, or the benefit was never achievable. That finding is more valuable to the organisation than a defensive re-cut of the numbers — and interviewers are specifically listening for whether you would report an uncomfortable result honestly.",
    mistakes: [
      "Declaring success on delivery metrics — time, budget, scope — alone.",
      "No pre-project baseline, so improvement cannot be demonstrated.",
      "Measuring immediately after go-live, during the learning dip.",
    ],
    followUps: [
      "Adoption is 30% after three months. What do you do?",
      "How would you separate your project's effect from a market change?",
    ],
    tags: ["benefits", "post-implementation review", "outcomes", "measurement"],
    related: ["ba-q-cost-benefit", "ba-q-kpi-definition"],
    sources: [common("A senior business analyst question on whether the candidate distinguishes delivery from outcome.")],
  }),

  del({
    id: "ba-q-change-management",
    category: "Change",
    title: "Getting the business to actually adopt the change",
    difficulty: "Medium",
    q: "The new system is technically fine but people keep using the old spreadsheet. What went wrong and what do you do?",
    hint: "Adoption is not a training problem by default. Find out whether the new way is genuinely worse for them.",
    answer:
      "First I find out why, because the three likely causes need opposite responses: the new system may genuinely not support something the spreadsheet did, which is a requirements gap and my failure; people may not know how to do their task in it, which is training and job aids; or they may know how and resent it, which is a change management and incentives problem. I would sit with the users doing the work rather than survey them, because the missing capability is usually visible in ten minutes. Then I would fix what is genuinely missing, make the new path easier than the old one, and — only once the new way actually works — remove access to the spreadsheet, because parallel paths never converge on their own.",
    detail:
      "**Diagnose before treating**\n\n| Symptom | Cause | Response |\n|---|---|---|\n| 'It can't do X' and they are right | requirements gap | prioritise the gap; own the miss |\n| 'It takes twelve clicks' | workflow designed around the data model, not the job | usability fix, often small |\n| 'I didn't know it could' | training or discoverability | job aids, floorwalking, in-app guidance |\n| 'My manager still wants the spreadsheet' | reporting need not migrated | migrate the report, then the behaviour follows |\n| 'This was done to us' | no engagement during the project | this is the expensive one to fix late |\n\n**Why the last row matters most**\n\nAdoption is largely decided during the project, not after it. Users who were involved in defining the change defend it; users who first meet it in training resist it. If you are diagnosing adoption after go-live, some of the answer is always in how the project was run.\n\n**Make the new way the easy way**\n\nAs long as the spreadsheet is available and easier, it wins. Migrate the reports that the spreadsheet feeds, close the workflow gaps, then withdraw it on an announced date with support in place. Withdrawing it *before* fixing the gaps creates shadow copies and destroys trust.\n\n**Measure adoption properly**\n\nNot logins. Task completion in the new system as a share of total task volume, by team — that shows you exactly where resistance is concentrated, and it is usually one team with a real unmet need rather than a general attitude problem.",
    mistakes: [
      "Assuming resistance is attitudinal and prescribing more training.",
      "Removing the old tool before closing the gaps that keep people on it.",
      "Measuring adoption by logins rather than by work actually done in the system.",
    ],
    followUps: [
      "One team of eight is the entire adoption gap. What do you do?",
      "How would you have prevented this during the project?",
    ],
    tags: ["change management", "adoption", "training", "scenario"],
    related: ["ba-q-benefits-realisation", "ba-q-uat"],
    sources: [GH_BA_SF, common("A common scenario question testing whether the candidate treats adoption as a design problem.")],
  }),

  del({
    id: "ba-q-difficult-project",
    category: "Behavioural",
    title: "Describe a project that went badly",
    difficulty: "Medium",
    q: "Tell me about a project that did not go well, and what you did about it.",
    hint: "STAR, with a real failure and a specific change to your own practice.",
    answer:
      "Structure it as STAR — situation, task, action, result — and choose a genuine failure rather than a disguised success. The strongest version names what went wrong, is specific about your own contribution to it rather than blaming stakeholders, describes the concrete action you took once you saw it, gives the honest outcome including what was not recovered, and ends with a specific change you made to how you work that you can point to on a later project. The change is the part interviewers are actually assessing; a story with no durable lesson reads as bad luck rather than learning.",
    detail:
      "**A worked shape**\n\n*Situation.* A reporting migration where the requirements came from department heads, none of whom ran the reports themselves.\n\n*Task.* I owned requirements for 40 reports on a fixed regulatory date.\n\n*Action, after it went wrong.* UAT found that a third of the reports were unusable — filters and breakdowns the actual analysts relied on daily had never been mentioned, because I had only spoken to managers. I stopped writing specifications, spent three days sitting with the analysts who ran the reports, rewrote the requirements for the affected reports, and took a re-planned scope to the sponsor with two options rather than a slipped date.\n\n*Result.* We delivered the regulatory reports on the deadline and the remaining twelve six weeks later. It cost about five weeks of rework, and I said so to the sponsor at the time.\n\n*Change.* I now insist on speaking to whoever performs the work, not only whoever owns it, and I treat a requirement sourced only from a manager as unvalidated.\n\n**What sinks this answer**\n\nBlaming stakeholders for not knowing what they wanted — that is the job. Choosing a failure so trivial it costs nothing to admit. Or an ending where everything was recovered perfectly, which reads as untrue.\n\n**The one to avoid**\n\nDo not pick a failure caused by a named colleague's incompetence. Even when true, it tells the interviewer how you will describe them one day.",
    mistakes: [
      "Choosing a fake failure that resolves into a success.",
      "Blaming stakeholders or a named colleague.",
      "Ending without a specific, durable change to your own practice.",
    ],
    followUps: [
      "What would you do differently if the same situation arose tomorrow?",
      "How did the sponsor react when you told them?",
    ],
    tags: ["behavioural", "STAR", "failure", "learning"],
    related: ["ba-q-conflicting-stakeholders", "ba-q-uat"],
    sources: [GH_BA_SF],
  }),

  del({
    id: "ba-q-explain-technical",
    category: "Behavioural",
    title: "Explaining technical constraints to a non-technical stakeholder",
    difficulty: "Easy",
    q: "How do you explain a technical constraint to a business stakeholder who does not want to hear it?",
    hint: "Translate the constraint into their currency: time, money, risk, or what they can and cannot have.",
    answer:
      "I translate the constraint into a business consequence and an option set rather than explaining the technology. The stakeholder does not need to understand why a legacy interface only supports a nightly batch; they need to know that the data will be up to 24 hours old, what that means for their decisions, and what it would cost to change it. So I state the impact in their terms, offer options with prices, give a recommendation, and check understanding by asking them to tell me what they will do differently — not by asking whether it makes sense, which everyone answers yes to.",
    detail:
      "**The translation pattern**\n\n> Not: \"the source system only exposes a nightly batch extract with no CDC.\"\n>\n> Instead: \"the figures will be as of last night, not live. For your monthly review that is fine. For chasing same-day stock it is not — and making it live is roughly six weeks and needs the vendor. Which of those two matters more?\"\n\n**The four moves**\n\n1. State the consequence in business terms.\n2. Say what it does and does not prevent them from doing.\n3. Give options with cost and time attached.\n4. Recommend one, and say why.\n\n**Analogies: useful, with a limit**\n\nA good analogy makes a constraint intuitive. A stretched one invites an argument about the analogy itself. Use one, then return to the actual numbers.\n\n**'Not wanting to hear it' is the real question**\n\nResistance usually means the constraint threatens a commitment they have already made to someone else. Naming that directly — \"I think the issue is you've promised this for Q3\" — moves the conversation to the actual problem, which is usually solvable by staging the delivery.\n\n**Never do this**\n\nSay 'it's technically impossible' when you mean it is expensive. Someone will eventually find out it was possible, and everything else you said becomes suspect.",
    mistakes: [
      "Explaining the technology instead of the consequence.",
      "Saying 'impossible' when the truth is 'expensive'.",
      "Checking understanding by asking 'does that make sense?'",
    ],
    followUps: [
      "They insist anyway and escalate. What now?",
      "How do you keep credibility if the constraint later turns out to be avoidable?",
    ],
    tags: ["communication", "stakeholders", "behavioural", "constraints"],
    related: ["ba-q-conflicting-stakeholders", "ba-q-stakeholder-analysis"],
    sources: [GH_BA_SF],
  }),

  del({
    id: "ba-q-raid-log",
    category: "Delivery",
    title: "Running a RAID log so it changes decisions",
    difficulty: "Easy",
    q: "What is a RAID log and how do you keep it from becoming a document nobody reads?",
    hint: "Every entry needs an owner and a next date. Entries without both are decoration.",
    answer:
      "A RAID log records Risks, Assumptions, Issues and Dependencies in one register reviewed at every checkpoint. It stays useful only if every entry has a named owner, a next action with a date, and a status that actually changes between reviews — and if the review is spent on the entries that moved or are overdue rather than reading the whole list aloud. I also close things: a log that only grows is one nobody trusts, because the live items get lost among forty stale ones.",
    detail:
      "**The four, and what each needs**\n\n| | Definition | Needs |\n|---|---|---|\n| Risk | might happen, would hurt | probability, impact, mitigation, owner |\n| Assumption | believed true, unverified | validation action and a date |\n| Issue | already happened | action, owner, target resolution date |\n| Dependency | needed from outside | the team, the date needed, escalation route |\n\n**Scoring risks without pretending to precision**\n\nProbability × impact on a simple scale is enough to sort. What matters more is the mitigation being a real action with an owner, not 'monitor closely', which means nobody is doing anything.\n\n**The escalation trigger**\n\nDefine in advance what makes something escalate — a risk above a threshold, a dependency that misses its date, an issue open beyond an agreed period. Automatic triggers remove the awkward judgement call about whether to raise it.\n\n**Keeping it honest**\n\nThe most common failure is political: risks get softened or dropped because a steering group does not want to see them. Recording a risk that later materialises, with its documented mitigation and escalation, is what protects both the project and you. A risk removed to keep a report green is the one that becomes an issue.\n\n**When an assumption turns false**\n\nIt becomes an issue immediately, and often a change request. That transition is the log doing its job, and it is worth saying so in an interview — the log is an early-warning system, not a compliance artefact.",
    mistakes: [
      "Entries with no owner or no next date.",
      "Never closing anything, so live items drown in stale ones.",
      "Softening or removing risks for reporting reasons.",
    ],
    followUps: [
      "A steering group asks you to remove a risk from the report. What do you do?",
      "How is a RAID log different from a risk register?",
    ],
    tags: ["RAID", "risk", "issues", "dependencies", "governance"],
    related: ["ba-q-assumptions-constraints-risks", "ba-q-impact-analysis"],
    sources: [common("A delivery-governance question repeated across BA and project analyst interviews.")],
  }),

  del({
    id: "ba-q-mid-sprint-scope",
    category: "Agile",
    title: "A stakeholder demands work be added mid-sprint",
    difficulty: "Hard",
    q: "A senior stakeholder wants a new requirement added in the middle of a sprint. How do you handle it?",
    hint: "The sprint goal is the test. Then it is arithmetic, and the product owner's decision.",
    answer:
      "I check it against the sprint goal and the sprint's remaining capacity, then hand a clear choice to the product owner rather than a yes or a no. If it genuinely cannot wait — a production incident, a regulatory or contractual deadline — the honest options are to swap it against committed work of equivalent size, or in the extreme to cancel the sprint and re-plan, which Scrum allows precisely for this. If it can wait, it goes to the top of the next sprint's candidates. What I avoid is adding it silently on top of the commitment, because the team then misses the sprint goal and the cost of the interruption becomes invisible, which guarantees it happens again.",
    detail:
      "**The questions, in order**\n\n1. What breaks if this lands in two weeks instead of now? Genuine urgency has a date and a consequence.\n2. Does it serve the current sprint goal, or a different one?\n3. What is the size, honestly, including testing?\n4. What comes out to make room?\n\n**Why 'just add it' is the worst option**\n\nIt looks accommodating and it destroys three things: the sprint goal, the team's ability to forecast, and any evidence that interruptions have a cost. Six months later nobody can explain why velocity is unpredictable.\n\n**Who decides**\n\nThe product owner. The BA's job is that the trade-off is visible and quantified; the scrum master protects the team's process. Going around the PO because the requester is senior undermines both roles at once.\n\n**If it happens repeatedly**\n\nThat is a systemic finding for the retrospective, not a series of individual incidents. Two common fixes: reserve a percentage of capacity each sprint for unplanned work, sized from history; or shorten the sprint, so the wait for the next planning point is short enough that people stop fighting it.\n\n**The tone that works**\n\nNever refuse. \"We can do that — it's about three days, so either the reconciliation report moves to next sprint or the release date moves. Which would you rather?\" That is cooperative and it still makes the cost land with the person asking.",
    mistakes: [
      "Refusing on process grounds rather than pricing the trade-off.",
      "Accepting the work on top of the commitment to avoid conflict.",
      "Bypassing the product owner because the requester is senior.",
    ],
    followUps: [
      "It happens every sprint. What do you change?",
      "When is cancelling a sprint the right call?",
    ],
    tags: ["agile", "sprint goal", "scope", "stakeholders", "scenario"],
    related: ["ba-q-scope-creep", "ba-q-ba-in-scrum"],
    sources: [GH_BA_SF, common("A frequent Agile scenario question in business analyst and product owner interviews.")],
  }),

  del({
    id: "ba-q-vague-request",
    category: "Behavioural",
    title: "The stakeholder asks for a dashboard and nothing else",
    difficulty: "Medium",
    q: "A director says 'I need a dashboard'. What do you do next?",
    hint: "They have named a solution. Find the decision they are trying to make.",
    answer:
      "A dashboard is a solution, so my first job is to find the problem behind it. I ask what decision they will make with it, what they do today instead, how often, and what they would do differently if the number were bad — that last question is the sharpest, because if there is no different action then the dashboard changes nothing and something else is going on. Very often the real need is narrower: one alert when a threshold is breached, one weekly figure in an existing email, or a single answer to a one-off question. Building the requested dashboard without asking risks delivering something used twice and abandoned, which is the most common fate of internal reporting.",
    detail:
      "**The questions that do the work**\n\n- What decision does this support?\n- What would you do differently if the number were bad?\n- How do you answer this today, and what is wrong with that?\n- How often do you need it, and how fresh must it be?\n- Who else needs it, and would they read it the same way?\n- What happens if we do nothing?\n\n**The pattern behind the request**\n\n'I need a dashboard' often decodes to 'I get asked this in a meeting every Monday and I have to chase someone for it'. That is solved by a scheduled email with four numbers, not by a dashboard project — and the stakeholder is usually delighted, because they get it next week instead of next quarter.\n\n**When a dashboard genuinely is right**\n\nRepeated monitoring, several audiences, the need to slice by dimension, and a real action attached to what it shows. Then define the metrics precisely, agree the audience and the refresh, and — critically — agree what it deliberately does not answer, or it grows forty tiles and dies of irrelevance.\n\n**Do not skip the 'what would you do differently'**\n\nIf the answer is 'nothing, I just like to see it', you have found a reporting habit rather than a requirement. That is worth naming diplomatically, because the same effort spent on a decision people act on is worth far more.\n\n**Why interviewers like this question**\n\nIt separates order-takers from analysts, in about ninety seconds.",
    mistakes: [
      "Going straight to gathering metric definitions for the requested dashboard.",
      "Not asking what action the number would trigger.",
      "Delivering a dashboard that answers everything and so answers nothing.",
    ],
    followUps: [
      "They insist on the dashboard anyway. What do you do?",
      "How would you decide what to leave off it?",
    ],
    tags: ["elicitation", "problem framing", "dashboard", "behavioural"],
    related: ["ba-q-kpi-definition", "ba-q-what-is-ba"],
    sources: [common("A framing question repeated across analyst and BA interview preparation material.")],
  }),
];
