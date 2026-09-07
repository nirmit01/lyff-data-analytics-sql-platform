import { common, questionsFor } from "../helpers";
import type { DeepDiveItem } from "../types";
import { GFG_BA, GH_BA_SF } from "./requirements";

const proc = questionsFor("DATA", "ba-process");

/**
 * Business analysis: process modelling and solution analysis.
 *
 * The modelling half of the BA interview — as-is/to-be, gap analysis, UML and
 * BPMN, data models — plus the data-literacy questions a BA is asked because
 * they sit between the business and the database.
 */

export const BA_PROCESS: DeepDiveItem[] = [
  proc({
    id: "ba-q-as-is-to-be",
    category: "Process",
    title: "As-is and to-be process modelling",
    difficulty: "Medium",
    q: "What are as-is and to-be process models, and why document the as-is at all if you are replacing it?",
    hint: "The as-is is not nostalgia. It is the baseline you measure the benefit against.",
    answer:
      "The as-is model documents how the process works today, including the workarounds and exceptions; the to-be model describes how it will work after the change. You document the as-is even when replacing it for three reasons: it is the baseline you measure improvement against, so the benefits case has a number to compare to; it surfaces the exception handling that nobody mentions but that the new system still has to cover; and the gap between the two models *is* the scope of the project. Skipping it is how teams build an elegant to-be that cannot handle the fourteen edge cases the old process quietly absorbed.",
    detail:
      "**What goes in the as-is**\n\nSteps, who performs each, the systems touched, handoffs, decision points, cycle times, volumes, and — most importantly — the exceptions and the manual workarounds. The spreadsheet somebody maintains between two systems is a requirement in disguise.\n\n**How much as-is is enough**\n\nEnough to establish the baseline metrics and find the exceptions. If the process is being wholly replaced by a package, a detailed as-is of steps that will cease to exist is waste. Judgement here is what separates a pragmatic BA from a documentation machine, and interviewers do probe it.\n\n**The to-be**\n\nSame notation, target state. It should be explicit about what happens to the exceptions — automated, eliminated by a rule change, or still manual — because 'the new system handles it' is where projects go to die.\n\n**Where the value actually appears**\n\nPut them side by side and count: steps removed, handoffs removed, cycle time reduced, touchpoints automated. That table is what the sponsor reads, and it is also the input to the benefits case.\n\n**A caution**\n\nAn as-is drawn from interviews alone reflects the process people believe they follow. Confirm it against system data and by observation, or your baseline is fiction and every later benefit claim is measured against fiction.",
    mistakes: [
      "Modelling the as-is in exhaustive detail on a full-replacement project.",
      "Documenting only the happy path, then discovering the exceptions in UAT.",
      "Drawing the as-is from management interviews without checking it against reality.",
    ],
    followUps: [
      "How would you handle exceptions the business insists are rare but that data shows are 20% of volume?",
      "When would you skip the as-is entirely?",
    ],
    tags: ["as-is", "to-be", "process modelling", "baseline"],
    related: ["ba-q-gap-analysis", "ba-q-bpmn-swimlanes"],
    sources: [GFG_BA, GH_BA_SF],
  }),

  proc({
    id: "ba-q-gap-analysis",
    category: "Process",
    title: "How to run a gap analysis",
    difficulty: "Medium",
    q: "How do you perform a gap analysis?",
    hint: "Current state, target state, difference — but the value is in classifying the gaps, not listing them.",
    answer:
      "I establish the current state with evidence rather than opinion, define the target state in terms the business agreed — ideally with measurable objectives — and then enumerate the differences across process, people, data, technology and policy, because a gap is rarely only in the software. Each gap is then classified by whether it is closed by a system change, a process change, a data change or a training and organisational change, and sized by effort and business impact. The output is not a list of differences; it is a prioritised set of actions with owners, and the ones that turn out not to need software are usually the fastest wins.",
    detail:
      "**The five dimensions**\n\nIt is a checklist worth naming explicitly, because candidates default to technology:\n\n| Dimension | Example gap |\n|---|---|\n| Process | approval happens after despatch instead of before |\n| People / skills | no one is trained to maintain the pricing rules |\n| Data | customer segment is not captured at the point of sale |\n| Technology | no integration between CRM and billing |\n| Policy / compliance | retention period is undefined for the new data |\n\n**Classifying each gap**\n\nBy how it closes (build, buy, configure, change process, train, accept), by effort, and by impact on the objectives. Some gaps are legitimately *accepted* — closing them costs more than the benefit — and writing 'accepted, with rationale' is a real outcome rather than a failure.\n\n**Where the current state comes from**\n\nData, observation and system inspection, not a workshop of opinions. A gap analysis built on what people believe the current state to be produces a plan to fix problems that may not exist.\n\n**Tying it back**\n\nEach gap should trace to an objective. A gap that closes nothing the business said it wanted is not a gap; it is a preference.",
    mistakes: [
      "Treating every gap as a technology gap.",
      "Producing a list of differences with no prioritisation or ownership.",
      "Defining the target state vaguely, which makes every gap arguable.",
    ],
    followUps: [
      "What do you do when the business cannot articulate a target state?",
      "How do you decide a gap should be accepted rather than closed?",
    ],
    tags: ["gap analysis", "current state", "target state", "prioritization"],
    related: ["ba-q-as-is-to-be", "ba-q-kpi-definition"],
    sources: [GFG_BA],
  }),

  proc({
    id: "ba-q-bpmn-swimlanes",
    category: "Modelling",
    title: "BPMN and swimlane diagrams",
    difficulty: "Medium",
    q: "What is BPMN, and when would you use a swimlane diagram over a simple flowchart?",
    hint: "A swimlane answers 'who' as well as 'what'. That is where handoff problems become visible.",
    answer:
      "BPMN is a standard notation for business processes with an agreed vocabulary — events, activities, gateways, flows, pools and lanes — so that a diagram means the same thing to every reader and can even be executable. A swimlane diagram assigns each step to the role or system performing it, which turns the diagram into a handoff map: every crossing of a lane boundary is a point where work waits, context is lost or accountability is ambiguous. I use plain flowcharts for simple sequential logic, and swimlanes whenever more than one actor is involved — which is when process problems actually live.",
    detail:
      "**The BPMN elements that matter in an interview**\n\n- *Events* — start, intermediate, end; circles. Timer and message events explain waiting and triggering.\n- *Activities* — tasks and subprocesses; rounded rectangles.\n- *Gateways* — diamonds; exclusive (one path), parallel (all paths), inclusive (one or more). Getting exclusive versus parallel wrong is the most common modelling error.\n- *Pools and lanes* — a pool is a participant organisation, lanes within it are roles. Between pools you use message flows, not sequence flows.\n\n**Why lane crossings are diagnostic**\n\nCount them. Delay, rework and dropped items cluster at handoffs. A to-be that removes three lane crossings has a benefit you can state without any further analysis.\n\n**Choosing notation honestly**\n\nThe correct answer includes the audience: BPMN for delivery teams and anywhere the model may become executable; a simplified swimlane for executives; a UML activity diagram when the team is already UML-fluent. A technically perfect BPMN diagram that the sponsor cannot read has failed at its only job.\n\n**Practical rule**\n\nOne page, or split into subprocesses. A wall-sized process diagram is admired and never used.",
    mistakes: [
      "Using an exclusive gateway where paths genuinely run in parallel.",
      "Drawing sequence flows between pools instead of message flows.",
      "Producing a diagram too dense for its intended audience.",
    ],
    followUps: [
      "How would you model a step that can time out and be retried?",
      "How do you show a manual workaround in a to-be model?",
    ],
    tags: ["BPMN", "swimlane", "process modelling", "notation"],
    related: ["ba-q-as-is-to-be", "ba-q-uml-diagrams"],
    sources: [GH_BA_SF, common("A standard process-modelling question in business analyst interviews.")],
  }),

  proc({
    id: "ba-q-uml-diagrams",
    category: "Modelling",
    title: "The UML diagrams a business analyst actually uses",
    difficulty: "Medium",
    q: "Which UML diagrams do business analysts use, and what does each one answer?",
    hint: "Four earn their place: use case, activity, sequence, class. Each answers a different question.",
    answer:
      "Four are worth a BA's time. A use case diagram shows which actors interact with which system capabilities and the boundary between inside and outside the system, which is a scoping tool as much as a modelling one. An activity diagram shows the flow of a process including decisions and parallel paths — effectively UML's flowchart, useful for the logic inside one use case. A sequence diagram shows the ordered exchange of messages between actors and systems over time, which is how you specify an integration. A class or domain model shows the business entities, their attributes and the relationships and cardinality between them, which is where the vocabulary of the domain gets fixed.",
    detail:
      "**Which one answers which question**\n\n| Question | Diagram |\n|---|---|\n| Who uses the system, and for what? | Use case |\n| What is the step-by-step flow, with branches? | Activity |\n| In what order do these systems talk? | Sequence |\n| What are the things, and how do they relate? | Class / domain model |\n\n**Use case diagrams are underrated as a scoping device**\n\nThe system boundary line is a scope statement in visual form: anything outside it is an actor, anything inside it is your build. Drawing it settles more scope arguments than a paragraph does.\n\n**Sequence diagrams pay for themselves on integrations**\n\nThey force the questions everyone otherwise defers: synchronous or asynchronous, what the timeout is, what happens when the third call fails after the first two succeeded, and who retries. Those are requirements, and the diagram extracts them.\n\n**The domain model is really a glossary**\n\nHalf of all requirement defects are vocabulary defects — 'customer' meaning the account in one department and the individual in another. A class diagram with cardinality ('an account has one or more contacts') resolves that permanently, and is worth building even if no developer ever opens it.\n\n**What not to do**\n\nBAs do not need component, deployment or state machine diagrams in most roles. Claiming fluency in all fourteen UML diagram types invites a question you will not enjoy.",
    mistakes: [
      "Listing every UML diagram type without saying what each is for.",
      "Drawing a use case diagram with no system boundary, losing its scoping value.",
      "Skipping the domain model, so the same word means different things to different teams.",
    ],
    followUps: [
      "How would you specify an integration where the third-party call can time out?",
      "What is the difference between a use case and a user story?",
    ],
    tags: ["UML", "use case", "sequence diagram", "domain model", "modelling"],
    related: ["ba-q-use-case-writing", "ba-q-bpmn-swimlanes"],
    sources: [GH_BA_SF],
  }),

  proc({
    id: "ba-q-use-case-writing",
    category: "Modelling",
    title: "Writing a use case, and how it differs from a user story",
    difficulty: "Medium",
    q: "What is a use case? Write one, and explain how it differs from a user story.",
    hint: "A story is a promise of a conversation. A use case is the conversation, written down.",
    answer:
      "A use case describes a complete interaction between an actor and the system that delivers an observable result, specified as a main success scenario plus the alternate and exception flows, with preconditions and postconditions. A user story is deliberately smaller and lighter — a placeholder for a conversation, with detail in acceptance criteria. The practical difference is coverage of failure: a use case obliges you to enumerate what happens when each step fails, whereas a story only obliges you to state when it succeeds. Use cases suit complex, rule-heavy or regulated flows; stories suit incremental delivery. Many teams use both, with a use case describing the whole flow and stories slicing it for delivery.",
    detail:
      "**Structure of a use case**\n\n```\nName:            Submit expense claim\nActor:           Employee\nPrecondition:    Employee is authenticated and has an open claim period\nMain success scenario:\n  1. Employee selects new claim\n  2. Employee enters date, category, amount and attaches a receipt\n  3. System validates the amount against the category limit\n  4. System routes the claim to the employee's line manager\n  5. System confirms submission and shows the reference\nAlternate flows:\n  3a. Amount exceeds the category limit\n      → system requires a justification note before continuing\n  4a. Line manager is absent\n      → system routes to the delegated approver\nException flows:\n  2a. Receipt upload fails\n      → system saves the claim as draft and reports the failure\nPostcondition:   Claim exists in submitted status with an audit entry\n```\n\n**Why the alternate flows are the point**\n\nSteps 3a, 4a and 2a are where the requirements actually are. Everyone can describe step 2. Nobody volunteers what happens when the approver is on leave — and that is the defect that reaches production.\n\n**Choosing between the two**\n\n| Use a use case when | Use a story when |\n|---|---|\n| Flow is long with many exceptions | Work must be sliced for a sprint |\n| Regulated, audit trail needed | Team is co-located with the business |\n| Handing to a vendor or offshore team | Detail can emerge in conversation |\n\nA good interview answer says they are not rivals: write the use case to understand the flow, then slice it into stories to build it.",
    mistakes: [
      "Writing only the main success scenario.",
      "Including UI detail ('clicks the blue button') instead of intent.",
      "Presenting use cases and user stories as mutually exclusive.",
    ],
    followUps: [
      "How would you slice that use case into sprint-sized stories?",
      "Where do the non-functional requirements for this flow live?",
    ],
    tags: ["use case", "user story", "alternate flows", "specification"],
    related: ["ba-q-uml-diagrams", "ba-q-user-stories"],
    sources: [GFG_BA],
  }),

  proc({
    id: "ba-q-oltp-olap",
    category: "Data",
    title: "OLTP vs OLAP",
    difficulty: "Easy",
    q: "What is the difference between OLTP and OLAP, and why does it matter to a business analyst?",
    hint: "One records what happened, one answers questions about it. They are optimised for opposite things.",
    answer:
      "OLTP systems run day-to-day operations: many small reads and writes, highly normalised, optimised for insert and update latency and for consistency — an order entry or banking system. OLAP systems answer analytical questions: fewer, much larger read queries scanning history, denormalised into star schemas or columnar stores, optimised for aggregation. It matters to a BA because it decides where a reporting requirement should be served from. Running a heavy analytical query against the transactional database is the classic cause of an operational outage, and 'this report needs three years of history across all regions' is a warehouse requirement, not a screen.",
    detail:
      "**Side by side**\n\n| | OLTP | OLAP |\n|---|---|---|\n| Purpose | run the business | analyse the business |\n| Typical query | read/update one order | aggregate millions of rows |\n| Schema | normalised (3NF) | star / snowflake, denormalised |\n| Users | many concurrent, operational | fewer, analytical |\n| Data | current | historical, including changes over time |\n| Optimised for | write latency, consistency | scan and aggregation throughput |\n\n**Why the BA is asked**\n\nBecause reporting requirements arrive worded as if they were screens. Recognising that a request needs history, cross-entity aggregation or point-in-time comparison tells you it belongs in the warehouse, which changes the estimate, the team and the data latency the business has to accept.\n\n**The question to ask the stakeholder**\n\n\"How fresh does this need to be?\" Real-time operational data and overnight analytical data are different systems, and the answer 'real-time' is often reflex rather than requirement. When a daily refresh is genuinely acceptable, you have just removed the hardest constraint in the design.\n\n**The related concept worth naming**\n\nSlowly changing dimensions — whether the report should show a customer's segment as it is today or as it was at the time of the sale. Businesses assume one answer and BAs must ask which.",
    mistakes: [
      "Specifying analytical reports against the transactional database.",
      "Accepting 'real-time' without testing whether it is a genuine requirement.",
      "Ignoring whether historical attributes should be as-was or as-is.",
    ],
    followUps: [
      "How would you decide the acceptable data latency for a report?",
      "What is a slowly changing dimension, and who decides how it is handled?",
    ],
    tags: ["OLTP", "OLAP", "data warehouse", "reporting", "data"],
    related: ["ba-q-erd-cardinality", "ba-q-data-quality"],
    sources: [GFG_BA],
  }),

  proc({
    id: "ba-q-erd-cardinality",
    category: "Data",
    title: "Entity relationship diagrams and cardinality",
    difficulty: "Medium",
    q: "What is an ERD, and what does cardinality tell you that prose does not?",
    hint: "'A customer has an address' hides whether it is one address or many. That distinction is a requirement.",
    answer:
      "An ERD shows the business entities, their key attributes, and the relationships between them with cardinality — whether a relationship is one-to-one, one-to-many or many-to-many, and whether participation is optional or mandatory. Cardinality is where hidden requirements live: 'a customer has an address' is ambiguous, while 'a customer must have exactly one billing address and may have many delivery addresses' is testable and drives both the data model and the screens. Many-to-many relationships in particular usually reveal a missing business entity — the junction between order and product is really the order line, and it has attributes of its own such as quantity and price at time of sale.",
    detail:
      "**Reading cardinality as requirements**\n\n| Notation | Business meaning |\n|---|---|\n| 1 : 1 | each has exactly one of the other — often a candidate for merging |\n| 1 : many | the classic parent/child, e.g. customer to orders |\n| many : many | there is a hidden entity between them |\n| 0..1 | optional — someone must decide what happens when it is absent |\n| 1..* | mandatory and repeating — the UI must support adding more than one |\n\n**Optionality is the question people skip**\n\n'Can an order exist without a customer?' sounds pedantic until guest checkout arrives. Every optional relationship is a business rule, and it needs a stated answer before the build.\n\n**Resolving many-to-many**\n\nStudents and courses becomes enrolment — with enrolment date, grade and status. Finding that entity is real analysis, because those attributes are requirements that nobody stated.\n\n**Point-in-time attributes**\n\nWhen price lives on the product, historic orders re-price themselves when the product changes. That is almost never what the business means. Price at time of sale belongs on the order line, and noticing it in a review is exactly the kind of thing that makes a BA valuable.\n\n**How much modelling a BA should do**\n\nA conceptual and logical model — entities, relationships, key attributes, cardinality, in business language. Physical modelling, indexing and storage are the data engineer's. Knowing where the line is matters as much as the notation.",
    mistakes: [
      "Leaving many-to-many relationships unresolved, and so missing an entity with real attributes.",
      "Not stating optionality, leaving the null case to be invented in code.",
      "Attaching a value that changes over time to the wrong entity.",
    ],
    followUps: [
      "How would you model a price that must be preserved as it was at the time of sale?",
      "Where does the BA's data modelling stop and the data engineer's begin?",
    ],
    tags: ["ERD", "data model", "cardinality", "entities", "data"],
    related: ["ba-q-oltp-olap", "ba-q-business-rules"],
    sources: [GH_BA_SF, common("A standard data-modelling question in business analyst interviews.")],
  }),

  proc({
    id: "ba-q-data-quality",
    category: "Data",
    title: "Assessing data quality before a migration",
    difficulty: "Hard",
    q: "A project depends on migrating customer data into a new system. How do you assess whether the data is fit to migrate?",
    hint: "Profile against the six dimensions, then decide per field: cleanse, default, or block.",
    answer:
      "I profile the data against the standard quality dimensions — completeness, validity, accuracy, consistency, uniqueness and timeliness — field by field against the target's rules, so the assessment is concrete rather than a general impression. That produces counts: how many records have no email, how many fail the format rule, how many are duplicates under the matching rule, how many contradict a second source. Each failing field then gets an explicit decision — cleanse before migration, transform with a documented default, migrate as-is and accept, or block until fixed — with an owner and a cost. What I never do is assume cleansing is free; on most migrations it is the largest hidden cost and the most common cause of slipped dates.",
    detail:
      "**The dimensions, with the query behind each**\n\n| Dimension | Question | Check |\n|---|---|---|\n| Completeness | is it populated? | count of nulls and empty strings per field |\n| Validity | does it match the rules? | format, range, reference-list membership |\n| Accuracy | is it true? | compare against a trusted second source |\n| Consistency | does it agree with itself? | same customer, different address across systems |\n| Uniqueness | is it duplicated? | matching rule on name, address, identifier |\n| Timeliness | is it current? | last-updated distribution; records untouched for years |\n\n**Accuracy is the hard one**\n\nThe others can be checked inside the dataset. Accuracy requires an external reference, and when none exists you must say so and manage it as a risk rather than claim a clean bill of health.\n\n**Duplicates are a business decision, not a technical one**\n\nAre two records with the same name and address one customer? Someone in the business must own the matching rule and the survivorship rule — which record's values win on merge. A BA who brings that decision to the business rather than letting a developer invent it is doing the job properly.\n\n**Sequencing**\n\nProfile early, in discovery. Data quality found in discovery is a scope item; found in UAT it is a crisis. Then do a trial migration with reconciliation counts before the real one.\n\n**Reconciliation**\n\nDefine before you migrate what proves it worked: row counts by entity, control totals on monetary fields, and a sample of records checked end to end. 'It looks fine' is not a sign-off.",
    mistakes: [
      "Assessing data quality in general terms without per-field counts.",
      "Assuming cleansing effort is small because the record count is small.",
      "Letting the technical team decide the duplicate matching and survivorship rules.",
    ],
    followUps: [
      "How would you handle 8% of customers having no valid email?",
      "What would you use as reconciliation evidence after go-live?",
    ],
    tags: ["data quality", "migration", "profiling", "reconciliation", "scenario"],
    related: ["ba-q-oltp-olap", "ba-q-elicit-no-sme"],
    sources: [GH_BA_SF, common("A recurring scenario question for BAs on data migration and system replacement projects.")],
  }),

  proc({
    id: "ba-q-sipoc",
    category: "Process",
    title: "SIPOC and scoping a process quickly",
    difficulty: "Easy",
    q: "What is a SIPOC, and when is it useful?",
    hint: "Five columns, one page, at the very start — before anyone can argue about detail.",
    answer:
      "SIPOC is a one-page summary of a process across five columns: Suppliers, Inputs, Process, Outputs, Customers. It is a scoping tool used at the very start, before detailed modelling, to establish agreement on where the process begins and ends and who is involved. Its value is speed and boundary-setting — you can build one in a workshop in under an hour, and it immediately exposes disagreement about scope and about who the actual customer of the process is, which is far cheaper to discover then than after a detailed model has been drawn.",
    detail:
      "**Build it right to left**\n\nStart with Customers and Outputs — who receives what — then work back to the Process steps (five to seven, no more), then Inputs and Suppliers. Starting from the outputs keeps it anchored on purpose rather than activity.\n\n**Worked example: employee onboarding**\n\n| Suppliers | Inputs | Process | Outputs | Customers |\n|---|---|---|---|---|\n| Recruitment, IT, Facilities | Signed contract, role profile, equipment request | Create record → provision access → assign equipment → schedule induction → confirm ready | Active account, issued equipment, induction plan | New joiner, line manager, Payroll |\n\n**What it surfaces immediately**\n\nWho the process customer really is. Teams routinely name their own manager, and correcting that reframes the whole project. It also exposes suppliers nobody had invited to the project — Facilities in the example above — which is a stakeholder finding disguised as a diagram.\n\n**Its limits**\n\nSIPOC deliberately shows no decisions, exceptions or timing. It is a scoping artefact, not a process model, and it should be replaced by a swimlane once the boundary is agreed. Presenting a SIPOC as your process analysis is a mistake.",
    mistakes: [
      "Adding decision logic and exceptions, turning it into a bad flowchart.",
      "Listing more than about seven process steps.",
      "Naming an internal manager as the process customer.",
    ],
    followUps: [
      "What would you produce immediately after the SIPOC?",
      "How does SIPOC help identify stakeholders you missed?",
    ],
    tags: ["SIPOC", "scoping", "process", "workshop"],
    related: ["ba-q-as-is-to-be", "ba-q-stakeholder-analysis"],
    sources: [common("A common process-scoping question, drawn from Six Sigma practice used widely by business analysts.")],
  }),

  proc({
    id: "ba-q-five-whys-process",
    category: "Analysis",
    title: "Root cause analysis on a business process",
    difficulty: "Medium",
    q: "Invoices are being paid late. How would you find the root cause?",
    hint: "Quantify where in the process the time is lost before generating any hypotheses.",
    answer:
      "I would measure before theorising. First, define 'late' precisely and quantify it — what share of invoices, by how many days, and is it worsening. Then decompose the cycle into its stages — receipt, coding, approval, scheduling, payment run — and measure the elapsed time at each, because the delay is almost always concentrated in one stage rather than spread evenly. Then segment that stage by supplier, value band, department and approver to see whether it is universal or specific. Only then would I generate hypotheses about the dominant stage and test each against data or observation, and use five whys to get past the immediate cause to something worth fixing.",
    detail:
      "**Why decompose first**\n\nStakeholders will offer causes immediately — 'approvers are slow', 'the supplier sends bad invoices'. Both may be true and neither may be material. Stage timing tells you where the 80% of the delay is, and everything else can be deprioritised on evidence rather than opinion.\n\n**Segmentation cuts worth running**\n\nBy supplier (is it a handful?), by value (do high values hit an extra approval?), by department, by approver, by whether the invoice matched a purchase order, by receipt channel (email versus portal), and over time (did it start on a particular date? a system change?).\n\n**Five whys, applied properly**\n\n> Invoices are paid late → because approval takes eleven days → because invoices sit unassigned in a shared queue → because routing needs a cost centre the supplier does not provide → because the PO number is optional on the portal → because making it mandatory was deferred when the portal launched.\n\nThe fix at the last level (make PO mandatory, validate at submission) is cheap and permanent; the fix at the second level (chase approvers) is expensive and recurring. That contrast is the whole point of the technique.\n\n**Guard against the single-cause assumption**\n\nA fishbone across people, process, systems, data and policy keeps you honest when the delay is spread. And check the obvious confounder: has volume grown while the team has not?\n\n**Close it out**\n\nQuantify the expected improvement before implementing, then measure after. A root cause analysis with no post-fix measurement is a story, not an analysis.",
    mistakes: [
      "Generating hypotheses before measuring where time is lost.",
      "Stopping at the first cause, which usually blames people rather than design.",
      "Not checking whether the problem is concentrated in a small segment.",
    ],
    followUps: [
      "The delay is concentrated in one department. What now?",
      "How would you prove your fix worked?",
    ],
    tags: ["root cause", "five whys", "process analysis", "scenario"],
    related: ["ba-q-gap-analysis", "ba-q-kpi-definition"],
    sources: [GFG_BA],
  }),

  proc({
    id: "ba-q-wireframes",
    category: "Solution",
    title: "Wireframes, mockups and prototypes",
    difficulty: "Easy",
    q: "What is the difference between a wireframe, a mockup and a prototype, and why would a BA produce one?",
    hint: "Fidelity increases; so does the risk that people review the wrong thing.",
    answer:
      "A wireframe is a low-fidelity layout showing structure, content and hierarchy without styling; a mockup adds visual design — colour, typography, real copy — but is still static; a prototype is interactive, so a user can click through a flow. A BA produces the low-fidelity end of that range as an elicitation tool, not as design: stakeholders who cannot describe a requirement in a document will correct a sketch immediately, and the corrections are requirements. Deliberately keeping it rough matters, because a polished mockup shifts the conversation to colours and fonts and away from whether the workflow is right.",
    detail:
      "**Fidelity determines the feedback you get**\n\n| Artefact | Feedback you receive |\n|---|---|\n| Sketch / wireframe | 'that field should not be there', 'this needs an approval step' |\n| Mockup | 'the blue is wrong', 'can the logo be bigger' |\n| Interactive prototype | 'I got stuck here', 'I expected this to go back' |\n\nIf you want workflow feedback, do not bring a finished-looking screen.\n\n**What the BA is testing with it**\n\nThat the information needed at each step is present, that the sequence matches how the work is really done, that the exception paths exist at all, and that the vocabulary on screen matches the business's own.\n\n**The boundary with design**\n\nThe BA owns *what information and what flow*; the designer owns *how it looks and how it feels to use*. Presenting yourself as doing UX design because you drew boxes is a claim that will not survive a follow-up question, and stepping on a designer's role is a real workplace friction that interviewers ask about.\n\n**A caution about prototypes**\n\nStakeholders see a working prototype and assume the build is nearly done. Say explicitly, every time, that it is a disposable artefact with nothing behind it — otherwise you have created an expectation problem you will spend weeks correcting.",
    mistakes: [
      "Bringing a polished mockup to a workflow review and getting colour feedback.",
      "Letting stakeholders believe a prototype is a near-complete build.",
      "Specifying visual design instead of information and flow.",
    ],
    followUps: [
      "How do you stop a prototype from becoming an implicit specification?",
      "Who signs off a wireframe — the business or the designer?",
    ],
    tags: ["wireframe", "prototype", "elicitation", "design"],
    related: ["ba-q-elicitation-techniques", "ba-q-use-case-writing"],
    sources: [GH_BA_SF, common("Commonly asked to test where the BA role stops and design begins.")],
  }),

  proc({
    id: "ba-q-ba-tools",
    category: "Tools",
    title: "The tools a business analyst is expected to know",
    difficulty: "Easy",
    q: "Which tools do you use as a business analyst, and what do you use each for?",
    hint: "Group by job — requirements, modelling, data, reporting, collaboration — and be honest about depth.",
    answer:
      "By job rather than by brand: requirements and backlog management in Jira or Azure DevOps with Confluence for documentation; process modelling in Visio, Lucidchart or draw.io, and BPMN tools where the model must be executable; data work in SQL and Excel, which are the two I would refuse to be without; reporting and dashboards in Power BI or Tableau; and prototyping in Figma or Balsamiq at low fidelity. The genuinely non-negotiable ones are SQL and Excel, because they let me answer questions with evidence instead of asking someone else and waiting three days.",
    detail:
      "**By purpose**\n\n| Job | Tools |\n|---|---|\n| Backlog, stories, traceability | Jira, Azure DevOps |\n| Documentation and collaboration | Confluence, SharePoint |\n| Process and data modelling | Visio, Lucidchart, draw.io, Enterprise Architect |\n| Data investigation | SQL, Excel, sometimes Python |\n| Reporting | Power BI, Tableau |\n| Prototyping | Figma, Balsamiq |\n\n**Why SQL is the differentiator**\n\nA BA who can query the data validates assumptions in an hour instead of a week, sizes the impact of a rule change before proposing it, profiles data quality before committing to a migration date, and settles arguments with counts. It is consistently the skill that separates BA candidates in a shortlist, and it is why interviewers frequently follow this question with an actual SQL question.\n\n**Be honest about depth**\n\nClaiming fluency across a long list invites a probe. 'I write SQL daily including window functions; I build in Power BI but I am not a DAX specialist' is a stronger answer than a list, because it is checkable.\n\n**The real answer underneath**\n\nTools change; the underlying jobs do not. Saying that — and then naming the jobs — is what a senior candidate does.",
    mistakes: [
      "Listing tools without saying what each is used for.",
      "Overclaiming depth in a tool the interviewer will test.",
      "Omitting SQL, which is the tool most BA interviews probe.",
    ],
    followUps: [
      "Write a query to find customers with no orders in the last 90 days.",
      "What would you do if you had no data access at all?",
    ],
    tags: ["tools", "SQL", "Jira", "Power BI", "skills"],
    related: ["ba-q-data-quality", "ba-q-what-is-ba"],
    sources: [GFG_BA],
  }),

  proc({
    id: "ba-q-cost-benefit",
    category: "Analysis",
    title: "Building a business case a finance team will accept",
    difficulty: "Hard",
    q: "How would you build the business case for a proposed system change?",
    hint: "Quantify both sides, name the assumptions, and show what happens if you are wrong.",
    answer:
      "I quantify costs and benefits over a defined horizon and show the assumptions behind each. Costs include build, licences, infrastructure, data migration and cleansing, training, change management and ongoing support — the last four are the ones routinely omitted and are frequently larger than the build. Benefits are split into hard savings that show up in a budget line, cost avoidance, and softer benefits stated but not counted in the headline number. Then I compute payback period and net present value, and — most importantly — run a sensitivity analysis showing what happens if the main benefit lands at half the estimate, because a case that only works under optimistic assumptions is a case finance will reject, and should.",
    detail:
      "**Costs people forget**\n\nData cleansing and migration; training and the productivity dip after go-live; change management; parallel running; ongoing licence and support; the internal staff time of the business, which is real cost even when it is not invoiced; and decommissioning the old system, which frequently never happens and so removes a benefit you promised.\n\n**Benefit categories, kept honest**\n\n| Type | Example | Counts in the headline? |\n|---|---|---|\n| Hard saving | three fewer contract staff | yes |\n| Cost avoidance | avoids a licence renewal | yes, if the renewal was certain |\n| Revenue | measurable conversion uplift | only with evidence |\n| Risk reduction | avoids a regulatory penalty | state exposure × probability |\n| Soft | improved morale | state, do not count |\n\n**The trap: FTE savings**\n\n'Saves two hours a week for forty people' is 80 hours, which is two FTEs — but only if you actually remove two posts or redeploy that time to something with value. Otherwise it is capacity, not saving, and finance will say so. Being the one to point this out yourself is what makes the rest of your case credible.\n\n**Sensitivity is the senior move**\n\nShow the case at 100%, 50% and 25% benefit realisation. If it still pays back within a reasonable horizon at 50%, you have a robust case. If it only works at 100%, say so plainly — that is a genuine finding, not a failure.\n\n**Close the loop**\n\nName who owns each benefit and when it will be measured after go-live. Benefits with no owner are not realised, and everybody in the room knows it.",
    mistakes: [
      "Counting soft benefits in the headline number.",
      "Omitting training, change and ongoing support costs.",
      "Presenting a single optimistic scenario with no sensitivity.",
    ],
    followUps: [
      "What discount rate would you use, and why does it matter?",
      "Who should own a benefit after the project team disbands?",
    ],
    tags: ["business case", "cost benefit", "NPV", "benefits", "analysis"],
    related: ["ba-q-benefits-realisation", "ba-q-kpi-definition"],
    sources: [common("A recurring senior business analyst interview question on justifying a change.")],
  }),
];
