import { adapted, gfg, github, questionsFor } from "../helpers";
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
 * Where the question is on a published list, that list is cited. Everything
 * else is our own writing and says so.
 */

const OWN = adapted("Original exercise written for business analyst practice.");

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
    id: "ba-q-open-closed-questions",
    category: "Elicitation",
    title: "Open and closed questions in a requirements interview",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "You are interviewing a claims officer about how they approve claims. Write two open questions and two closed ones, and say when you would use each kind.",
    hint: "One kind helps you discover things you did not know. The other confirms what you think you heard.",
    answer:
      "Open questions, used at the start to learn how the work is done:\n- \"Walk me through the last claim you approved, from the moment it reached you.\"\n- \"What makes a claim take longer than usual?\"\n\nClosed questions, used near the end to confirm facts:\n- \"Do claims above ₹50,000 always need a second approval?\"\n- \"Is the claim number created before you see it?\"\n\nI start open, because closed questions only test what I already assume. I finish closed, so that nothing important stays vague.",
    detail:
      "**Ask about the last time, not the usual time**\n\n\"How do you normally do this?\" gets you the official process. \"Tell me about the last one\" gets you what really happens, including the shortcuts.\n\n**Questions to avoid**\n\n- Leading: \"Wouldn't it be easier if this were automatic?\" People tend to agree politely.\n- Double: \"Is it slow and hard to use?\" You will not know which part they answered.\n\n**Finish well**\n\nRead back what you understood, ask what you forgot to ask, and ask who else you should speak to.",
    mistakes: [
      "Arriving with a list of closed questions and learning only what you expected.",
      "Asking what features people want before you understand the work.",
    ],
    followUps: ["The officer answers only \"it depends\". What do you do?", "How do you prepare for the interview?"],
    tags: ["elicitation", "interviewing"],
    sources: [OWN],
  }),
  requirements({
    id: "ba-q-requirement-levels",
    category: "Requirements",
    title: "Business, stakeholder, solution and transition requirements",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "A hospital wants fewer missed appointments. Give one example each of a business, a stakeholder, a solution and a transition requirement for this project.",
    hint: "Go from why, to who needs what, to what the system does, to what is needed only for the switch.",
    answer:
      "- Business (why): reduce missed appointments from 18% to 10% within a year.\n- Stakeholder (who needs what): patients need to move an appointment without phoning.\n- Solution (what the system does): send an SMS reminder 24 hours before, with a link to reschedule.\n- Transition (only for the switch): collect current mobile numbers for existing patients and train reception staff before launch.\n\nEach one should lead to the next. If I cannot connect a feature to the business requirement, I question whether we need it.",
    detail:
      "**Why the levels help**\n\nArguments about features are often disagreements one level up. If two people want different reminders, go back to the shared goal and compare which one reduces missed appointments more.\n\n**The one people forget**\n\nTransition requirements disappear after launch, so nobody owns them. Data clean-up, training, running the old and new systems together, and a way back if it goes wrong all belong here.\n\n**Solution requirements come in two kinds**\n\nFunctional: what it does. Non-functional: how well, such as sending 5,000 reminders within 10 minutes.",
    mistakes: [
      "Writing a feature as the business requirement: \"We need an SMS system.\"",
      "Leaving out transition work until the week before launch.",
    ],
    followUps: ["Which level would you show the hospital director?", "How would you measure the business requirement?"],
    tags: ["requirements", "fundamentals"],
    sources: [OWN],
  }),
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
    id: "ba-q-split-story",
    category: "Requirements",
    title: "Splitting a user story that is too big",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "The team says this story will not fit in a sprint: \"As a customer, I want to pay for my order so that it is confirmed.\" Split it into smaller stories. What makes a good split?",
    hint: "Each piece should be something a customer can use. Splitting into database, API and screen fails that.",
    answer:
      "I would split by what the customer can do:\n1. Pay by card and see a confirmation.\n2. See a clear message and try again if the payment fails.\n3. Pay by UPI.\n4. Receive a receipt by email.\n5. Save a card for next time.\n\nThe first story is the smallest one that works from start to finish. A good split gives value on its own, can be tested on its own, and can be put in any order after the first.\n\nI would not split it into \"build the database\" and \"build the screen\". Neither is usable until all are finished.",
    detail:
      "**Ways to split a story**\n\n- By step: choose, pay, confirm\n- By type: card, UPI, cash on delivery\n- By rule: orders under ₹50,000 first, larger ones with extra checks later\n- By path: success first, then each kind of failure\n- By quality: working first, faster later\n\n**Do not hide the failure path**\n\nStory 2 looks optional but is not. Going live with payments and no failure handling leaves customers unsure whether they were charged. Splitting decides the order of building. It does not mean everything after the first story can be dropped.\n\n**When you cannot split it**\n\nIf the team is unsure how something works, do a short, time-limited investigation first, then split with what you learned.",
    mistakes: [
      "Splitting by technical layer.",
      "Creating pieces so small that nobody could notice them.",
    ],
    followUps: ["Which two stories make the first release?", "Write acceptance criteria for story 2."],
    tags: ["user stories", "agile"],
    sources: [OWN],
  }),
  requirements({
    id: "ba-q-raci",
    category: "Stakeholders",
    title: "Using a RACI chart to settle who decides",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "A change to the refund policy has been waiting six weeks because five people think they must approve it. How would a RACI chart help, and what would yours look like?",
    hint: "One of the four letters may appear only once per decision.",
    answer:
      "RACI stands for Responsible (does the work), Accountable (makes the final call), Consulted (gives input before) and Informed (told after). Only one person can be Accountable for each decision.\n\nFor the refund policy:\n- Accountable: head of customer service\n- Responsible: me, for drafting the policy\n- Consulted: finance and legal, with five working days to comment\n- Informed: store managers and the support team\n\nThe chart moves four of the five from approving to advising. I would agree this with each of them privately before publishing it, because losing a veto is sensitive.",
    detail:
      "**Why six weeks went by**\n\nWhen everyone can say no and nobody can say yes, waiting is the safe choice. Naming one decider and giving advisers a deadline removes that.\n\n**Set out what silence means**\n\n\"If I have no comments by Friday, I will take it that you have none.\" Without this, consulting quietly turns back into approving. For legal, get an actual answer, because silence there is a real risk.\n\n**Where RACI goes wrong**\n\n- Several people marked Accountable to avoid an argument. That is the original problem on paper.\n- Fifty rows for every small task. Use it only where decisions are stuck.",
    mistakes: [
      "Naming two accountable people so nobody is upset.",
      "Publishing the chart before speaking to the people who lose approval.",
    ],
    followUps: ["Finance insists on a veto. When would you agree?", "How is Responsible different from Accountable?"],
    tags: ["stakeholders", "raci", "governance"],
    sources: [OWN],
  }),
  requirements({
    id: "ba-q-write-login-requirements",
    category: "Documentation",
    title: "Write the requirements for logging in with a code",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "\"Customers should be able to log in with a code sent to their phone.\" List the requirements you would write, including the ones the stakeholder did not think of.",
    hint: "Take the successful path first. Then ask at every step: what if it is late, wrong, repeated or abused?",
    answer:
      "Main path: the customer enters a registered mobile number, receives a 6-digit code, enters it and is logged in.\n\nRules to agree:\n- The code expires after 5 minutes and works once.\n- After 5 wrong tries, that code is cancelled.\n- A new code can be requested after 30 seconds, up to 5 an hour. Only the latest one works.\n\nWhat was not mentioned:\n- The number is not registered: show the same message as usual, so nobody can test which numbers are customers.\n- The SMS never arrives: offer a call or email.\n- The customer has changed their number: a recovery route with identity checks.\n- Non-functional: 95% of codes arrive within 30 seconds, and codes never appear in logs.",
    detail:
      "**The figures are proposals**\n\nLimits and times are decisions for the security owner. Bring sensible values so that they have something to correct.\n\n**A method for finding the missing ones**\n\nAt each step ask five questions: what if it is missing, wrong, late, repeated or malicious? Most forgotten requirements are answers to one of these.\n\n**What each rule protects**\n\n- Expiry and single use: a stolen code soon becomes worthless.\n- Limited tries: a 6-digit code cannot be guessed by trying them all.\n- Request limits: nobody can flood a stranger with messages, or run up your SMS bill.",
    mistakes: [
      "Writing only the path where everything works.",
      "Telling the user \"this number is not registered\".",
    ],
    followUps: ["Write one as Given, When, Then.", "Customers abroad do not receive the SMS. What do you add?"],
    tags: ["requirements", "security", "documentation"],
    sources: [OWN],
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
  requirements({
    id: "ba-q-regulatory-deadline",
    category: "Scope",
    title: "A legal deadline that cannot move",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "A new law takes effect in 10 weeks. The team estimates 16 weeks for the full solution. The date cannot move, and adding people will not help much. How do you plan the scope?",
    hint: "The date and the law are fixed. What the law requires and what the team planned may not be the same thing.",
    answer:
      "I would separate what the law requires from what we decided to build around it.\n\nWith legal, I would take each clause and ask: what must be true on the first day, and what evidence would show it? Then I sort the 16 weeks of work into three groups: required on day one, required later, and only convenient for us.\n\nThen I look for temporary manual ways to comply. If the law requires answering data requests within 30 days and we expect 20 a month, a person and a checklist can do that at first, and automation follows.\n\nI aim for a day-one scope of about 7 weeks, to leave time for testing and legal sign-off. If even the minimum does not fit, I tell the sponsor this week, not in week nine.",
    detail:
      "**Why 7 weeks and not 10**\n\nLegal review, testing, training and mistakes all need time, and there is no later date to slip to. Planning to finish on the deadline is planning to miss it.\n\n**Manual steps need the same care**\n\nA temporary process still needs an owner, written steps, a record of what was done, and a volume at which it stops coping. Give it an end date, or it becomes permanent.\n\n**The BA should not interpret the law**\n\nI write down how legal reads each clause, with a name and date. If a clause is unclear, legal chooses the reading and accepts the risk.",
    mistakes: [
      "Asking the team to work faster and keeping the full scope.",
      "Deciding yourself which clauses do not matter.",
    ],
    followUps: ["Legal says every clause is equally important. What do you ask?", "Volume turns out to be 500 a month. What happens to the manual step?"],
    tags: ["scope", "compliance", "planning"],
    sources: [OWN],
  }),

  // ==================================================== PROCESS & MODELLING
  process({
    id: "ba-q-cycle-lead-time",
    category: "Process",
    title: "Lead time, cycle time and throughput",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "A customer applies for a card on Monday morning. The application waits until Thursday morning, when an officer starts on it, and the officer finishes on Friday morning. The team completes 40 applications a day. What are the lead time, cycle time and throughput, and which one does the customer feel?",
    hint: "One clock starts when the customer asks. The other starts when work begins.",
    answer:
      "- Lead time: 4 days, Monday morning to Friday morning. From request to result.\n- Cycle time: 1 day, Thursday to Friday. From starting work to finishing it.\n- Throughput: 40 applications a day.\n\nThe customer feels the lead time. Three of the four days were waiting, so making the officer faster would help very little. Even if the work took no time at all, the customer would still wait three days. I would work on the queue first.",
    detail:
      "**Definitions vary**\n\nSome teams use \"cycle time\" to mean the gap between two finished items. Say which definition you mean, and write it on the report.\n\n**A useful link between the three**\n\nItems in progress = throughput × lead time. At 40 a day and 4 days each, about 160 applications are in the system. If you count 400, either lead time is longer than people say, or some applications are stuck.\n\n**The usual surprise**\n\nIn many office processes the working time is a small part of the total. That is why cutting waiting and handovers normally beats asking people to work faster.",
    mistakes: [
      "Reporting only cycle time and telling customers it takes one day.",
      "Speeding up the work when most of the time is waiting.",
    ],
    followUps: ["What would cut the three-day wait?", "Throughput is 40 and 50 arrive every day. What happens?"],
    tags: ["process", "metrics"],
    sources: [OWN],
  }),
  process({
    id: "ba-q-data-dictionary",
    category: "Data",
    title: "What goes into a data dictionary?",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "Your project has a field called \"customer status\". Three teams use it differently. What is a data dictionary, and what would the entry for this field contain?",
    hint: "Think of everything a new analyst would need to know to use the field correctly without asking anyone.",
    answer:
      "A data dictionary is an agreed list of the fields we use and what each one means.\n\nFor customer status:\n- Meaning: whether the customer can currently place orders\n- Type and allowed values: text, one of Active, Paused, Closed\n- Rule: Active means an open account with no block. It does not mean they bought recently.\n- Can it be empty: no\n- Source: the billing system, updated every night\n- Owner: head of customer operations\n\nThe rule and the owner matter most here. If marketing wants \"bought in the last 90 days\", that is a different field with its own name.",
    detail:
      "**Getting three teams to agree**\n\nDo not ask who is right. Ask each team what decision they make with the field. Usually they need two or three different things that share one name, and separate names end the argument.\n\n**Keeping it alive**\n\nA dictionary nobody updates is worse than none, because people trust it. Keep it next to the data, give each field an owner, and make updating it part of finishing any change.\n\n**Dictionary and glossary**\n\nA glossary defines business words such as \"customer\". A dictionary describes the fields that store them.",
    mistakes: [
      "Listing names and types without saying what the values mean.",
      "Choosing one team's definition and calling the others wrong.",
    ],
    followUps: ["Nobody wants to own the field. What do you do?", "How would you handle old records that use a fourth value?"],
    tags: ["data", "documentation"],
    sources: [OWN],
  }),
  process({
    id: "ba-q-manual-process-cost",
    category: "Analysis",
    title: "Is automating the invoice process worth it?",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "Staff process 400 invoices a week at 15 minutes each. Their time costs ₹300 an hour and they work 50 weeks a year. Software would handle 80% of invoices. It costs ₹18 lakh to set up and ₹2 lakh a year to run. How long until it pays for itself? What would you check before recommending it?",
    hint: "Hours a week, then rupees a year, then 80% of that, then take off the running cost.",
    answer:
      "- Time: 400 × 15 minutes = 100 hours a week\n- Cost: 100 × ₹300 × 50 weeks = ₹15 lakh a year\n- Saving: 80% = ₹12 lakh, minus ₹2 lakh to run = ₹10 lakh a year\n- Payback: 18 ÷ 10 = 1.8 years, about 22 months\n\nThat is reasonable but not outstanding, and it depends on the 80%. If the software handles only 50%, the saving is 7.5 − 2 = ₹5.5 lakh, and payback takes over three years.\n\nSo before recommending it I would test the software on 200 of our own invoices. I would also ask whether the saved hours turn into money: will anyone's cost really go down, or will people do other work?",
    detail:
      "**Are saved hours a saving?**\n\nEighty hours a week is about two people. Unless hiring is avoided, overtime falls or roles change, the company pays the same salaries. The gain is then capacity, which can be worth having, but call it what it is.\n\n**Costs that are easy to miss**\n\n- Checking what the software got wrong\n- Training, and slower work in the first weeks\n- Connecting it to the accounting system\n\n**Benefits beyond time**\n\nFewer payment errors, early payment discounts, and no late fees. Estimate them separately and mark which are guesses.\n\n**Compare with a cheaper fix**\n\nIf half the 15 minutes goes on chasing missing order numbers, rejecting incomplete invoices might save almost as much for nothing.",
    mistakes: [
      "Taking the supplier's 80% as a fact.",
      "Counting saved hours as cash without asking what happens to them.",
    ],
    followUps: ["Volume doubles next year. What is the payback?", "What would make you recommend against it?"],
    tags: ["business case", "automation", "payback"],
    sources: [OWN],
  }),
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
  process({
    id: "ba-q-state-model",
    category: "Modelling",
    title: "Model the life of an order as states",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "An online order can be placed, paid, packed, shipped, delivered, cancelled or returned. Describe the allowed moves between these states. What does a state diagram show you that a flowchart does not?",
    hint: "For each state, ask what can happen next and what must never happen.",
    answer:
      "- Placed → Paid or Cancelled\n- Paid → Packed or Cancelled (with a refund)\n- Packed → Shipped or Cancelled (with a refund, and items go back to the shelf)\n- Shipped → Delivered\n- Delivered → Returned, within 14 days\n- Cancelled and Returned are final\n\nA flowchart shows the steps people take. A state diagram shows what condition one thing is in and which moves are allowed, so it exposes forbidden moves: a shipped order cannot be cancelled, and an unpaid order cannot be packed.\n\nIt also raises questions the list did not cover. What happens to a shipped order that nobody accepts?",
    detail:
      "**Turning the model into requirements**\n\nEvery arrow becomes a requirement with four parts: what triggers it, who may do it, any condition, and what else must happen. For Paid → Cancelled: the customer asks, before packing starts, and a refund is created.\n\n**Turning it into tests**\n\nTest every allowed move, then try the forbidden ones. Cancelling a shipped order should be refused with a clear message.\n\n**States that are usually missing**\n\n- Payment pending, when the bank has not answered\n- Delivery failed\n- Partly shipped, when an order leaves in two parcels. This often shows that status belongs to each item and not to the whole order.",
    mistakes: [
      "Drawing only the path where everything goes well.",
      "Mixing actions (\"send email\") with states (\"Shipped\").",
    ],
    followUps: ["Add partial returns. What changes?", "Cash on delivery is introduced. Which arrows move?"],
    tags: ["modelling", "state diagram"],
    sources: [OWN],
  }),
  process({
    id: "ba-q-data-mapping",
    category: "Data",
    title: "Mapping fields from an old system to a new one",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "You are moving customers to a new system. The old one has one field, \"Name\", and stores dates as 03/04/21. The new one needs first name, last name and a full date, and it has a required field, \"Preferred language\", which the old one never collected. How do you write the mapping?",
    hint: "Each field is a different kind of problem: splitting, ambiguity, and data that does not exist.",
    answer:
      "I write one row per new field: source, rule, what happens when the rule fails, and who approved it.\n\n- Name: split at the last space. Single names go into first name, with last name left blank if the new system allows it. Send unusual cases to a list for review.\n- Date: 03/04/21 could be 3 April or March 4. I look for values such as 25/04/21, which show the day comes first, and check whether every source used the same format.\n- Preferred language: it cannot be mapped. The business chooses: a default, asking the customer at next login, or making the field optional at first.\n\nThen I test the rules on real records before the move.",
    detail:
      "**Do not invent data quietly**\n\nIf everyone is given English, the field looks complete, and in a year someone will plan campaigns with it. Use a value such as \"Not asked\", or mark defaults, so real answers can be told apart.\n\n**Names are harder than they look**\n\nMany people have one name, several family names, or the family name first. Any rule will be wrong for some. Keep the original text in its own field so mistakes can be repaired.\n\n**Checks after the move**\n\n- The number of customers matches, or every difference is explained.\n- Totals such as account balances match.\n- Fifty records compared by hand, including the oddest ones.",
    mistakes: [
      "Guessing the date format from the first few rows.",
      "Filling a required field with a default and telling nobody.",
    ],
    followUps: ["1% of the names fail the rule. Do you delay the move?", "How do you undo a move that went wrong?"],
    tags: ["data mapping", "migration"],
    sources: [OWN],
  }),
  process({
    id: "ba-q-loan-bottleneck",
    category: "Analysis",
    title: "Find the bottleneck in a loan process",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "A bank completes 50 loan applications a day and receives 50. On a normal day these are waiting or in progress:\n\n- Document check: 100\n- Credit review: 400\n- Final approval: 100\n\nActual work on one application takes 2 hours in total. How long does a customer wait, where is the problem, and what do you recommend?",
    hint: "Time in a stage = applications in the stage ÷ applications finished per day.",
    answer:
      "600 applications in the system ÷ 50 a day = 12 working days. By stage: document check 2 days, credit review 8, final approval 2.\n\nWith 2 hours of work in 12 days, nearly all of it is waiting, and two thirds is in credit review.\n\nBut credit review finishes 50 a day, the same number that arrive. So the queue is not growing. It is an old backlog that never clears. That matters, because the remedy is different: a one-time push clears it. Reviewing 60 a day instead of 50 removes 10 a day, so cutting the queue from 400 to 100 takes 30 working days. The wait then falls to 6 days and stays there, with no permanent hiring.",
    detail:
      "**The rule being used**\n\nItems in the system = rate × time. It holds when arrivals and completions are roughly equal over the period, which they are here.\n\n**Check before recommending**\n\n- Are the 400 waiting for a reviewer, or for the customer to send a document? If half are waiting for customers, extra reviewers will not help.\n- Will the next stage cope? Final approval would receive 60 a day during the push.\n- Why did the backlog appear? If it comes back every March, plan for March.\n\n**A lasting improvement**\n\nApplications that need no judgement, such as small loans with a high credit score, could skip full review. That also protects the queue from growing again.",
    mistakes: [
      "Recommending permanent hires when arrivals and completions are equal.",
      "Trying to shorten the 2 hours of work when the wait is 12 days.",
    ],
    followUps: ["55 arrive every day and 50 are completed. What changes?", "How would you explain this to a branch manager?"],
    tags: ["bottleneck", "little's law", "process"],
    sources: [OWN],
  }),
  process({
    id: "ba-q-weighted-scoring",
    category: "Solution",
    title: "Two suppliers, a score, and a winner that changes",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "You score two suppliers from 1 to 5:\n\n- Cost (weight 40%): A 3, B 5\n- Fit to requirements (weight 35%): A 5, B 3\n- Speed to launch (weight 25%): both 4\n\nWho wins? The sponsor then says fit matters more than cost: 40% fit, 35% cost. Who wins now, and what do you recommend?",
    hint: "Work out both sets of totals, then ask what it means that a small change turned the result around.",
    answer:
      "First weights: A = 1.2 + 1.75 + 1.0 = 3.95. B = 2.0 + 1.05 + 1.0 = 4.05. B wins.\n\nSponsor's weights: A = 1.05 + 2.0 + 1.0 = 4.05. B = 1.75 + 1.2 + 1.0 = 3.95. A wins.\n\nMoving 5 points of weight turned the result around, so the score does not separate them. I would say that openly and not present the table as an answer.\n\nThe real question is whether A's better fit is worth its extra cost. So I would list which requirements B misses and what each gap costs us in workarounds, then compare that with the price difference. If B misses something essential, the decision is easy.",
    detail:
      "**Set the weights before the scores**\n\nIf weights change after people see the result, the table only decorates a choice that was already made. Agree them first, in writing. Here the sponsor may have a good reason, so ask what it is, and record the change.\n\n**Essentials should not be scored**\n\nA scoring table lets a low price make up for a missing legal requirement. Treat essentials as pass or fail, then score those who pass.\n\n**Other ways to separate close options**\n\n- Have each supplier demonstrate your three hardest situations.\n- Speak to a customer of each, of a similar size.\n- Compare the cost of leaving in three years.",
    mistakes: [
      "Declaring a winner on a difference of 0.1.",
      "Adjusting weights until the preferred supplier wins.",
    ],
    followUps: ["The sponsor clearly prefers A. How do you keep the process fair?", "B is cheaper only for the first year. What do you change?"],
    tags: ["decision making", "vendor selection", "sensitivity"],
    sources: [OWN],
  }),
  process({
    id: "ba-q-duplicate-customers",
    category: "Data",
    title: "Merging customers from two companies",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "Two companies merge. Their systems hold 80,000 and 50,000 customers, and some people are in both. Write the rules for deciding that two records are the same person, and for which details to keep.",
    hint: "A wrong merge and a missed merge are both mistakes. Which one is harder to undo?",
    answer:
      "Matching, in three levels:\n- Certain: same government ID, or same verified email and date of birth. Merge automatically.\n- Possible: same phone and similar name, or same name and address. A person reviews it.\n- Otherwise: keep separate.\n\nI set the automatic level strictly, because merging two different people can show one person's data to another and is hard to undo. A missed match is only untidy and can be merged later.\n\nWhich details to keep, field by field: the most recently confirmed phone and address, every order from both, and for marketing consent, the more restrictive choice.\n\nI keep both original record numbers, so that any merge can be traced and reversed.",
    detail:
      "**Test the rules before using them**\n\nTake 500 pairs, have people decide whether each is a match, and compare with the rules. Count wrong merges and missed merges separately. Adjust until wrong merges are close to zero.\n\n**Estimate the review work early**\n\nIf 6,000 pairs are \"possible\" and each takes 3 minutes, that is 300 hours. Someone must plan for that, or the rule has to change.\n\n**Traps in matching**\n\n- Family members share a phone, an address and a surname.\n- Twins share a date of birth too.\n- Shops enter their own phone number when a customer refuses to give one, so a number that appears hundreds of times should be ignored.\n\n**Consent**\n\nAsk the privacy team whether data from one company may be used by the other at all. That is not something a matching rule can decide.",
    mistakes: [
      "Matching on name alone.",
      "Merging without a way to trace and undo it.",
    ],
    followUps: ["How would you match spelling variations of a name?", "A customer complains that they see someone else's order. What do you do first?"],
    tags: ["data quality", "matching", "migration"],
    sources: [OWN],
  }),

  // =================================================== DELIVERY & VALIDATION
  delivery({
    id: "ba-q-ready-and-done",
    category: "Agile",
    title: "Definition of ready and definition of done",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "What is the difference between the definition of ready and the definition of done? Give three examples of each.",
    hint: "One protects the start of a story. The other protects its end.",
    answer:
      "Ready means the team can start a story without being blocked. Done means it is finished and nobody needs to return to it.\n\nReady:\n- The user, the need and the reason are clear.\n- Acceptance criteria are written and understood by the team.\n- It fits in a sprint, and outside dependencies are known.\n\nDone:\n- All acceptance criteria pass.\n- The code is reviewed and tested.\n- It is deployed, or could be, and the help text is updated.\n\nAcceptance criteria are different. They belong to one story. The definition of done applies to every story.",
    detail:
      "**The BA's part**\n\nThe BA contributes most to ready: clear criteria, examples, answers to open questions. For done, the BA helps to confirm that what was built solves the original need.\n\n**Ready should not become a gate**\n\nIf a story needs a signed ten-page document before anyone may discuss it, the team is doing waterfall in small pieces. Ready means enough to begin, and the remaining details come out in conversation.\n\n**A sign that done is too weak**\n\nStories are closed, and then \"finish testing X\" and \"fix X\" appear in the next sprint. The team counts work as complete when it is not, and its forecasts become unreliable.",
    mistakes: [
      "Mixing up the definition of done with acceptance criteria.",
      "Using ready as a reason to refuse discussion.",
    ],
    followUps: ["The team keeps starting stories that are not ready. What do you do?", "Who decides the definition of done?"],
    tags: ["agile", "scrum"],
    sources: [OWN],
  }),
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
    id: "ba-q-boundary-tests",
    category: "Testing",
    title: "Write test cases for a discount rule",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "The rule says: \"Orders between ₹1,000 and ₹5,000 get 10% off. Members get an extra 5%.\" Which test cases would you write, and what is unclear in the rule?",
    hint: "Mistakes gather at the edges. Test just below, exactly on, and just above each limit.",
    answer:
      "Order values to test: ₹999, ₹1,000, ₹5,000 and ₹5,001, each for a member and a non-member. That is 8 cases. I would add one normal value, such as ₹2,500.\n\nQuestions to settle first:\n- Are exactly ₹1,000 and ₹5,000 included?\n- Does \"extra 5%\" mean 15% in total, or 5% off the reduced price? For ₹2,000 that is ₹1,700 or ₹1,710.\n- Do members get 5% on orders outside the range?\n- Is the order value before or after delivery and tax?\n- Should an order of ₹5,001 really cost more than one of ₹5,000?\n\nWithout these answers, I cannot write down the expected results, so the rule is not finished.",
    detail:
      "**The two readings**\n\n- Added: 10% + 5% = 15% off ₹2,000 = ₹1,700\n- One after the other: ₹2,000 × 0.90 × 0.95 = ₹1,710\n\n**The strange edge**\n\nA ₹5,000 order costs ₹4,500 after the discount. A ₹5,001 order costs ₹5,001. Customers will notice, and some will remove items. The business may accept that, but it should be a decision and not an accident.\n\n**Choosing few tests that find much**\n\nValues inside the same range behave alike, so one normal value represents them. The limits are where \"greater than\" is confused with \"greater than or equal to\". Combining each limit with each customer type covers the way the two rules interact.",
    mistakes: [
      "Testing only comfortable values such as ₹2,000 and ₹3,000.",
      "Choosing an interpretation yourself and testing against it.",
    ],
    followUps: ["A customer returns one item and the order drops below ₹1,000. What now?", "Turn the rule into a decision table."],
    tags: ["testing", "business rules", "boundary values"],
    sources: [OWN],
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
  delivery({
    id: "ba-q-velocity-forecast",
    category: "Agile",
    title: "When will it be finished?",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "120 story points are left. The last five sprints delivered 18, 22, 20, 16 and 24 points. Sprints last two weeks. The sponsor asks for a date. What do you say?",
    hint: "The average gives you one date. The slowest and fastest sprints give you a range.",
    answer:
      "The average is 20 points a sprint, so 120 points take about 6 sprints, or 12 weeks. At the slowest speed, 16, it takes 7.5, so 8 sprints or 16 weeks. At the fastest, 24, it takes 5 sprints or 10 weeks.\n\nI would say: \"Most likely 12 weeks. I would plan for up to 16. This assumes that nothing is added.\"\n\nThen I offer choices: if a date in 10 weeks matters, here is what we could leave for a second release. And I promise an updated forecast after every sprint, because the range narrows as we go.",
    detail:
      "**Why not just give 12 weeks**\n\nThe average is roughly the middle, so there is a good chance of being later. A sponsor who hears a single date treats it as a promise.\n\n**What the figure leaves out**\n\n- Work that will be discovered. If the backlog grew by 10 points a sprint recently, the team closes only 10 net, and 120 points would take 12 sprints.\n- Holidays and people leaving.\n- Testing with users, training and launch, if they are not in the points.\n\nThe growth of the backlog is the one most often missed. Always look at how much was added as well as how much was finished.\n\n**Do not compare teams by points**\n\nPoints mean something only within one team. As a target, they grow without any more work being done.",
    mistakes: [
      "Giving one date with no range and no assumptions.",
      "Ignoring work that is added every sprint.",
    ],
    followUps: ["The sponsor says to increase velocity to 30. What do you answer?", "The next sprint delivers 12. What do you tell them?"],
    tags: ["agile", "forecasting", "velocity"],
    sources: [OWN],
  }),
  delivery({
    id: "ba-q-uat-go-no-go",
    category: "Testing",
    title: "User testing fails two days before launch",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "Launch is on Monday. By Thursday evening, 34 of 40 user test cases pass. Of the 6 that fail, one calculates tax wrongly for one region, two are spelling mistakes, two are slow reports, and one cannot be repeated. The project manager says 85% is good enough. What do you do?",
    hint: "The percentage hides which six failed. Judge each by what happens to a real customer on Monday.",
    answer:
      "85% does not decide anything. One failure can stop a launch and twenty spelling mistakes might not. I would sort the six:\n- Wrong tax: serious. Incorrect invoices have legal consequences. How many orders come from that region?\n- The one we cannot repeat: unknown, so find out what it touches. If it involves payments or data loss, treat it as serious.\n- Slow reports: acceptable if there is a workaround and a date for the fix.\n- Spelling: fix later.\n\nThen I would bring the sponsor options: fix and retest the tax rule by Saturday, launch without that region, or delay by a week. My recommendation is to launch without the region if it can be switched off cleanly. The business owner decides, and I record it.",
    detail:
      "**Agree the rules before testing starts**\n\nFor example: no open critical defects, every serious one with an agreed workaround, and all tests run. Deciding what counts as acceptable two days before launch, under pressure, is how bad launches happen.\n\n**A late fix carries its own risk**\n\nChanging the tax rule on Friday could break regions that work today. A fix must come with retesting of the other regions, not only the broken one. If there is no time for that, leaving the region out is safer.\n\n**What else to have ready**\n\n- A way back: how do we return to the old system, who decides, and until when is it possible?\n- Extra support on Monday, and a named person to watch the invoices.",
    mistakes: [
      "Arguing about the percentage instead of the individual failures.",
      "Making the launch decision yourself, or letting it happen by default.",
    ],
    followUps: ["The region cannot be switched off. What now?", "The sponsor says to launch and fix it later. What do you write down?"],
    tags: ["uat", "go/no-go", "risk"],
    sources: [OWN],
  }),
  delivery({
    id: "ba-q-back-to-spreadsheet",
    category: "Change",
    title: "Everyone went back to the spreadsheet",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "Three months after launching a new planning system, 70% of planners have gone back to their old spreadsheet. The sponsor wants to delete the spreadsheet and make the system compulsory. What do you do?",
    hint: "The spreadsheet does something for them that the system does not. Do you know what it is?",
    answer:
      "I would ask for one week before removing anything. Taking the spreadsheet away without knowing why people use it could stop the planning work.\n\nIn that week I would watch five planners who went back and two who stayed, and ask them to show me what the spreadsheet does. The reasons usually fall into three groups:\n- Something is missing: they compare scenarios, and the system cannot.\n- It is harder: ten clicks against one paste.\n- They do not trust it, or were never properly trained.\n\nFor missing things, fix the one or two that matter most. For the others, simplify and train on their real work. Then set a date to retire the spreadsheet, agreed with the planners, once the system can do what they need.",
    detail:
      "**What this says about the project**\n\nThe spreadsheet's hidden features were requirements, and nobody found them. It is worth admitting that, because it shows that the planners are not simply being stubborn.\n\n**The two who stayed are useful**\n\nThey have found a way to work with the system. Learn it, and ask them to show the others. People trust a colleague more than a project team.\n\n**When compulsory is right**\n\nIf the spreadsheet causes real harm, such as two versions of the plan or a security problem, the end date should be sooner. Even then, close the largest gap first, or people will build another spreadsheet and tell nobody.\n\n**Measure use, not logins**\n\nCount plans actually made in the system. Planners can log in every morning to satisfy a report and still plan somewhere else.",
    mistakes: [
      "Putting it all down to resistance to change.",
      "Rebuilding every spreadsheet feature without asking which ones matter.",
    ],
    followUps: ["The missing feature takes four months to build. What do you do until then?", "How would you have found this before launch?"],
    tags: ["change management", "adoption"],
    sources: [OWN],
  }),
];
