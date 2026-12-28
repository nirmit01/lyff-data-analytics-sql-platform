import { gfg, github, questionsFor } from "../helpers";
import type { DeepDiveItem } from "../types";

const requirements = questionsFor("DATA", "ba-requirements");
const process = questionsFor("DATA", "ba-process");
const delivery = questionsFor("DATA", "ba-delivery");

/**
 * Business analysis practice: worked examples and difficult situations.
 *
 * The first set covers the vocabulary of the role. These ask the candidate to
 * do the work: rewrite a requirement, find a bottleneck from a table, decide
 * whether to go live. Figures are invented for the exercise and checked.
 *
 * Every question is on a published list, which is cited.
 */

const GFG_BA = gfg(
  "Business Analyst Interview Questions",
  "https://www.geeksforgeeks.org/business-analyst-interview-questions/",
  "Question appears in the GeeksforGeeks business analyst list. Answer is our own.",
);

const GIST_BA = github(
  "amitastreait business analyst interview guide",
  "https://gist.github.com/amitastreait/5e47a01615391bb2a2efdc249e0ae8b2",
  "Question appears in this published business analyst guide. Answer is our own.",
);

export const BA_PRACTICE: DeepDiveItem[] = [
  // ============================================ REQUIREMENTS & STAKEHOLDERS
  requirements({
    id: "ba-q-testable-requirement",
    category: "Requirements",
    title: "Rewrite \"the system should be fast and easy to use\"",
    difficulty: "Easy",
    q: "A stakeholder gives you this requirement: \"The system should be fast and easy to use.\" Rewrite it so that a tester could pass or fail it. How do you know a requirement is testable?",
    hint: "Split it into two, then add a number, a condition and a way to measure each.",
    answer:
      "It is two requirements, so I split them:\n- Speed: \"Search results appear within 2 seconds for 95% of searches, with 200 people using the system at once.\"\n- Ease of use: \"A new staff member can register a customer without help in under 5 minutes, in at least 8 of 10 test sessions.\"\n\nA requirement is testable when two people checking it would reach the same verdict. It needs a clear action, a measurable result, and the conditions it applies under.\n\nThe numbers above are only my proposal. I would agree the real ones with the stakeholder.",
    detail:
      "**Finding the right number**\n\nAsk what happens today and what would be unacceptable. \"It takes 10 seconds now and customers hang up\" tells you more than \"as fast as possible\".\n\n**Words that signal an untestable requirement**\n\nFast, easy, user-friendly, flexible, robust, appropriate, and so on, etc.\n\n**Checking for completeness too**\n\nFor each requirement ask: what if the input is missing, wrong or duplicated? Who is allowed to do this? What happens when it fails? Gaps in the answers are missing requirements.",
    mistakes: [
      "Inventing numbers without agreeing them with anyone.",
      "Keeping two requirements in one sentence, so one can pass while the other fails.",
    ],
    followUps: ["The stakeholder says, \"Just make it instant.\" What do you reply?", "Rewrite \"reports should be accurate\"."],
    tags: ["requirements", "testing"],
    sources: [GIST_BA],
  }),
  requirements({
    id: "ba-q-requirements-workshop",
    category: "Elicitation",
    title: "Running a requirements workshop for twelve people",
    difficulty: "Medium",
    q: "You have two hours with twelve people from sales, operations and finance to agree the requirements for a new order system. How do you prepare, run and follow up the workshop?",
    hint: "Twelve people for two hours is expensive. What must be decided in the room, and what can be done before?",
    answer:
      "Before: agree one goal for the session, such as the approved order steps and the top ten requirements. Speak briefly to one person from each team to learn where they disagree. Send a draft process map, because people correct a draft faster than they fill a blank page.\n\nDuring: open with the goal and what is out of scope. Walk through the draft and mark problems. Have people write ideas alone before discussing, so that the loudest voice does not win. Then prioritise with votes. Park side issues on a visible list.\n\nAfter: send decisions, open questions, owners and dates within a day, and ask for corrections by a set date.",
    detail:
      "**A workable two hours**\n\n- 10 minutes: goal, scope, how we will decide\n- 40 minutes: walk through the current process and mark the pain points\n- 10 minutes: break\n- 35 minutes: write requirements alone, then group them\n- 15 minutes: vote on priority\n- 10 minutes: read back decisions, owners and dates\n\n**When two teams disagree**\n\nWrite down both positions and the fact that would settle the question, assign it, and move on. A workshop is the wrong place to argue over something nobody has data for.\n\n**When not to hold one**\n\nIf you need detail from one expert, interview them. If people will not speak openly in front of their manager, talk to them separately first.",
    mistakes: [
      "Opening with \"So, what do you all need?\"",
      "Leaving without named owners for the open questions.",
    ],
    followUps: ["The finance director dominates the discussion. What do you do?", "Half the group joins by video. What changes?"],
    tags: ["elicitation", "workshop", "facilitation"],
    sources: [GFG_BA],
  }),
  requirements({
    id: "ba-q-low-value-insistence",
    category: "Prioritization",
    title: "A senior stakeholder insists on a low-value feature",
    difficulty: "Hard",
    q: "A senior manager insists on a feature that takes three weeks. Your data shows that about 40 of 20,000 users would use it. They say, \"Just put it at the top.\" What do you do?",
    hint: "You may be missing something they know. How do you find out without giving in or confronting them?",
    answer:
      "I would first assume that they know something I do not. I would ask, \"What happens if we don't have this by the end of the quarter?\" Forty users might include the largest client, or a regulator might need it.\n\nIf there is a strong reason, I add it to the evidence and it earns its place. If not, I show the trade: \"These three weeks would delay the invoice fix, which affects 6,000 users. Which would you put first?\" And I offer something cheaper, such as a monthly export for those 40 people.\n\nIf they still insist and it is their decision, I record the decision and its cost, and we do it well. If it is not theirs, I take both options to the product owner.",
    detail:
      "**Why ask instead of showing the data first**\n\nOpening with \"only 40 people want this\" makes it a contest. People defend a position harder once it has been attacked. Asking what is at stake often reveals the real need, and sometimes a smaller answer to it.\n\n**Make the cost visible**\n\nA request looks free until it is placed next to what it pushes out. Give the choice in terms of work delayed and users affected, not in terms of your opinion.\n\n**Keep a record**\n\nOne line in the decision log: who decided, why, and what was delayed. It is not for blame. It lets the team check in three months whether the feature was used and learn from the result.",
    mistakes: [
      "Refusing with data before finding out why they want it.",
      "Agreeing in the room, then quietly leaving it at the bottom of the list.",
    ],
    followUps: ["The 40 users bring in 30% of revenue. What now?", "The product owner also gives in every time. What do you do?"],
    tags: ["stakeholders", "prioritisation", "negotiation"],
    sources: [GIST_BA],
  }),

  // ==================================================== PROCESS & MODELLING
  process({
    id: "ba-q-improved-process",
    category: "Process",
    title: "Tell me about a process you improved",
    difficulty: "Medium",
    q: "Tell me about a time you improved a business process. How would you structure the answer, and what separates a strong one from a weak one?",
    hint: "The interviewer wants to know how you found the problem and how you know it got better.",
    answer:
      "I would use five short parts:\n1. The problem, with a number: \"Refunds took 9 days and caused a third of complaints.\"\n2. How I found the cause: \"I followed 30 refunds. Six of the nine days were spent waiting for a second approval.\"\n3. What I changed and who had to agree: \"Finance accepted one approval below ₹2,000.\"\n4. The result, measured the same way: \"The average fell to 3 days, and wrong refunds did not increase.\"\n5. What I would do differently.\n\nUse your own real example. If you have not worked yet, a college event or a club process is fine, as long as you measured it.",
    detail:
      "**What makes it strong**\n\n- You observed the process instead of guessing.\n- You name the person who disagreed, and what changed their mind.\n- You checked that nothing else got worse. In the example, wrong refunds is that check.\n- You are clear about what you did and what the team did.\n\n**What makes it weak**\n\n- \"I automated a report\" with no word about who needed it or what it changed.\n- Large round numbers with no source.\n\n**Be ready for the next question**\n\nInterviewers often ask \"How did you measure that?\" Know your baseline, the period and the sample size. If a figure is an estimate, say so before they ask.",
    mistakes: [
      "Describing the solution for two minutes before the problem.",
      "Quoting an improvement you cannot explain when asked.",
    ],
    followUps: ["Who was against the change?", "Did the improvement last?"],
    tags: ["behavioural", "process improvement"],
    sources: [GFG_BA],
  }),

  // =================================================== DELIVERY & VALIDATION
  delivery({
    id: "ba-q-ba-in-sdlc",
    category: "Delivery",
    title: "The BA's work at each stage of the development life cycle",
    difficulty: "Easy",
    q: "Explain the software development life cycle and what a business analyst does in each stage.",
    hint: "Name the stages in order, and for each one say what the BA produces or prevents.",
    answer:
      "- Planning: define the problem, the goal and whether it is worth doing.\n- Requirements: interview people, write and agree the requirements. The BA leads here.\n- Design: check that the design meets the needs, and answer questions about rules.\n- Development: clarify details, handle change requests and assess their effect.\n- Testing: help write test cases, support user testing, and judge whether a result is a defect or a new request.\n- Launch: training, communication and data checks.\n- After launch: measure whether the goal was reached.\n\nIn agile teams the same work happens in small cycles, so the BA does a little of each in every sprint.",
    detail:
      "**How to make the answer yours**\n\nReciting stages sounds like a textbook. Pick one stage and add a real example: \"In testing, users reported a defect which was really a rule nobody had told us. I wrote it up as a change and we agreed to add it after launch.\"\n\n**Where a BA adds most**\n\nMistakes in requirements become more expensive the later they are found, because design, code and tests are built on them. A question asked in week two can save a rebuild in week ten.\n\n**The stage most often skipped**\n\nAfter launch. Teams move to the next project and nobody checks whether the goal was met. Offering to do that review is an easy way to stand out.",
    mistakes: [
      "Describing the BA as someone who hands over a document and leaves.",
      "Leaving out what happens after launch.",
    ],
    followUps: ["How does this change in an agile team?", "At which stage have you spent most time?"],
    tags: ["sdlc", "fundamentals"],
    sources: [GFG_BA],
  }),
  delivery({
    id: "ba-q-system-is-slow",
    category: "Delivery",
    title: "\"The system is slow.\" What do you do?",
    difficulty: "Medium",
    q: "Two weeks after launch, a branch manager writes: \"The new system is slow. Nobody can work.\" How do you respond, and what do you find out before involving developers?",
    hint: "\"Slow\" is a feeling. Developers need to know who, where, when, doing what, and how long.",
    answer:
      "I reply quickly and ask to watch someone using it, today if I can. Then I find out:\n- What: every screen, or one task?\n- Who and where: one person, one branch, or everybody?\n- When: all day, or at certain times?\n- How long: time it. What was it before?\n- What they expected: is the system waiting, or does the task now need more steps?\n\nThe answers point to different teams. One branch only suggests its network. One screen everywhere suggests the software. More clicks than before is a design problem, and faster servers will not solve it.\n\nThen I pass on something developers can use: \"Customer search takes 14 seconds at 10 am in all branches. The agreed limit is 2.\"",
    detail:
      "**Do two things at once**\n\nIf people cannot serve customers, find them a way to keep working now, such as an export or a different screen, while you investigate.\n\n**Check what was agreed**\n\nIf the requirements include a response time, this is a defect. If nobody wrote one, that is a gap in the requirements. Agree a figure now, so that everyone knows when it is fixed.\n\n**\"Nobody can work\" is worth testing gently**\n\nAsk how many people are affected and what they cannot do. Sometimes one person's problem has been passed up and has grown on the way. Sometimes it really is everyone, and you should escalate within the hour.",
    mistakes: [
      "Forwarding \"the system is slow\" to the developers unchanged.",
      "Telling the manager that it works fine on your computer.",
    ],
    followUps: ["The system is quick, but the task takes twice as many clicks. What now?", "Developers say the speed is normal. What do you do?"],
    tags: ["support", "non-functional requirements"],
    sources: [GIST_BA],
  }),
];
