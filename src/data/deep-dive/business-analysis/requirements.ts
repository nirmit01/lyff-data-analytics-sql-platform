import { common, gfg, github, questionsFor } from "../helpers";
import type { DeepDiveItem } from "../types";

const req = questionsFor("DATA", "ba-requirements");

/**
 * Business analysis: requirements and stakeholders.
 *
 * This is the half of the BA interview that no other track covers. A business
 * analyst is not tested on writing a faster query — they are tested on turning
 * a vague business ask into something a team can build and a sponsor will sign
 * off on, and on surviving the stakeholders who disagree about what it is.
 *
 * Sourcing: the GeeksforGeeks business analyst question list publishes most of
 * these as asked questions; the rest are COMMON_INTERVIEW_QUESTION, repeated
 * across BA preparation material with no single interview behind them.
 */

export const GFG_BA = gfg(
  "Business Analyst Interview Questions",
  "https://www.geeksforgeeks.org/business-analyst-interview-questions/",
  "Question published in the GeeksforGeeks business analyst interview question list.",
);
export const GH_BRD = github(
  "SwatiS-hash/BRD_FRD",
  "https://github.com/SwatiS-hash/BRD_FRD",
  "Repository of worked BRD and FRD documents used as BA requirement-gathering practice.",
);
export const GH_BA_SF = github(
  "amitastreait — Salesforce Business Analyst interview guide",
  "https://gist.github.com/amitastreait/5e47a01615391bb2a2efdc249e0ae8b2",
  "Published business analyst interview preparation guide covering elicitation, AS-IS/TO-BE and Agile.",
);

export const BA_REQUIREMENTS: DeepDiveItem[] = [
  req({
    id: "ba-q-what-is-ba",
    category: "Fundamentals",
    title: "What does a business analyst actually do?",
    difficulty: "Easy",
    q: "What is business analysis, and what is the business analyst accountable for?",
    hint: "Not 'gathers requirements'. Name the gap the role exists to close.",
    answer:
      "Business analysis is the practice of identifying a business need and defining the solution that meets it. The BA is accountable for the *definition* — that the problem is understood, that the requirements describing the solution are complete, unambiguous and agreed by the people who have to live with them, and that what gets built can be traced back to a business objective. They do not own delivery and they do not own the commercial decision; they own the shared understanding those two depend on.",
    detail:
      "**The one-line version**\n\nA BA turns an ambiguous business problem into a specification a team can build and a sponsor will sign off on.\n\n**What that decomposes into**\n\n- *Understand the business.* The current process, who does what, where the cost or delay actually is.\n- *Elicit.* Get requirements out of stakeholders who often cannot articulate them unprompted.\n- *Analyse.* Separate the stated want from the underlying need, resolve contradictions, find the gaps nobody mentioned.\n- *Specify.* Write it down so that a developer, a tester and a sponsor all read the same meaning.\n- *Validate.* Confirm the built thing does what was agreed, and that the agreed thing solved the problem.\n\n**Why 'requirements gatherer' is the wrong answer**\n\nGathering implies the requirements already exist and merely need collecting. They usually do not. Stakeholders describe solutions they have imagined, not the problems they have. The analytical work is precisely the part 'gathering' leaves out.\n\n**The distinction interviewers listen for**\n\nBA vs project manager: the BA owns *what and why*, the PM owns *when and how*. BA vs product manager: the product manager decides which problems the business will invest in; the BA makes the chosen one buildable. In many organisations one person wears two of these hats, and saying so is realistic.",
    mistakes: [
      "Answering 'I gather requirements from stakeholders', which describes a scribe.",
      "Claiming ownership of delivery dates or commercial priority.",
    ],
    followUps: [
      "Where does the BA role end and the product owner's begin?",
      "What do you do when a stakeholder gives you a solution instead of a problem?",
    ],
    tags: ["business analysis", "role", "fundamentals", "requirements"],
    sources: [GFG_BA],
  }),

  req({
    id: "ba-q-brd-frd-srs",
    category: "Documentation",
    title: "BRD vs FRD vs SRS",
    difficulty: "Medium",
    q: "What is the difference between a BRD, an FRD and an SRS, and who is each written for?",
    hint: "Same project, three altitudes. Ask who signs each one.",
    answer:
      "A BRD states the business need and the outcome the business is paying for, written for the sponsor — it says *why*. An FRD states what the system must do to satisfy that need, written for the delivery team — it says *what*. An SRS is the full software specification covering both functional and non-functional requirements, interfaces and constraints, and in many organisations replaces the FRD entirely. The sequence matters: the BRD is signed before the FRD is written, so every functional requirement can be traced up to a business objective.",
    detail:
      "**The three documents side by side**\n\n| | BRD | FRD | SRS |\n|---|---|---|---|\n| Answers | why are we doing this? | what must the system do? | what must the system do, and how well? |\n| Audience | sponsor, business owners | developers, testers, architects | the whole delivery team |\n| Written in | business language, no system detail | system behaviour, still solution-neutral where possible | full technical specification |\n| Typical contents | objectives, scope, benefits, success measures, high-level requirements, assumptions | functional requirements, process flows, use cases, business rules, data requirements | functional + non-functional, interfaces, constraints, quality attributes |\n| Signed by | project sponsor | business and technical leads | technical stakeholders |\n\n**Why organisations keep both**\n\nThe BRD protects against building the wrong thing; the FRD protects against building the right thing wrongly. Skipping the BRD is how a project ships exactly what was asked and still fails its benefits case.\n\n**The honest nuance to offer**\n\nMany Agile teams write neither, replacing them with an epic-level problem statement plus user stories with acceptance criteria. That is the same three altitudes — business outcome, system behaviour, quality bar — delivered incrementally rather than in one signed document. Saying that shows you understand the *purpose* rather than the template.\n\n**What FRD/SRS must never contain**\n\nImplementation choices. 'Store the customer record in Redis' is a design decision; the requirement is the response-time and durability constraint that makes it a reasonable one.",
    mistakes: [
      "Describing the FRD as 'more detailed BRD' without naming the different audience.",
      "Putting technical design decisions into a functional requirement.",
      "Writing the FRD before anyone has signed the BRD, so scope has no anchor.",
    ],
    followUps: [
      "Which of these would you drop on a six-week Agile project, and why?",
      "How do you keep the FRD in sync when the BRD changes mid-project?",
    ],
    tags: ["BRD", "FRD", "SRS", "documentation", "requirements"],
    related: ["ba-q-functional-vs-nonfunctional", "ba-q-traceability-matrix"],
    sources: [GFG_BA, GH_BRD],
  }),

  req({
    id: "ba-q-elicitation-techniques",
    category: "Elicitation",
    title: "Requirement elicitation techniques and when each one works",
    difficulty: "Medium",
    q: "Which requirement elicitation techniques do you use, and how do you choose between them?",
    hint: "Choose by what you are missing: unknown process, conflicting opinions, or unspoken behaviour.",
    answer:
      "The main techniques are interviews, workshops, document analysis, observation or job shadowing, surveys, prototyping, and reviewing existing systems and data. I choose by what kind of unknown I am facing: interviews when I need depth from one expert, workshops when stakeholders disagree and the disagreement itself has to be resolved in the room, observation when what people say they do differs from what they do, document and data analysis when the current process is undocumented but leaves traces, and prototyping when the stakeholder cannot describe what they want but will recognise it.",
    detail:
      "**Match the technique to the unknown**\n\n| The problem | The technique |\n|---|---|\n| One expert holds knowledge nobody wrote down | Interview |\n| Several stakeholders want incompatible things | Facilitated workshop / JAD session |\n| The documented process is not the real process | Observation, job shadowing |\n| Nobody can describe the target state | Prototype or wireframe, then react |\n| Need input from hundreds of users | Survey, then interviews on the outliers |\n| Legacy system with no owner left | Document analysis, reverse-engineering, data profiling |\n\n**Why observation is undervalued**\n\nPeople describe the process as it is supposed to work. The workaround they have used every day for three years is invisible to them, and it is usually the requirement.\n\n**Running a workshop that actually resolves things**\n\nInvite decision-makers, not only informed people; circulate the current understanding beforehand so the session is spent on disagreements rather than briefing; timebox each item; and end with named owners and dated decisions. A workshop that produces 'we will discuss it further' failed.\n\n**Always close the loop**\n\nEvery technique ends with playback: restate what you heard, in writing, and get confirmation. Requirements are agreed, not received.",
    mistakes: [
      "Using interviews for everything, and so never surfacing conflicts between stakeholders.",
      "Treating a survey as evidence of need rather than of opinion.",
      "Leaving a workshop without written, owned decisions.",
    ],
    followUps: [
      "How do you elicit requirements when the subject matter expert has already left?",
      "What do you do when observation contradicts what the manager told you?",
    ],
    tags: ["elicitation", "interviews", "workshop", "observation", "requirements"],
    related: ["ba-q-conflicting-stakeholders", "ba-q-stakeholder-analysis"],
    sources: [GFG_BA, GH_BA_SF],
  }),

  req({
    id: "ba-q-functional-vs-nonfunctional",
    category: "Requirements",
    title: "Functional vs non-functional requirements",
    difficulty: "Easy",
    q: "What is the difference between a functional and a non-functional requirement? Give an example of each for the same feature.",
    hint: "One says what it does. The other says how well it has to do it.",
    answer:
      "A functional requirement describes behaviour — what the system does in response to an input. A non-functional requirement describes a quality of that behaviour: performance, availability, security, usability, scalability, compliance, maintainability. For a payment feature, 'the system shall authorise a card payment and return an approval or decline' is functional; 'authorisation shall return within two seconds for 95% of requests, and card numbers shall never be stored in plain text' is non-functional. Non-functional requirements are the ones that get skipped and then cause the production incident.",
    detail:
      "**A useful test**\n\nFunctional requirements are things the system *does*. Non-functional requirements are constraints on *how* it does them — remove the constraint and the feature still technically works, just unacceptably.\n\n**The categories worth naming in an interview**\n\nPerformance and response time; availability and recovery; scalability; security and access control; regulatory compliance and data retention; usability and accessibility; auditability; maintainability and supportability; localisation.\n\n**Why they must be measurable**\n\n'The system shall be fast' is not a requirement — nothing can be tested against it, so nothing will be. 'The search results page shall render within 1.5 seconds at the 95th percentile under 500 concurrent users' can pass or fail. If you cannot write the test, you have written a wish.\n\n**Where they come from**\n\nRarely from the business stakeholder, who assumes them. You have to elicit them deliberately: ask what happens if this is down for an hour, who must never see this data, how many users at peak, and which regulator cares.\n\n**The interview trap**\n\nCandidates often classify 'the system shall generate a monthly report' as non-functional because it sounds administrative. It is functional — it is behaviour. The non-functional twin is 'the report shall be available by 06:00 on the first working day'.",
    mistakes: [
      "Writing unmeasurable non-functional requirements like 'user friendly' or 'highly secure'.",
      "Assuming the stakeholder will volunteer them.",
      "Confusing 'administrative-sounding' with non-functional.",
    ],
    followUps: [
      "Whose job is it to sign off a non-functional requirement?",
      "How would you test an availability requirement before go-live?",
    ],
    tags: ["requirements", "non-functional", "NFR", "quality attributes"],
    related: ["ba-q-brd-frd-srs", "ba-q-acceptance-criteria"],
    sources: [GH_BA_SF, common("Listed across business analyst preparation material as a core definition question.")],
  }),

  req({
    id: "ba-q-stakeholder-analysis",
    category: "Stakeholders",
    title: "Stakeholder analysis and the power–interest grid",
    difficulty: "Medium",
    q: "How do you identify and manage stakeholders on a project?",
    hint: "Identify, classify by power and interest, then pick an engagement level per quadrant.",
    answer:
      "I identify stakeholders from the process itself — anyone who provides an input, performs a step, consumes an output, funds it, or regulates it — and then classify them on a power–interest grid. High power and high interest are managed closely and involved in decisions; high power and low interest are kept satisfied with brief, decision-focused updates; low power and high interest are kept informed and are often the best source of detail; low power and low interest are monitored. The classification drives how often I engage them and what I ask them for, which stops the loudest stakeholder being treated as the most important one.",
    detail:
      "**Finding them**\n\nWalk the process end to end and ask, at each step: who does this, who receives the output, who is blamed when it fails? Then add the invisible ones — legal, compliance, security, support, finance, and whoever maintains the system afterwards. Support and operations are the two most commonly forgotten, and both can veto a go-live.\n\n**The grid, and what each quadrant gets**\n\n| | Low interest | High interest |\n|---|---|---|\n| **High power** | Keep satisfied — short updates, escalate decisions only | Manage closely — co-design, sign-off, regular contact |\n| **Low power** | Monitor — inform at milestones | Keep informed — rich detail source, consult often |\n\n**RACI, and why it is a separate tool**\n\nThe grid tells you engagement style; a RACI matrix tells you who is Responsible, Accountable, Consulted and Informed for each *decision or deliverable*. The rule that saves projects: exactly one Accountable per item. Two accountable people means no decision.\n\n**Classification is not permanent**\n\nA low-interest executive becomes high-interest the moment the project touches their numbers. Revisit the analysis at each phase.\n\n**What good looks like in the answer**\n\nName a real consequence: the stakeholder you failed to identify, what they blocked, and what you changed in how you identify them since.",
    mistakes: [
      "Treating stakeholder management as a communication plan rather than a decision-rights problem.",
      "Forgetting operations, support, security and compliance.",
      "Letting availability determine involvement — engaging whoever answers email fastest.",
    ],
    followUps: [
      "What do you do when the person with sign-off authority never attends?",
      "How does your stakeholder map change between discovery and UAT?",
    ],
    tags: ["stakeholders", "power-interest", "RACI", "engagement"],
    related: ["ba-q-conflicting-stakeholders", "ba-q-elicitation-techniques"],
    sources: [GH_BA_SF],
  }),

  req({
    id: "ba-q-conflicting-stakeholders",
    category: "Stakeholders",
    title: "Handling conflicting stakeholder requirements",
    difficulty: "Hard",
    q: "Two senior stakeholders want incompatible things from the same feature. How do you resolve it?",
    hint: "Do not mediate between preferences. Convert both into the objective they serve and let the data or the sponsor decide.",
    answer:
      "I separate the stated position from the underlying need — usually the two positions serve different business objectives, and the conflict is only irreconcilable at the solution level. I document both, quantify the impact of each on the agreed project objectives, and look for an option that serves both needs. If there genuinely is no such option, I do not try to win the argument: I escalate a written decision request to the sponsor with the options, the trade-off and a recommendation, and record the decision and its rationale. What I never do is quietly implement one side and let the other discover it at UAT.",
    detail:
      "**Step by step**\n\n1. *Restate both positions* in writing and confirm you have them right. Half of these conflicts dissolve here, because one party was arguing against a version nobody proposed.\n2. *Ask why, twice.* 'Approve every order manually' and 'approve nothing manually' both trace back to needs — fraud exposure and throughput — that are not in conflict.\n3. *Test against the objectives* in the signed BRD. A requirement that serves no agreed objective loses on merit, not on seniority.\n4. *Quantify.* Cost, risk, revenue, effort, delay. Numbers convert a status fight into a business decision.\n5. *Look for the third option.* Risk-scored routing satisfies both needs above; neither original position does.\n6. *If it is genuinely either/or, escalate properly.* One page: the decision needed, the two options, the impact of each, the recommendation, the date it is needed by.\n7. *Record it* in the decision log, with who decided and why. This is what protects you when it is revisited in three months.\n\n**The thing interviewers are testing**\n\nWhether you have the spine to escalate and the discipline to do it in writing — and whether you can disagree with a senior stakeholder without making it personal. 'I got them in a room and we compromised' is a weak answer if the compromise served neither need.\n\n**A phrase worth having**\n\n\"I don't need you two to agree. I need the sponsor to choose, with both of your positions fairly represented.\"",
    mistakes: [
      "Deferring to whoever is more senior and calling it a resolution.",
      "Splitting the difference into something that satisfies neither need.",
      "Escalating verbally, so the decision is never recorded and gets reopened.",
    ],
    followUps: [
      "What if the sponsor refuses to decide?",
      "How do you reopen a decision when new evidence contradicts it?",
    ],
    tags: ["stakeholders", "conflict", "escalation", "decision log", "scenario"],
    related: ["ba-q-stakeholder-analysis", "ba-q-scope-creep"],
    sources: [GFG_BA],
  }),

  req({
    id: "ba-q-moscow",
    category: "Prioritization",
    title: "MoSCoW and other prioritisation methods",
    difficulty: "Medium",
    q: "How do you prioritise requirements? Explain MoSCoW and when you would use something else.",
    hint: "MoSCoW only works if 'Must' is capped and the cap is enforced.",
    answer:
      "MoSCoW sorts requirements into Must have, Should have, Could have and Won't have this time. Must means the release is not viable without it — legally, contractually or functionally. The technique only works with a discipline most teams skip: capping Musts at roughly 60% of capacity so there is genuine contingency, and forcing every Must to justify itself with 'what happens if we ship without it'. When priority needs to be comparative rather than categorical I use weighted scoring against business objectives, or RICE — reach, impact, confidence, effort — which makes the effort trade-off explicit. Kano is useful when the question is about satisfaction rather than necessity.",
    detail:
      "**MoSCoW, properly applied**\n\n- **Must** — no viable release without it. Legal, regulatory, or the core transaction.\n- **Should** — painful to omit, but there is a workaround for one release.\n- **Could** — desirable, first to drop under pressure.\n- **Won't (this time)** — explicitly out of scope, and *written down*. This category is the one that prevents scope creep, because 'no' is recorded as a decision rather than a silence.\n\n**The failure mode**\n\nEverything becomes a Must. If 90% of the backlog is Must, you have not prioritised, you have relabelled. The counter-question that breaks the deadlock: \"we go live Monday without this — what specifically happens?\" If the honest answer is 'it's inconvenient', it is a Should.\n\n**When to reach for something else**\n\n| Situation | Method |\n|---|---|\n| Fixed release, need in/out decisions | MoSCoW |\n| Comparing across many competing items | RICE or weighted scoring |\n| Several objectives with different weights | Weighted scoring against the BRD objectives |\n| Deciding what delights vs what is expected | Kano |\n| Regulatory deadline driving everything | Sequence by compliance date, then MoSCoW the rest |\n\n**Who prioritises**\n\nNot the BA. The BA makes the trade-off visible and facilitates the decision; the sponsor or product owner owns it. Owning prioritisation yourself is how you end up accountable for a business decision you were not empowered to make.",
    mistakes: [
      "Letting 'Must' expand until it is meaningless.",
      "Leaving 'Won't' empty, so nothing is ever explicitly ruled out.",
      "Prioritising by who asked rather than by contribution to objectives.",
    ],
    followUps: [
      "How would you re-prioritise mid-sprint when a regulatory requirement lands?",
      "What is the difference between value and priority?",
    ],
    tags: ["prioritization", "MoSCoW", "RICE", "Kano", "scope"],
    related: ["ba-q-scope-creep", "ba-q-user-stories"],
    sources: [GH_BA_SF, common("Prioritisation frameworks are asked in almost every business analyst and product owner loop.")],
  }),

  req({
    id: "ba-q-user-stories",
    category: "Requirements",
    title: "Writing a good user story",
    difficulty: "Easy",
    q: "What makes a good user story, and how does it differ from a requirement?",
    hint: "The story is a placeholder for a conversation. INVEST is the checklist.",
    answer:
      "A user story states who wants something, what they want and why, in the form 'as a <role>, I want <capability>, so that <benefit>'. It differs from a traditional requirement in intent: a requirement is a specification to be implemented, a story is a promise of a conversation, with the detail captured as acceptance criteria once the team discusses it. A good one passes INVEST — Independent, Negotiable, Valuable, Estimable, Small, Testable. The 'so that' clause is the part that carries the analysis, because it is what lets the team propose a cheaper way to deliver the same benefit.",
    detail:
      "**INVEST, with the ones that actually bite**\n\n- **Independent** — can be built in any order. Hidden dependencies are what wreck sprint planning.\n- **Negotiable** — the *what* is fixed, the *how* is not. A story that dictates implementation removes the team's ability to be clever.\n- **Valuable** — to a user or the business. 'As a developer I want to refactor the service' is a task, not a story; it may still be legitimate work, but it should not pretend to be a story.\n- **Estimable** — if the team cannot size it, the story is hiding an unknown. Split off a spike.\n- **Small** — fits comfortably in a sprint. If it does not, split by workflow step, by business rule, or by happy path versus edge cases — never by technical layer, because a 'backend only' story delivers nothing.\n- **Testable** — you can state, before building, what would prove it done.\n\n**The three Cs**\n\nCard (the short statement), Conversation (where the real requirement is worked out), Confirmation (the acceptance criteria). Teams that write elaborate cards and skip the conversation get the worst of both worlds: the ceremony of Agile with the rigidity of a specification.\n\n**Where stories are the wrong tool**\n\nComplex business rules, calculation logic and regulatory constraints do not fit in a story format. Put them in a decision table or a business rules catalogue and reference them from the story. Forcing everything into 'as a…' is a common and visible mistake.",
    mistakes: [
      "Writing 'as a user I want…' for every story, so the role never varies and never informs the design.",
      "Splitting stories by technical layer, producing increments nobody can demo.",
      "Treating the card as the specification and skipping the conversation.",
    ],
    followUps: [
      "How would you split a story that is too large for one sprint?",
      "Where would you document a complex pricing rule?",
    ],
    tags: ["user story", "INVEST", "agile", "requirements"],
    related: ["ba-q-acceptance-criteria", "ba-q-moscow"],
    sources: [GH_BA_SF, common("A standard opening question in Agile business analyst and product owner interviews.")],
  }),

  req({
    id: "ba-q-acceptance-criteria",
    category: "Requirements",
    title: "Acceptance criteria that a tester can actually use",
    difficulty: "Medium",
    q: "How do you write acceptance criteria, and how do they differ from test cases and from the definition of done?",
    hint: "Acceptance criteria are per story and about behaviour. Definition of done is per team and about quality.",
    answer:
      "Acceptance criteria are the conditions a specific story must satisfy to be accepted — written before development, in business-observable terms, most often in Given/When/Then form. They differ from test cases, which are the steps a tester executes to verify those conditions and include the data and environment; one criterion usually produces several test cases. They differ from the definition of done, which is a single checklist applied to every story — code reviewed, tests passing, documentation updated, deployed to staging — and does not vary by feature. Criteria describe the *what* for one story, done describes the *quality bar* for all of them.",
    detail:
      "**Given/When/Then**\n\n```\nGiven a customer with an overdue invoice older than 30 days\nWhen they attempt to place a new order\nThen the order is held for credit review\nAnd the customer is shown the reason and the contact for review\n```\n\nEach clause is observable. No mention of tables, services or screens — those are design.\n\n**The rules that make them useful**\n\n- Written *before* development, or they are just a description of what got built.\n- Cover the unhappy paths: invalid input, missing permission, timeout, duplicate submission. Most defects live here.\n- Independently verifiable — a tester who never attended the refinement session can execute them.\n- No implementation detail, no 'and it should be intuitive'.\n\n**The three levels, kept straight**\n\n| | Scope | Written by | Changes per story? |\n|---|---|---|---|\n| Acceptance criteria | one story | BA/PO with the team | yes |\n| Test cases | one criterion, executable | QA | yes |\n| Definition of done | every story | the team, once | no |\n\n**A trap worth naming**\n\nAcceptance criteria are not a place to smuggle in scope. If a criterion introduces behaviour nobody agreed to, it is a new requirement wearing a disguise, and it should go through the same prioritisation as anything else.",
    mistakes: [
      "Writing criteria only for the happy path.",
      "Including UI or implementation detail, which locks the design prematurely.",
      "Confusing definition of done with acceptance criteria in the interview answer.",
    ],
    followUps: [
      "Who signs off acceptance criteria — the BA, the PO, or the tester?",
      "What do you do when a story passes its criteria but the stakeholder is unhappy?",
    ],
    tags: ["acceptance criteria", "given when then", "definition of done", "testing"],
    related: ["ba-q-user-stories", "ba-q-uat"],
    sources: [GH_BA_SF, common("Repeated across Agile BA, product owner and QA interview preparation material.")],
  }),

  req({
    id: "ba-q-scope-creep",
    category: "Scope",
    title: "Preventing and controlling scope creep",
    difficulty: "Medium",
    q: "What is scope creep, how do you prevent it, and what do you do once it has already happened?",
    hint: "Prevention is a written baseline. Control is a change process, not a refusal.",
    answer:
      "Scope creep is scope expanding without a corresponding, agreed change to time, cost or priority — usually through small additions absorbed informally rather than one big new request. Prevention is a clear signed scope baseline including an explicit out-of-scope list, requirements traced to objectives so an addition has to justify itself, and a change control process everyone knows about before it is needed. Once it has happened, I do not argue about whether it counts: I document what has been added, assess the impact on schedule and cost, and put the trade-off to the sponsor — take it and move the date, take it and drop something of equal size, or defer it to a later release.",
    detail:
      "**Where it comes from**\n\n- Vague requirements that get 'clarified' upwards during build.\n- Missing out-of-scope list, so nothing was ever explicitly excluded.\n- Requests going straight to a developer, who obliges because it is only an hour.\n- Genuine discovery — the requirement was always needed and was missed. This one is not creep, it is a gap in your elicitation, and it should be owned as such.\n\n**The change control mechanism**\n\nRaise → assess impact (effort, cost, schedule, risk, other requirements) → decide (sponsor or change board) → update baseline and traceability → communicate. The point of the process is not to say no. It is to make the price visible, so 'yes' becomes an informed decision.\n\n**The sentence that does most of the work**\n\n\"We can absolutely do that. It is about four days, which puts the release into the following sprint — or we can swap it against the export feature. Which would you prefer?\"\n\nNo refusal, no drama, and the trade-off lands with the person who owns it.\n\n**Agile does not exempt you**\n\nChanging priorities between sprints is the method working as intended. Adding work *inside* a committed sprint without removing anything is still scope creep, and the sprint goal is what protects against it.",
    mistakes: [
      "Saying no rather than pricing the change.",
      "Absorbing small additions to stay popular, then missing the date.",
      "Blaming Agile for having no baseline, when the sprint goal is one.",
    ],
    followUps: [
      "How is scope creep different from normal backlog reprioritisation?",
      "What belongs in an out-of-scope list at kickoff?",
    ],
    tags: ["scope creep", "change control", "baseline", "scenario"],
    related: ["ba-q-conflicting-stakeholders", "ba-q-moscow"],
    sources: [GFG_BA],
  }),

  req({
    id: "ba-q-traceability-matrix",
    category: "Documentation",
    title: "Requirements traceability matrix",
    difficulty: "Medium",
    q: "What is a requirements traceability matrix and what problem does it solve?",
    hint: "Two directions: nothing built that nobody asked for, nothing asked for that nobody built.",
    answer:
      "An RTM maps each requirement to its origin — the business objective and stakeholder behind it — and forward to the design, the build item and the test cases that verify it. It solves two failures at once: forward traceability catches requirements that were agreed and then quietly dropped, and backward traceability catches functionality that was built with no requirement behind it, which is either gold-plating or an undocumented decision. It also makes impact analysis possible: when a requirement changes, the matrix tells you every test case and downstream item that has to be revisited.",
    detail:
      "**Typical columns**\n\nRequirement ID · description · source (stakeholder and business objective) · priority · design reference · build item or story ID · test case IDs · status.\n\n**The three real uses**\n\n1. *Coverage.* Before UAT, every Must requirement should have at least one passing test case. An empty test column is a hole you find now instead of in production.\n2. *Impact analysis.* A change to one requirement immediately lists what else is affected — the alternative is remembering.\n3. *Audit and compliance.* In regulated work you must be able to demonstrate that a control requirement was implemented and tested. The RTM is that evidence.\n\n**The honest criticism**\n\nA full RTM is genuinely heavy, and on a small Agile project a spreadsheet nobody updates is worse than nothing because it is trusted while being wrong. On those projects the same traceability is achieved by linking story → epic → objective in the backlog tool, with test cases linked to the story. Say that: it shows you value the property, not the artefact.\n\n**When it is non-negotiable**\n\nRegulated domains — finance, healthcare, safety-critical — and anything with a contractual acceptance clause.",
    mistakes: [
      "Producing an RTM once at the start and never updating it.",
      "Tracing to test cases but not back to business objectives, so gold-plating survives.",
      "Insisting on a full matrix on a small project where the backlog already provides the links.",
    ],
    followUps: [
      "How do you maintain traceability on an Agile project?",
      "What would you check in the RTM the week before UAT?",
    ],
    tags: ["traceability", "RTM", "coverage", "impact analysis", "documentation"],
    related: ["ba-q-brd-frd-srs", "ba-q-uat"],
    sources: [GH_BA_SF, GH_BRD],
  }),

  req({
    id: "ba-q-requirement-validation",
    category: "Requirements",
    title: "Validating requirements before anything is built",
    difficulty: "Medium",
    q: "How do you make sure a requirement is correct and complete before development starts?",
    hint: "Two different checks: is it right (validation), and is it well-formed (verification).",
    answer:
      "Verification asks whether the requirement is well-formed — unambiguous, testable, consistent with the others, traceable to an objective, and free of implementation detail. Validation asks whether it is the right requirement — whether it actually solves the business problem and whether the stakeholders agree it does. I verify with a structured review against a checklist and by trying to write the acceptance criteria; if I cannot state how I would test it, it is not finished. I validate with a playback session, walkthroughs of the process flow with the people who perform it, and where the risk is high, a prototype, because people find errors in something they can see far faster than in a document.",
    detail:
      "**The quality checklist**\n\nA good requirement is: unambiguous (one reading only), complete (no 'TBD' in a Must), consistent (does not contradict another requirement), testable, traceable, feasible, and solution-neutral.\n\n**Ambiguity words to hunt**\n\n'Etc.', 'as appropriate', 'user friendly', 'fast', 'flexible', 'handle', 'support', 'if necessary'. Each one is a future argument. 'The system should handle errors gracefully' will be implemented three different ways by three developers.\n\n**Techniques that find real problems**\n\n- *Write the acceptance criteria first.* The fastest ambiguity detector there is.\n- *Walkthrough with the doer*, not the manager. Managers describe the intended process.\n- *Prototype for anything visual or interactive.* A wireframe gets more correction in ten minutes than a document gets in a week.\n- *Peer review by a developer and a tester.* They find infeasibility and untestability respectively, and both are cheaper to find now.\n- *Look for the missing negative case.* Every rule has a violation path; if it is not specified, it will be invented.\n\n**Validation is a stakeholder act**\n\nYou cannot validate a requirement alone at your desk. Sign-off without a playback is a signature, not agreement.",
    mistakes: [
      "Confusing verification with validation, or using the words interchangeably.",
      "Reviewing requirements only with the sponsor, never with the people who do the work.",
      "Leaving ambiguity words in a signed document.",
    ],
    followUps: [
      "Give an example of an ambiguous requirement and how you would rewrite it.",
      "What do you do when a stakeholder signs off without reading?",
    ],
    tags: ["validation", "verification", "quality", "ambiguity", "review"],
    related: ["ba-q-acceptance-criteria", "ba-q-elicitation-techniques"],
    sources: [GH_BA_SF, common("A recurring quality-of-requirements question in business analyst interviews.")],
  }),

  req({
    id: "ba-q-kpi-definition",
    category: "Analysis",
    title: "Defining a KPI that survives contact with the business",
    difficulty: "Medium",
    q: "How do you define and measure a KPI for a business process?",
    hint: "Start from the objective, not from what the system happens to log.",
    answer:
      "I start from the business objective and ask what observable change would prove it was achieved, then define the metric precisely enough that two analysts computing it independently get the same number — the exact numerator, denominator, population, time window and exclusions. A usable KPI is tied to an objective, measurable from data that actually exists, owned by someone who can act on it, and has a target and a baseline; without a baseline you cannot tell improvement from noise. I also define the guardrail metrics that must not degrade, because any single KPI can be gamed.",
    detail:
      "**The definition has to be operational**\n\n'Order processing time' is not a definition. *From order submission timestamp to first shipment scan, business hours only, excluding pre-orders and cancelled orders, measured at the median* is a definition. Most KPI disputes are definition disputes discovered six months late.\n\n**The checklist**\n\n| Property | Question |\n|---|---|\n| Relevant | which objective does this prove? |\n| Measurable | does the data exist today, at the needed grain? |\n| Owned | who is accountable for moving it? |\n| Baselined | what is it now? |\n| Targeted | what value, by when? |\n| Guarded | what must not get worse while we move it? |\n\n**Leading and lagging**\n\nRevenue is lagging — it confirms outcomes but arrives too late to steer. Quote turnaround time is leading — it moves first and can be acted on. A KPI set with only lagging metrics is a scoreboard, not a control panel.\n\n**Gaming**\n\nEvery metric under pressure gets optimised, including in ways you did not intend. Measure call handling time and calls get closed early; the guardrail is repeat-contact rate. Naming this in the interview is what separates someone who has run KPIs from someone who has read about them.\n\n**Count of metrics**\n\nFive to seven per process. A dashboard with forty metrics is a dashboard nobody uses.",
    mistakes: [
      "Choosing metrics because the data is easy, not because they prove the objective.",
      "No baseline, so any movement is claimed as success.",
      "A single KPI with no guardrail, which invites gaming.",
    ],
    followUps: [
      "A KPI improved but the business outcome did not. What happened?",
      "How would you define a KPI when the required data is not captured today?",
    ],
    tags: ["KPI", "metrics", "measurement", "guardrails", "analysis"],
    related: ["ba-q-benefits-realisation", "ba-q-gap-analysis"],
    sources: [GFG_BA],
  }),

  req({
    id: "ba-q-business-rules",
    category: "Requirements",
    title: "Business rules and decision tables",
    difficulty: "Medium",
    q: "How do you capture complex business rules so nothing is missed?",
    hint: "Prose hides gaps. A table with every combination exposes them.",
    answer:
      "I take rules out of prose and into a decision table: one column per condition, one row per combination of condition values, and the resulting action in the final column. That structure makes two failures visible immediately — combinations with no defined outcome, and combinations that trigger contradictory outcomes — which prose reliably hides. I also keep the rules in a catalogue with their own identifiers, separate from the stories that reference them, because a rule like a discount threshold changes on its own schedule and should not require finding every story that mentioned it.",
    detail:
      "**A decision table**\n\n| Customer tier | Order value | Payment history | Outcome |\n|---|---|---|---|\n| Gold | any | any | Auto-approve |\n| Standard | < 10,000 | Clean | Auto-approve |\n| Standard | < 10,000 | Late payments | Manual review |\n| Standard | ≥ 10,000 | Clean | Manual review |\n| Standard | ≥ 10,000 | Late payments | Decline |\n| New | < 2,000 | n/a | Auto-approve |\n| New | ≥ 2,000 | n/a | Manual review |\n\nBuilding it forces the question 'what about a new customer with a late payment?' before a developer has to invent an answer at 5pm.\n\n**Why a separate rules catalogue**\n\nRules outlive the project. Give each one an ID, an owner, an effective date and a rationale. When the threshold moves from 10,000 to 15,000, you change one entry and the traceability tells you what to retest — instead of grepping documents.\n\n**Completeness check**\n\nFor n binary conditions there are 2ⁿ combinations. You do not need a row for each, but you do need every combination covered by some row, including a default. Missing defaults are the single most common source of production surprises in rule-heavy systems.\n\n**Where to draw the line**\n\nIf the rules change monthly and the business wants to change them without a release, that is not a requirements problem — it is a case for a configurable rules engine, and you should raise it as such.",
    mistakes: [
      "Burying rules inside user story descriptions, where they get duplicated and drift.",
      "Leaving combinations undefined and assuming the developer will ask.",
      "No rule owner, so nobody can authorise a change to a threshold.",
    ],
    followUps: [
      "How would you handle rules that change monthly?",
      "How do you test a decision table efficiently?",
    ],
    tags: ["business rules", "decision table", "logic", "completeness"],
    related: ["ba-q-acceptance-criteria", "ba-q-user-stories"],
    sources: [common("A standard requirements-modelling question for business analyst roles.")],
  }),

  req({
    id: "ba-q-elicit-no-sme",
    category: "Elicitation",
    title: "Documenting a legacy process with no subject matter expert",
    difficulty: "Hard",
    q: "You must document a legacy process. There is no documentation, and the only person who understood it has left. How do you proceed?",
    hint: "The system and its data are witnesses. Reconstruct, then get the reconstruction contradicted.",
    answer:
      "I reconstruct from the evidence the process leaves behind and then get that reconstruction corrected by the people around it. Concretely: profile the data — the tables, the status values that actually occur, the transitions between them and their frequencies — read whatever configuration, scheduled jobs and code exist, and pull tickets and support cases because exception handling is documented nowhere else. Then I draft an explicit as-is flow, deliberately including the parts I am unsure about, and walk it through with the people who touch the process upstream and downstream. A wrong draft gets corrected far faster than an open question gets answered.",
    detail:
      "**Order of attack**\n\n1. *Data first.* `SELECT status, COUNT(*)` over the last year tells you which paths are real and which are theoretical. Transition counts between statuses give you the flow, and rare transitions are the exceptions everyone forgets to mention.\n2. *Configuration and jobs.* Scheduled tasks, cron, integration endpoints, report definitions. These reveal timing and dependencies.\n3. *Tickets and emails.* The support queue is an unedited catalogue of every edge case and workaround.\n4. *The neighbours.* Whoever feeds the process and whoever consumes its output know its behaviour at the boundary precisely, even if they do not know the middle.\n5. *Draft and provoke.* Publish the as-is with the gaps marked 'assumed'. People who cannot describe a process will readily correct a diagram of it.\n\n**What to do with the unknowns you cannot close**\n\nLog them as assumptions with a risk and an owner. An assumption written down is a managed risk; the same assumption in your head is a defect waiting for UAT.\n\n**The trap**\n\nDo not document only the happy path because it is the only path you can reconstruct confidently. The exceptions are why the legacy process is being replaced, and they are where the replacement will fail.\n\n**What this question is really testing**\n\nResourcefulness and comfort with incomplete information. Answering 'I would ask the business' fails, because the premise is that there is nobody to ask.",
    mistakes: [
      "Waiting for a subject matter expert to be found instead of reconstructing.",
      "Documenting the happy path only.",
      "Presenting reconstructed assumptions as confirmed fact.",
    ],
    followUps: [
      "How would you validate your reconstruction before it drives a build?",
      "What would you do if the data contradicts what the business tells you?",
    ],
    tags: ["elicitation", "legacy", "as-is", "data profiling", "scenario"],
    related: ["ba-q-as-is-to-be", "ba-q-elicitation-techniques"],
    sources: [GH_BA_SF, common("A common scenario question for business analysts working on legacy replacement projects.")],
  }),

  req({
    id: "ba-q-assumptions-constraints-risks",
    category: "Documentation",
    title: "Assumptions, constraints, dependencies and risks",
    difficulty: "Easy",
    q: "What is the difference between an assumption, a constraint, a dependency and a risk?",
    hint: "Believed true, imposed limit, needed from elsewhere, might happen.",
    answer:
      "An assumption is something taken as true without proof, which the plan relies on — if it turns out false, scope or schedule changes. A constraint is a limit imposed on the project that cannot be negotiated away, such as a regulatory deadline, a fixed budget or a mandated platform. A dependency is something the project needs from outside itself, such as another team's API or a vendor's data feed. A risk is an uncertain event that would have an impact if it occurred, and unlike the others it is managed with a probability, an impact and a mitigation. Assumptions and dependencies are the two most common sources of risk, which is why they are logged together.",
    detail:
      "**Worked examples on one project**\n\n| Type | Example |\n|---|---|\n| Assumption | The existing customer records are accurate enough to migrate without cleansing |\n| Constraint | Must go live before the regulatory deadline on 1 April |\n| Dependency | The payments team's new API is available in test by March |\n| Risk | Migration reveals duplicate records, requiring manual reconciliation |\n\nNotice how the assumption and the risk relate: the risk is what happens when the assumption fails. Good analysis converts each significant assumption into a named risk with a mitigation, rather than leaving it as optimism.\n\n**The RAID log**\n\nRisks, Assumptions, Issues, Dependencies — one register, reviewed at every checkpoint. An issue is a risk that has already happened, so it needs an action and an owner rather than a mitigation.\n\n**Why interviewers ask**\n\nThe words are used loosely in most workplaces, and someone who uses them precisely tends to also manage them precisely. It is a cheap signal of discipline.\n\n**The practical habit**\n\nEvery assumption gets an owner and a date by which it will be confirmed or disproved. An assumption with no validation date is a risk nobody is watching.",
    mistakes: [
      "Logging assumptions and never revisiting them.",
      "Recording a dependency without naming the team and the date it is needed.",
      "Calling something a risk when it has already happened — it is an issue.",
    ],
    followUps: [
      "How often should a RAID log be reviewed?",
      "What do you do with an assumption nobody can confirm?",
    ],
    tags: ["RAID", "assumptions", "constraints", "dependencies", "risk"],
    related: ["ba-q-scope-creep", "ba-q-brd-frd-srs"],
    sources: [common("A definitional question repeated across BA and project delivery interviews.")],
  }),
];
