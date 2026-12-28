import { github, questionsFor } from "../helpers";
import type { Citation, DeepDiveItem } from "../types";

const sense = questionsFor("PRODUCT", "product-sense");
const metrics = questionsFor("PRODUCT", "product-metrics");
const design = questionsFor("PRODUCT", "product-design");
const gtm = questionsFor("PRODUCT", "product-gtm");
const sizing = questionsFor("PRODUCT", "product-guesstimates", "GUESSTIMATE");

/**
 * Product judgment questions.
 *
 * Each takes its topic from one page of an open-source question bank, linked
 * below. That project's licence restricts reuse, so nothing is copied: the
 * scenarios, figures and answers are all our own. No question is tied to a
 * company, because the source names none.
 */

const from = (path: string): Citation =>
  github(
    "deanpeters/The-Product-Manager-Interview-Project",
    `https://github.com/deanpeters/The-Product-Manager-Interview-Project/blob/master/Questions/${path}.md`,
    "Topic taken from this page. Scenario, figures and answer are our own.",
  );

export const PRODUCT_QUESTIONS_JUDGMENT: DeepDiveItem[] = [
  // =================================================================== EASY
  metrics({
    id: "pm-q-vanity-metrics",
    category: "Method",
    title: "Which of these numbers are vanity metrics?",
    difficulty: "Easy",
    q: "A language learning app reports: 2 million downloads, 45,000 people who finished a lesson this week, 10 million page views, and 38% of new users returning in week two. Which are vanity metrics, and what makes them so?",
    hint: "For each number ask: if it changed tomorrow, what would we do differently?",
    answer:
      "Downloads and page views are vanity metrics here. Total downloads can only go up, even if everybody leaves. Page views can rise because the app is confusing.\n\nPeople finishing a lesson each week and week-two return are useful. They can fall, they relate to the value people get, and a change tells us where to look.\n\nMy test: can it go down, does it show that a user got value, and would it change a decision? No metric is vain forever. Weekly downloads by campaign are useful to the person running the campaigns.",
    detail:
      "**Turning a vanity metric into a useful one**\n\n- Total downloads → share of new users who finish a first lesson within a day\n- Page views → lessons completed per active learner\n- Registered users → people active this week\n\nThe pattern is to replace a running total with a rate over a period, for a defined group.\n\n**Why teams keep them**\n\nLarge numbers look good in a presentation. You do not have to fight that. Put the useful number beside the large one, and make decisions with the useful one.",
    mistakes: [
      "Calling every large number a vanity metric.",
      "Naming the bad metrics without offering better ones.",
    ],
    followUps: ["Is time spent in the app a vanity metric?", "Which single number would you show the board?"],
    tags: ["metrics", "vanity metrics"],
    sources: [from("judgment/Vanity-Analytics_vs_Action-Metrics")],
  }),
  sense({
    id: "pm-q-premortem",
    category: "Execution",
    title: "Run a premortem before the launch",
    difficulty: "Easy",
    q: "Your team launches a subscription plan in six weeks. Imagine it is a year later and it has failed. Give the most likely reasons, and say what you would do this week because of them.",
    hint: "It is easier for people to explain a failure that has \"happened\" than to criticise a plan. Then choose the few causes that matter.",
    answer:
      "Likely reasons:\n1. People subscribed for the discount and cancelled at the first renewal.\n2. The plan mostly sold to our best customers, who now pay less than before.\n3. Support was not ready for billing questions.\n4. Hardly anyone noticed the plan existed.\n\nThe second worries me most, because sales would look good while revenue fell. So this week I would work out from past orders how many current customers would pay less, and set a limit at which we change the offer.\n\nFor the first, I would decide now which renewal rate counts as success.",
    detail:
      "**How to run one in 45 minutes**\n\n- Say, \"It is a year later and this failed. Write down why.\" Everyone writes alone for five minutes.\n- Read the reasons out in turn, with no debate.\n- Vote on likely and harmful.\n- Give the top three an owner, an action this week, and an early warning sign.\n\n**Why it works**\n\nIn a normal review, raising doubts feels disloyal. Here everyone is asked for them, so quieter people speak.\n\n**A result you can use**\n\nA list of twenty risks changes nothing. Three risks, each with an action and a number to watch, will.",
    mistakes: [
      "Listing general risks such as \"poor marketing\" that lead to no action.",
      "Running it so late that nothing can change.",
    ],
    followUps: ["A premortem suggests cancelling the launch. What do you do?", "How is this different from a risk log?"],
    tags: ["planning", "risk"],
    sources: [from("situational/The-Premortem")],
  }),
  sense({
    id: "pm-q-first-90-days-role",
    category: "Leadership",
    title: "Your first 90 days in a new PM job",
    difficulty: "Easy",
    q: "You join a company as the PM for a product that already has users and a team of eight. What do you do in your first 90 days, and what do you deliberately not do?",
    hint: "Divide it into three months. Each should end with something others can see.",
    answer:
      "Month one, understand: talk to every team member, listen to ten customers, use the product daily, and learn the numbers and where they come from. I end with a one-page summary of what I heard and ask people to correct it.\n\nMonth two, help: fix one small thing the team has complained about for months, and take over the regular planning.\n\nMonth three, propose: a short plan for the next two quarters, with what we should stop doing.\n\nWhat I would not do: change the roadmap in the first weeks, or say \"at my last company\". I do not yet know why things are the way they are.",
    detail:
      "**Why the summary matters**\n\nWriting down what you heard shows people that you listened, and reveals mistakes while they are cheap. It is also the first thing you produce.\n\n**Choosing the first fix**\n\nPick something small, visible and wanted by the team, not something you noticed yourself. It builds trust that you will need in month three.\n\n**When to move faster**\n\nIf the product is losing customers quickly or a launch is two weeks away, you cannot spend a month listening. Say this in the interview: the plan depends on what they are facing, and ask.",
    mistakes: [
      "Saying \"listen and learn\" with nothing to show for it.",
      "Promising a new strategy in the first month.",
    ],
    followUps: ["The team did not want a new PM. What changes?", "Which three numbers would you learn first?"],
    tags: ["leadership", "onboarding"],
    sources: [from("situational/The-First-90-Days")],
  }),
  design({
    id: "pm-q-critique-respected",
    category: "Improvement",
    title: "Criticise a product you like",
    difficulty: "Easy",
    q: "Choose a product you use often and respect. Name one thing you would change, and explain why its team probably has not changed it.",
    hint: "The second half is the real question. Assume the team is competent and has seen the problem.",
    answer:
      "A structure, with an example:\n- The product and who it serves: a maps app for people travelling in a city.\n- The problem, for a specific person: someone on a scooter cannot read the next turn safely.\n- The change: a riding mode with large arrows and voice prompts that come earlier.\n- Why it probably has not been done: riders may be a small share in the company's largest markets, earlier prompts need testing on real roads, and each new mode adds upkeep.\n- What would change my mind: if riders already manage with voice alone.\n\nPrepare your own product. The interviewer will ask further questions, and borrowed opinions fall apart.",
    detail:
      "**What is being assessed**\n\nAnyone can complain. The second half shows whether you understand that products are the result of trade-offs between users, cost, business and time.\n\n**Good reasons a team leaves a problem alone**\n\n- It affects few people.\n- Fixing it harms another group.\n- It goes against how the product makes money.\n- They tried, and it did not work.\n\n**Choosing the product**\n\nPick one you know deeply and that the interviewer can picture. Avoid the interviewer's own product unless asked, and avoid colour and icon complaints.",
    mistakes: [
      "Suggesting that the team is careless.",
      "Listing five small complaints instead of one clear problem.",
    ],
    followUps: ["How would you find out whether you are right?", "Name a product you think is overrated. What does it do well?"],
    tags: ["product critique", "trade-offs"],
    sources: [from("judgment/A-Critique-Youd-Stand-Behind")],
  }),
  sense({
    id: "pm-q-not-the-feature",
    category: "User Research",
    title: "The customer asks for a feature. Is it the real problem?",
    difficulty: "Easy",
    q: "Customers of your invoicing tool keep asking for an \"export to Excel\" button. How do you find out what they need before building it?",
    hint: "What do they do in the five minutes after the export?",
    answer:
      "I would ask a few of them to show me, not tell me: \"What would you do with the file?\" Then I watch the next steps.\n\nPerhaps they add up unpaid invoices by customer. Then the need is a list of who owes what, and we could show that in the tool. Perhaps they send the file to an accountant. Then sharing access or a monthly email is better. Perhaps they really do need the raw data for their own model, and an export is the right answer.\n\nI would talk to about five to eight people who asked, and look at whether the reasons repeat. The request tells me there is a problem. It does not tell me the solution.",
    detail:
      "**Questions that help**\n\n- \"When did you last need this? What did you do?\"\n- \"What happens after you have the file?\"\n- \"What if you couldn't do it at all?\"\n\nAsk about something that happened, not about what they might like.\n\n**Do not become clever about it**\n\nSometimes people want exactly what they ask for. Export is cheap and customers use it in ways you cannot predict. If building it takes three days, the research should not take three weeks.\n\n**Tell customers what you decided**\n\nPeople who asked for a feature deserve to hear what you did instead, and why.",
    mistakes: [
      "Building precisely what was requested without one conversation.",
      "Refusing a cheap and sensible request because users \"don't know what they want\".",
    ],
    followUps: ["Half want totals and half want raw data. What now?", "The request comes from your largest customer only. Does that matter?"],
    tags: ["user research", "discovery"],
    sources: [from("behavioral/Feature-That-Wasnt-The-Problem")],
  }),

  // ================================================================= MEDIUM
  metrics({
    id: "pm-q-shipped-no-outcome",
    category: "Method",
    title: "Shipped on time, and nothing changed",
    difficulty: "Medium",
    q: "Your team shipped a \"save for later\" list in a shopping app, on time and without defects. The goal was to raise repeat purchases. After two months, repeat purchases have not moved. How do you find out why, and what do you do next?",
    hint: "Follow the chain: do people see it, use it, come back to it, and buy? Find the link that breaks.",
    answer:
      "I would write down the chain we assumed: people notice the list, save items, return to it, and buy more often. Then I check each link.\n- Few people save anything: they do not see it, or do not need it.\n- They save and never return: nothing brings them back. A price drop alert might.\n- They return and buy, but total repeat purchases are flat: they would have bought anyway.\n\nEach needs a different response: make it visible, add a reminder, or accept that the idea was wrong. I would give it one more improvement with a target agreed in advance, and remove it if that fails.",
    detail:
      "**Check whether you could have seen an effect**\n\nIf 3% of shoppers use the list and it makes them 10% more likely to return, the overall figure moves by 0.3%. You would never notice that in a total. Compare users who were offered it with users who were not.\n\n**Users against non-users is not a fair comparison**\n\nPeople who save items are already keener shoppers. They will look better whether the feature helps or not. A random split avoids this.\n\n**How to tell leadership**\n\n\"We delivered it, and it has not done its job yet. Here is the link that breaks, one thing we will try, and the date we decide.\" That builds more trust than reporting how many people clicked.",
    mistakes: [
      "Reporting usage as success when the goal was repeat purchases.",
      "Adding more features to it before finding the broken link.",
    ],
    followUps: ["You have no control group. What can you still learn?", "The team is proud of it. How do you suggest removing it?"],
    tags: ["outcomes", "metrics"],
    sources: [from("judgment/Shipped-But-Didnt-Work")],
  }),
  sense({
    id: "pm-q-ten-problems",
    category: "Prioritization",
    title: "Ten problems, one quarter",
    difficulty: "Medium",
    q: "Your research found ten customer problems. You can work on two this quarter. Without a scoring formula, how do you choose?",
    hint: "Decide what this quarter is for. Most of the ten then remove themselves.",
    answer:
      "I start with the goal. If this quarter is about keeping customers, problems that mainly affect new sign-ups can wait.\n\nFor those left, I ask four questions:\n1. How many people have it, how often, and how much does it hurt?\n2. What do they do about it now? If they pay for a workaround or leave, it is serious.\n3. Are we well placed to solve it?\n4. What does it cost to wait three months?\n\nI choose one I am confident about and one with more upside and more risk. Then I write down why the other eight lost, and what would bring each one back.",
    detail:
      "**Why not just use a formula**\n\nScores such as reach × impact ÷ effort are useful for exposing assumptions. But the inputs are guesses, and small changes reorder the list. If the formula and your judgement disagree, find out which input is wrong.\n\n**Look for links**\n\nTen problems are rarely independent. If \"I can't find my order\" and \"support is slow\" have the same cause, one fix removes both.\n\n**Writing down the losers**\n\nPeople accept a no more easily when they see the reason and what would change it. It also saves you from having the same debate next month.",
    mistakes: [
      "Reciting a framework without making a choice.",
      "Working on five things a little.",
    ],
    followUps: ["The CEO's favourite is not in your two. What do you say?", "Halfway through, one proves much harder. What do you do?"],
    tags: ["prioritisation", "focus"],
    sources: [from("judgment/Ten-Problems-One-Focus")],
  }),
  sense({
    id: "pm-q-riskiest-assumption",
    category: "Judgment",
    title: "Which assumption would you test first?",
    difficulty: "Medium",
    q: "You want to launch an app where home cooks sell lunch to nearby offices. List the assumptions the idea depends on, choose the one to test first, and describe the test.",
    hint: "Test the one that would end the idea if it is wrong, and that you know least about.",
    answer:
      "The idea assumes:\n1. Office workers want home-cooked lunch and will order repeatedly.\n2. Home cooks can produce enough, on time, every working day.\n3. It is allowed under food safety rules.\n4. The price covers food, delivery and our share.\n\nI would check the rules first, because it takes a few days and could end the idea. The riskiest that needs a real test is cooks delivering reliably every day.\n\nThe test: five cooks, one office building, two weeks. Orders by chat message, deliveries by us, no app. I would call it promising if at least 90% of lunches arrive on time and 40% of customers order again in week two.",
    detail:
      "**How to rank assumptions**\n\nTwo questions: if it is wrong, does the idea still work? And how much evidence do we have? Start with fatal and unknown. Leave the harmless or well-known ones.\n\n**Why no app**\n\nWhether people can use the app is not in doubt. Building it first would cost months and test the least risky part.\n\n**Set the bar before you begin**\n\nWithout figures agreed beforehand, any result will look encouraging. The 90% and 40% are my starting proposals. The point is to agree them before seeing the results.",
    mistakes: [
      "Testing with a survey: \"Would you buy this?\" People say yes to be kind.",
      "Testing the easiest assumption because it is easy.",
    ],
    followUps: ["80% arrive on time. Continue or stop?", "How would you test willingness to pay?"],
    tags: ["discovery", "experimentation", "assumptions"],
    sources: [from("judgment/Assumptions-Worth-Testing-First")],
  }),
  sense({
    id: "pm-q-roadmap-left-out",
    category: "Execution",
    title: "Defend what is missing from your roadmap",
    difficulty: "Medium",
    q: "You left the mobile app out of this year's roadmap. Sales says customers ask for it every week. Defend your decision in the roadmap meeting.",
    hint: "Agree with what is true in their argument, then show what would have to be removed to make room.",
    answer:
      "\"Sales is right that customers ask for it. In lost deals last year, though, the missing app was the main reason in 4 of 60. Missing integrations were the reason in 22.\n\nWe can do one of these this year. The app would take the whole team about eight months, and integrations wait until next year. I chose integrations.\n\nIn the meantime we will make the three most used pages work well on phones, which takes three weeks. And I will change my mind if the app becomes the main reason in more than 10 lost deals a quarter. Could sales record that for each one?\"",
    detail:
      "**Why this works**\n\n- It starts by agreeing with the evidence they have.\n- It compares two options instead of defending one refusal.\n- It offers something small and real.\n- It says what would change the decision, and gives sales a part in it.\n\n**Requests are not reasons**\n\nCustomers mention many things. What matters is what made them leave, not buy, or pay more. If you do not have the data on lost deals, call ten of those customers before the meeting.\n\n**Speak to sales first**\n\nNobody should learn in a large meeting that their request was cut. Talk to the head of sales beforehand, and the meeting becomes a confirmation.",
    mistakes: [
      "\"It's on the backlog\", which everyone understands as no.",
      "Adding it in small print to avoid the argument.",
    ],
    followUps: ["The CEO supports sales. What do you do?", "How do you say this to a customer?"],
    tags: ["roadmap", "stakeholders"],
    sources: [from("judgment/Defending-a-Roadmap-Tradeoff")],
  }),
  sense({
    id: "pm-q-real-alternatives",
    category: "Strategy",
    title: "What would customers use if you did not exist?",
    difficulty: "Medium",
    q: "You run a project tool for small construction firms. Your team keeps comparing it with two well-known project tools. How do you find out who you really compete with, and how might that change your product?",
    hint: "Ask recent customers what they used the week before they bought, and lost ones what they use now.",
    answer:
      "I would speak to ten recent customers and ten who tried us and left, and ask what they did before and what they do now. I would not ask \"who else did you look at?\", because many compared nothing.\n\nSuppose most say a messaging group and a paper notebook. Then our real rival is a habit that costs nothing and needs no training. That changes a lot:\n- Setup must take minutes, not days.\n- Photos and voice notes matter more than charts.\n- It should send updates into the messaging group instead of trying to replace it.\n- Our message is \"never lose a site photo again\", not \"better than tool X\".",
    detail:
      "**Doing nothing is a competitor**\n\nIn many markets the usual alternative is to carry on as before. Look at lost deals: how many chose another product, and how many chose nothing? If it is mostly nothing, new features copied from rivals will not help.\n\n**How it affects price**\n\nPeople compare your price with their alternative. Against free messages, you must show the cost of the current way: lost photos, repeated visits, disputes over what was agreed.\n\n**Well-known rivals still matter**\n\nLarger firms may well compare you with them. Different customers can have different alternatives, which is a reason to decide which customers you want.",
    mistakes: [
      "Taking the list of competitors from your own sales deck.",
      "Copying the features of tools your customers have never used.",
    ],
    followUps: ["How do you interview someone who left?", "Large firms want charts. Do you build them?"],
    tags: ["competition", "positioning", "strategy"],
    sources: [from("judgment/Reading-Market-Signals")],
  }),
  sense({
    id: "pm-q-competitor-claim",
    category: "Strategy",
    title: "Is the competitor's announcement real?",
    difficulty: "Medium",
    q: "A competitor announces an \"AI assistant that automates everything your customers do\". Your sales team is worried and your CEO wants a response. How do you check what is real before changing any plans?",
    hint: "Look for what costs them money: people, prices, documentation, customers using it.",
    answer:
      "I would spend two or three days looking for evidence:\n- Can anyone use it? Try it, or ask a customer who has it.\n- Is there documentation, a price and a release date, or only a video?\n- Are they hiring for it, and have they moved people to it?\n- Do customers mention it? Ask five of ours who also use them.\n\nThen I tell the CEO which of three it is: available and good, available and limited, or only announced. For the last two, we do not change the roadmap. We give sales a short, honest answer and I check again in a month. If it is real and good, I ask which customers would leave because of it, and plan for those.",
    detail:
      "**Announcements are cheap**\n\nCompanies announce to test interest, to please investors, or to delay a rival's customers. Money and people are harder to fake.\n\n**What sales needs today**\n\nOne paragraph they can use: what the rival has actually released, what we do well, and a question to ask customers: \"Which task would you want automated first?\" Never let sales claim something about a rival that you have not confirmed.\n\n**The cost of reacting**\n\nIf you change direction with every announcement, competitors decide your roadmap. Being slightly late to something real usually costs less than building something nobody needed.",
    mistakes: [
      "Starting to build a copy the same week.",
      "Dismissing it without trying it.",
    ],
    followUps: ["Two customers say they are leaving because of it. What now?", "How do you find out if you cannot get access?"],
    tags: ["competition", "evidence", "strategy"],
    sources: [from("judgment/Separating-a-Funded-Move-From-a-Narrated-One")],
  }),
  sense({
    id: "pm-q-who-decides",
    category: "Leadership",
    title: "Two leads both believe the decision is theirs",
    difficulty: "Medium",
    q: "The engineering lead wants to remove an animated screen because it slows the app. The design lead wants to keep it because users love it. Each says it is their call. Nothing is written down about who decides. How do you move this forward?",
    hint: "Separate two questions: who decides, and what is the right answer. Settle the first one first.",
    answer:
      "I would bring the two together for half an hour and agree how we will decide before discussing what.\n\n\"This affects users, speed and our launch date, so I suggest I make the call after hearing both of you, by Thursday. Is there any reason that would not work?\" If either objects, we ask our shared manager who decides, not what to decide.\n\nThen we agree what would settle it: how much slower is the screen on a cheap phone, and do people who see it do anything differently? Often a third option appears, such as a lighter animation.\n\nAfterwards I write down the decision, the reason, and who decides this kind of question next time.",
    detail:
      "**Why the order matters**\n\nIf you argue about the screen first, whoever loses will question whether you had the right to decide. Agreeing on the method beforehand makes the result easier to accept.\n\n**Turn opinions into something you can check**\n\n\"Users love it\" and \"it's slow\" can both be true. Ask each lead what evidence would change their mind. If nothing would, the disagreement is about principle, and a person has to decide.\n\n**Escalate properly**\n\nGo together, with one page: the question, both views, what is at stake, and your recommendation. Going alone turns a disagreement into a dispute.",
    mistakes: [
      "Looking for a compromise that nobody wants, to keep the peace.",
      "Going to a manager before the two leads have talked.",
    ],
    followUps: ["The design lead still disagrees afterwards. What do you do?", "What if you are one of the people who disagree?"],
    tags: ["decision making", "conflict", "leadership"],
    sources: [from("judgment/Who-Actually-Owns-This-Decision")],
  }),
  sense({
    id: "pm-q-fix-without-feature",
    category: "Judgment",
    title: "Solve it without building anything",
    difficulty: "Medium",
    q: "A fitness app's customers often complain that they were charged after a free trial they had forgotten. The team proposes a new \"manage my trial\" screen. What could you do without building a feature, and how would you choose?",
    hint: "Look at the policy, the message, the price and the support process before the software.",
    answer:
      "Options that need little or no building:\n- Message: an email three days before the charge, with a cancel link. Most tools for email can do this already.\n- Policy: automatic refund if someone complains within seven days and has not used the app.\n- Sign-up text: state the date and the amount plainly.\n- Offer: a trial that needs no card.\n\nI would start with the email and the clearer text this week, because the cause is that people forget. A new screen only helps those who remember to look for it.\n\nI would measure complaints and refund requests per 1,000 trials, and watch paid conversion as well. It will probably fall a little, and I would accept that.",
    detail:
      "**Being honest about the trade**\n\nSome income today comes from people who forgot. A reminder removes it. It is income that produces complaints, disputed charges and bad reviews, so losing it is reasonable. Tell finance before they discover it in the numbers.\n\n**When a feature is the right answer**\n\nIf people try to cancel and cannot find how, that is a real gap in the product and a screen is right. Read thirty complaints to find out which it is.\n\n**Why this question is asked**\n\nPMs are surrounded by people who build, so every problem starts to look like a feature. Changes to price, policy, wording and process are often faster, cheaper and easier to undo.",
    mistakes: [
      "Improving the proposed screen without asking whether it is needed.",
      "Hiding the likely fall in paid conversion.",
    ],
    followUps: ["Conversion falls 12%. Do you keep the reminder?", "Which option would you test, and which would you simply do?"],
    tags: ["problem solving", "pricing", "policy"],
    sources: [from("behavioral/Not-Every-Fix-Is-a-Feature")],
  }),
  design({
    id: "pm-q-alarm-clock-blind",
    category: "Accessibility",
    title: "Design an alarm clock for a blind person",
    difficulty: "Medium",
    q: "Design an alarm clock for someone who is blind. Start with what you would want to know, then describe the product and how you would check that it works.",
    hint: "Waking up is the easy part. Think about setting the time, checking that it is set, and doing it all half asleep.",
    answer:
      "First I would ask: is the person fully blind or partly sighted, and since when? What do they use now? Many use a phone with a screen reader. So why would they want a separate clock? Perhaps to keep the phone out of the bedroom, or because touch screens are awkward when half asleep.\n\nThe needs I would design for:\n1. Set the alarm and be certain it is right.\n2. Check the time at night without waking a partner.\n3. Stop or snooze without searching.\n\nThe product: one large dial that clicks and speaks each time as it turns. One button for \"what time is it\", with a quiet vibration option. The whole top is the snooze button. A separate switch with a clear up or down position shows by touch whether the alarm is on.\n\nI would test it with blind users setting an alarm, unaided, in the dark.",
    detail:
      "**Why the switch matters most**\n\nThe worst failure is thinking the alarm is set when it is not. A sighted person glances at an icon. A switch you can feel gives the same certainty.\n\n**Choosing a first version**\n\nKeep the dial, the speech, the switch and the large button. Leave out the radio, app and several alarms until people ask.\n\n**Do not assume**\n\n- Many blind people do not read Braille, so it cannot be the only way.\n- People who are deaf and blind need vibration, for example under the pillow.\n- Design with blind people from the first sketch, not only in the final test.\n\n**Measuring success**\n\nThe share of alarms set correctly at the first attempt, the time it takes, and whether people still use it after a month.",
    mistakes: [
      "Adding a voice assistant and considering the job done.",
      "Forgetting to ask why a phone is not enough.",
    ],
    followUps: ["How would it change for someone who is deaf and blind?", "It must cost under ₹1,000. What do you remove?"],
    tags: ["design", "accessibility"],
    sources: [from("situational/AlarmClock-Design4Blind")],
  }),
  design({
    id: "pm-q-vending-machine",
    category: "Design",
    title: "Redesign the vending machine",
    difficulty: "Medium",
    q: "Redesign the vending machine. Choose a place and a customer, find the biggest problem, and propose something clearly better.",
    hint: "A machine in a hospital at 3 am and one in a school serve different people. Choose before you design.",
    answer:
      "I choose hospitals at night. The users are nurses and visiting families, when the canteen is closed.\n\nTheir problems: only sweets and crisps, no idea what is left before walking there, and nobody to help if it takes the money and gives nothing. The biggest is that there is no real meal.\n\nMy proposal: a chilled machine with fresh meals from a local kitchen, filled every evening. A code on each ward shows what is available and lets people reserve. If an item does not drop, the payment is returned automatically. Late in the night, prices fall to reduce waste.\n\nI would test with one ordinary fridge in one hospital for a month, filled by hand, and measure meals sold a night, waste, and how many staff return each week.",
    detail:
      "**Why narrowing down helps**\n\n\"A smart machine with a big screen and AI\" serves nobody in particular. Once you choose the night nurse, the features choose themselves.\n\n**Remember who pays**\n\n- The user wants a decent meal.\n- The operator wants few visits and little waste. Fresh food makes both harder.\n- The hospital owns the space and may want healthier food.\n\nIf 30 meals sell at ₹150 with ₹90 of food cost, that leaves ₹1,800 a night before waste, filling and rent. Ten unsold meals cost ₹900, which is half of it. So predicting demand matters more than the screen.\n\n**If the interviewer wants something bolder**\n\nThe same fridge could hold medicines for discharged patients or supplies for the wards. Offer it as a next step, after the first need is proven.",
    mistakes: [
      "Listing technology before choosing a customer.",
      "Ignoring the person who has to refill it.",
    ],
    followUps: ["Waste is 35%. What do you change?", "How would a school version differ?"],
    tags: ["design", "unit economics"],
    sources: [from("systems-thinking/ProductDesign-VendingMachine")],
  }),
  sense({
    id: "pm-q-ai-pilots",
    category: "AI",
    title: "Six AI pilots, all reported as green",
    difficulty: "Medium",
    q: "You take over six AI pilots. Every status report is green. How do you find out which ones really work, and how do you stop the ones that don't?",
    hint: "Green usually means the work is on schedule. Ask what people outside the project team do with it.",
    answer:
      "I would ask the same four questions of each:\n1. Who used it last week, not counting the project team?\n2. What did they do before, and what is measurably better now?\n3. If we switched it off tomorrow, who would complain?\n4. What does it cost each month, including people checking its output?\n\nThen I sort them: prove and expand, one more test with a date, or stop.\n\nTo stop one, I agree the bar before showing the results: \"At least 50 weekly users outside the team by the end of the month, or we stop.\" Then the bar makes the decision. I thank the team, write down what we learned, and move people to a pilot that works.",
    detail:
      "**Switching off as a test**\n\nIf nobody would notice, you can pause it for a week and see. Warn people beforehand, and do not do this to anything that customers or safety depend on.\n\n**Why pilots refuse to end**\n\nEveryone has invested time, a senior person announced it, and nobody wants to be the one who failed. Describing a stop as \"we learned this for a small price\" helps, but only if it is true, so set limits on time and money from the start.\n\n**Be fair to slow starters**\n\nA pilot with 12 users who depend on it daily may be worth more than one with 300 who tried it once. Look at who comes back, not only at how many.",
    mistakes: [
      "Trusting the status colours, or the number of demos given.",
      "Setting the bar after seeing the figures.",
    ],
    followUps: ["The CEO announced one of the failing pilots in public. What do you do?", "One is accurate but nobody uses it. Why might that be?"],
    tags: ["ai", "portfolio", "decision making"],
    sources: [from("ai/Kill-the-Zombie-Pilot")],
  }),
  sense({
    id: "pm-q-ai-summary-check",
    category: "AI",
    title: "The AI says customers want automation. Do they?",
    difficulty: "Medium",
    q: "An AI tool summarises 20 customer interviews: \"Customers want more automation in approvals.\" Everybody likes the conclusion. How do you check it before it shapes the roadmap?",
    hint: "Can you trace the sentence back to named people and what they actually said?",
    answer:
      "I would trace it back. For the claim, list which customers said it and the exact words. Then I read those parts in the original transcripts, with the sentences around them.\n\nI look for three things:\n- How many said it: 14 of 20, or 3 who spoke a lot?\n- What they meant: \"approvals take too long\" is not the same as \"automate them\". Perhaps they want fewer approvals.\n- Who disagreed: summaries tend to drop the exceptions.\n\nI would also read three full interviews myself, chosen at random. If the theme holds, I rewrite it in the customers' words: \"9 of 20 said approvals delay their work. 2 asked for automation.\" That leads to a different roadmap.",
    detail:
      "**Why a smooth summary is risky**\n\nIt sounds equally confident whether it rests on one comment or fifteen. And because it agrees with what the team already wanted, nobody questions it.\n\n**If you cannot find the quotes**\n\nTreat the theme as unsupported. Say so, and go back to the interviews. \"Close to what they said\" is how a team's own idea becomes a customer need.\n\n**Using the tool well**\n\nAsk it for quotes with the customer's name beside each theme, and for evidence against the theme. Then check a sample. It is good at finding passages quickly. Deciding what they mean is still your job.",
    mistakes: [
      "Asking the same tool whether its summary is correct and stopping there.",
      "Rejecting the summary entirely, when checking takes an hour.",
    ],
    followUps: ["Only 3 of 20 said it, but they are your largest customers. What now?", "How would you run the next 20 interviews?"],
    tags: ["ai", "user research", "evidence"],
    sources: [from("ai/Which-Customer-Said-This")],
  }),
  sizing({
    id: "pm-gs-tiffin-software",
    category: "Market Sizing",
    title: "Size the market for tiffin service software",
    difficulty: "Medium",
    q: "Estimate the yearly market in India for simple software that helps tiffin (home-style meal delivery) businesses manage subscriptions and deliveries. Work from the bottom up, and give a range.",
    hint: "Customers eating tiffin meals ÷ customers per business = number of businesses. Then: how many would pay, and how much?",
    answer:
      "Every input is my assumption, so I say it aloud:\n- People in cities and large towns: about 40 crore\n- Share who are working adults or students living away from family: 10%, so 4 crore\n- Share of them using a tiffin service: 5%, so 20 lakh customers\n- Customers per business: 40, so 50,000 businesses\n- Large enough to need software, with over 50 customers: 30%, so 15,000\n- Price: ₹500 a month, ₹6,000 a year\n\nMarket: 15,000 × ₹6,000 = ₹9 crore a year.\n\nMy range is about ₹3 crore to ₹27 crore. The input I trust least is the 5% who use a tiffin service.",
    detail:
      "**Where the range comes from**\n\nIf 5% were really 2.5% and the price ₹350, the result is 7,500 × ₹4,200 = about ₹3 crore. If it were 10% and ₹750, it is 30,000 × ₹9,000 = ₹27 crore.\n\n**What this is and is not**\n\n₹9 crore is what the market would be if every suitable business paid. A new product might win 5 to 10% in a few years, so ₹45 to 90 lakh. On its own that is a small business, and saying so is the useful conclusion.\n\n**How to improve the weakest input**\n\nCount the tiffin services listed in one area of one city, call twenty and ask how many customers they have. An afternoon of work replaces two guesses.\n\n**What would make it larger**\n\nTaking a small share of each payment instead of a fixed fee, or serving canteens and small caterers as well.",
    mistakes: [
      "Starting from a published \"food delivery market\" and taking 1% of it.",
      "Giving one exact figure without naming the weakest assumption.",
    ],
    followUps: ["Would you build this business?", "How would charging 1% of each payment change the size?"],
    tags: ["market sizing", "estimation"],
    sources: [from("method/Sizing-a-Market-You-Can-Defend")],
  }),

  // =================================================================== HARD
  metrics({
    id: "pm-q-adoption-up-retention-down",
    category: "Retention",
    title: "More people try the feature, fewer keep using it",
    difficulty: "Hard",
    q: "Your notes app added voice notes. The number of people trying it each week rose from 10,000 to 25,000. The share still using it four weeks later fell from 40% to 22%. Both figures are correct. Is the feature getting worse? What do you do?",
    hint: "Work out how many people are kept in each case. Then ask who the extra 15,000 are.",
    answer:
      "Before: 10,000 × 40% = 4,000 people kept from each week's group. Now: 25,000 × 22% = 5,500. More people are kept, so the feature may be no worse at all.\n\nThe likely reason is that the first users looked for it, and the new ones were pushed to it, by a banner for example. If the original kind of user still stays at 40%, those are 4,000 of the 5,500. The other 15,000 people add 1,500, which is only 10%.\n\nSo I would split retention by how people found the feature. If the original group still holds at 40%, the product is fine and the promotion is reaching the wrong people. If that group fell too, something about the feature or its quality changed, and that is urgent.",
    detail:
      "**What to do in each case**\n\n- Wrong audience: show the prompt when it makes sense, such as when someone is typing while walking, and not to everybody.\n- Right audience, poor start: watch new users make their first voice note. If they cannot find it later, that is something to fix.\n- The original users are leaving: look at recent releases, transcription errors and speed.\n\n**The hidden cost of a pushy prompt**\n\n13,500 of the 15,000 tried it and left. Some may ignore the next suggestion as well. Check whether the banner reduced use of the rest of the app.\n\n**What to report**\n\nPeople still using voice notes after four weeks, as a count, with retention split by source. Neither rate alone tells the story.",
    mistakes: [
      "Announcing that the feature is failing because a percentage fell.",
      "Celebrating the growth and ignoring that nine in ten of the extra users leave.",
    ],
    followUps: ["You cannot tell how people found it. What do you use instead?", "Should the banner be switched off?"],
    tags: ["retention", "segmentation", "metrics"],
    sources: [from("judgment/One-Signal-Up-Another-Down")],
  }),
  metrics({
    id: "pm-q-growth-harms-users",
    category: "Engagement",
    title: "The change raises engagement 15% and may hurt people",
    difficulty: "Hard",
    q: "In a mobile game, a \"your streak ends in 1 hour\" alert raises daily use by 15%. You also see that a small group, about 2% of players, now play after midnight most nights, and complaints about \"feeling forced\" have doubled. Do you launch it?",
    hint: "An average gain can hide serious harm to a few. Can you keep the benefit for most people without it?",
    answer:
      "Not in this form. The 15% is an average. For 2% of players the change seems to cause harm, and complaints doubling suggests that more people feel it than that figure shows.\n\nBefore deciding, I would find out who those players are. If many could be under 18, I stop the alert for them immediately.\n\nThen I would test a gentler version: no alerts after 9 pm, one free missed day a week, and an easy way to switch streaks off. I would launch that if daily use still rises and late-night play returns to where it was before.\n\nI expect a smaller gain than 15%. I would tell leadership that the difference came from pressure and not from people enjoying the game more.",
    detail:
      "**Add a measure that can say no**\n\nFor any engagement goal, choose a limit in advance: share of players active after midnight, people who switch off all notifications, complaints per 1,000 players. If a limit is crossed, the change does not launch, however good the main number is.\n\n**The business argument**\n\nPeople who feel forced leave, disable notifications, and write reviews. The test ran for a few weeks, and that cost arrives later. Look at whether the 2% stop playing after two or three months.\n\n**But do not rest only on the business argument**\n\nIf the harm were profitable, it would still be harm. Say plainly where your line is. Interviewers ask this question to see whether you have one.",
    mistakes: [
      "Launching because 98% of players are fine.",
      "Rejecting it without trying to keep what works.",
    ],
    followUps: ["Your manager says a competitor already does this. What do you answer?", "How would you identify compulsive use?"],
    tags: ["ethics", "guardrail metrics", "engagement"],
    sources: [from("judgment/When-Growth-Could-Harm-Customers")],
  }),
  metrics({
    id: "pm-q-ai-value-for-cfo",
    category: "Monetization",
    title: "People love the AI feature. The CFO asks what it earns.",
    difficulty: "Hard",
    q: "An AI writing helper in your ₹1,000-a-month product is used by 30% of 20,000 customers. It costs ₹12 lakh a month to run. Usage is rising. The CFO asks what it is worth. How do you answer?",
    hint: "Find the cost for each user, then say which revenue would be lost without it, and how you would prove that.",
    answer:
      "The cost is ₹12 lakh ÷ 6,000 users = ₹200 a user each month, or 20% of what they pay. That needs a reason, and usage is not one.\n\nThere are three ways it could pay: people stay longer, people upgrade, or we spend less on support. The most likely is staying longer. To cover ₹12 lakh, it must keep 1,200 customers paying each month who would otherwise have left, which is 20% of its users.\n\nI cannot prove that by comparing users with non-users, because keen customers use everything. I would hide it from a random 10% of new customers for three months and compare how many stay.\n\nTo the CFO: \"I don't know yet. Here is what it must achieve, how I will find out, and the date. Meanwhile I will reduce the cost.\"",
    detail:
      "**Reducing the cost while you wait**\n\n- Look at who uses the most. A few customers may account for much of the bill.\n- Use a cheaper model for simple tasks, and measure quality.\n- Set a fair monthly limit, with more included in a higher plan.\n\n**Charging for it is a test as well**\n\nOffer it as a ₹300 add-on to some new customers. To cover the cost you need ₹12 lakh ÷ ₹300 = 4,000 buyers, or 20% of all customers. If only 5% buy it, that tells you more than a survey could.\n\n**If the answer is no**\n\nBe ready to say it: limit the feature, charge for it, or remove it. A PM who will say so is trusted with the next idea.",
    mistakes: [
      "Answering with usage and satisfaction scores.",
      "Claiming that all revenue from its users is thanks to the feature.",
    ],
    followUps: ["The test shows 3% better retention. Is that enough?", "Rivals include it for free. Does that change your answer?"],
    tags: ["ai", "business value", "experimentation"],
    sources: [from("ai/The-Lever-the-CFO-Can-See")],
  }),
  sense({
    id: "pm-q-one-deal-one-feature",
    category: "Judgment",
    title: "\"Build this and we win the deal\"",
    difficulty: "Hard",
    q: "A salesperson says a ₹60 lakh a year deal depends on one feature. The team needs two months for it, which delays work that all your customers are waiting for. Your total yearly revenue is ₹6 crore. What do you do?",
    hint: "Check whether the deal really depends on it, whether others want it, and what the delay costs.",
    answer:
      "₹60 lakh is 10% of our revenue, so I take it seriously and check it quickly.\n\n1. Join a call with the customer. What do they need it for? Is it the last obstacle, or the first of several? Would they sign now, with a delivery date in the contract?\n2. Would others use it? I look at past requests and lost deals. If five more customers want it, it belongs on the roadmap anyway.\n3. What does the delay cost, and is there a smaller version or a workaround that takes two weeks?\n\nI build it if they sign first and others would use it. I decline if only they would, because we would maintain it for years. In between, I offer the smaller version. Whatever I decide, sales hears it from me, with the reasons.",
    detail:
      "**The cost after launch**\n\nTwo months is the building. Then come testing, support, documentation, and working around it in every later change. A rough guess of a fifth of the building effort each year is a fair starting point to discuss.\n\n**A signal or a single request?**\n\n- Signal: different customers describe the same problem in their own words.\n- Single request: one customer describes a particular screen, matching how their old tool worked.\n\n**The danger of saying yes often**\n\nA customer who makes up 10% of revenue already has a strong voice. Three such deals and the roadmap is written by whoever negotiates last. If the company chooses that way of working, it should charge for it as custom work.",
    mistakes: [
      "Refusing on principle without looking at the numbers.",
      "Agreeing to build before anything is signed.",
    ],
    followUps: ["They sign, then ask for a second feature. What now?", "The CEO already promised it. What do you do?"],
    tags: ["sales", "prioritisation", "negotiation"],
    sources: [from("situational/The-One-Deal-That-Needs-One-Feature")],
  }),
  sense({
    id: "pm-q-side-effects",
    category: "Trade-offs",
    title: "You make approvals instant. What gets worse?",
    difficulty: "Hard",
    q: "A marketplace checks every new seller by hand, which takes three days. You replace it with instant automatic approval. Seller sign-ups double. What might get worse elsewhere, what would you watch first, and how would you limit the damage?",
    hint: "The three days did more than waste time. What did they keep out, and who depended on that?",
    answer:
      "The wait kept out dishonest sellers and slowed the flow. Without it I expect:\n- For buyers: more fake items, late deliveries and refunds.\n- For support: more disputes, a few weeks later.\n- For good sellers: more competition and lower prices, so some may leave.\n- For payments: more fraud and withheld money.\n\nI would watch refunds and complaints per 100 orders from sellers less than 30 days old, compared with the same figure before the change. It moves earlier than ratings do.\n\nTo limit damage: approve instantly, but restrict what new sellers can do. At first, 20 orders a day, payment released after delivery, and manual checks for risky categories such as electronics. Limits rise as they deliver well.",
    detail:
      "**Moving the check, not removing it**\n\nThe old process judged sellers before there was any evidence. The new one lets them start small and judges them on what they do. Good sellers lose almost nothing, and dishonest ones cannot do much harm.\n\n**Watch the delay**\n\nSign-ups double on day one. Refunds rise in week three. Buyers stop returning in month three. If you review the change after two weeks, it looks like a complete success. Set the review for week six, and again after a quarter.\n\n**Decide the stopping point now**\n\nFor example, if refunds from new sellers go above twice the earlier rate for two weeks, manual checks return for that category. Agree it while everybody is calm.",
    mistakes: [
      "Listing side effects without choosing one to watch.",
      "Undoing the whole change at the first problem.",
    ],
    followUps: ["Refunds rise but total sales rise more. Is that acceptable?", "Which side effect would you not see in the data?"],
    tags: ["systems thinking", "marketplace", "trade-offs"],
    sources: [from("systems-thinking/One-Fix-Three-Side-Effects")],
  }),
  sense({
    id: "pm-q-funding-case",
    category: "Strategy",
    title: "Make the business case, then attack it",
    difficulty: "Hard",
    q: "You want ₹40 lakh to build self-service returns for an online shop. Support handles 10,000 return calls a month at ₹60 each. You expect 50% to move to self-service. Make the case, then name its weakest point.",
    hint: "Work out the yearly saving and the payback. Then change the 50% and see what is left.",
    answer:
      "Return calls cost 10,000 × ₹60 = ₹6 lakh a month. If half move, we save ₹3 lakh a month, ₹36 lakh a year. The ₹40 lakh is recovered in about 13 months.\n\nThe weakest point is the 50%. If only 25% move, the payback takes about 27 months. And if returning becomes easier, people may return more, which could cost more than we save.\n\nSo I would not ask for ₹40 lakh today. I would ask for ₹4 lakh to try a simple form for one product category for six weeks. If at least 40% use it and returns do not increase by more than 2%, I ask for the rest. I would also compare it with the cheapest option: improving the help page.",
    detail:
      "**Checking the figures**\n\n- 50%: ₹40 lakh ÷ ₹3 lakh = 13.3 months\n- 25%: ₹40 lakh ÷ ₹1.5 lakh = 26.7 months\n\n**Is ₹60 a call really saved?**\n\nOnly if support costs fall: fewer agency hours, or not hiring for the next busy season. If the team stays the same, the gain is shorter waiting for other customers. That is worthwhile, but it is a different case.\n\n**Why you should show the weakness yourself**\n\nSomeone will find it. If you raise it first with a plan to test it, they discuss the plan. If they raise it, they start to doubt your other figures as well.\n\n**Always include doing nothing**\n\nHere it costs ₹72 lakh a year in calls. Every option is compared with that.",
    mistakes: [
      "Presenting the best case as the expected one.",
      "Leaving out a cheap alternative and hoping nobody asks.",
    ],
    followUps: ["The trial reaches 32%. What do you recommend?", "Finance only funds projects that pay back within a year. What do you do?"],
    tags: ["business case", "payback", "experimentation"],
    sources: [from("judgment/The-Business-Case-Behind-The-Ask")],
  }),
  sense({
    id: "pm-q-ai-human-in-loop",
    category: "AI",
    title: "How much should the AI decide by itself?",
    difficulty: "Hard",
    q: "Your AI can answer refund requests. On 1,000 past cases it agreed with staff 94% of the time. Should it decide refunds by itself? Describe where you would draw the line and how you would move it.",
    hint: "94% is an average. Look at what the 6% cost, who they affect, and whether the mistake can be undone.",
    answer:
      "Not for everything. I would divide decisions by the harm a mistake causes and whether it can be undone.\n\n- Small refund, AI says yes: automatic. A mistake costs little.\n- AI says no: a person decides. Wrongly refusing a customer is worse than overpaying ₹200, and they may not complain, only leave.\n- Large amounts, repeated claims or an uncertain AI: a person decides, with the AI's suggestion and reasons in front of them.\n\nI would look at the 60 disagreements first. Sometimes the staff were wrong.\n\nTo move the line, I check a random sample of automatic decisions every week. If mistakes stay under an agreed limit for a month, I raise the amount. If they go over it, it drops back immediately. Customers can always ask for a person.",
    detail:
      "**Why the average misleads**\n\nIf 80% of cases are easy, 94% could mean 99% on the easy ones and 74% on the difficult ones: 0.8 × 99 + 0.2 × 74 = 94. Always look at accuracy by type of case.\n\n**A person in the loop is not automatically safe**\n\nSomebody approving 300 suggestions an hour soon stops reading them. Give people fewer cases, show the reasons, and include a few known wrong ones to check that they are paying attention.\n\n**Watch for people learning the rule**\n\nIf refunds under ₹500 are always approved, some will claim ₹499 every week. Limit how often one customer can be approved automatically.\n\n**Who agrees the line**\n\nSupport, finance and legal should, not only the product team, because they deal with the results.",
    mistakes: [
      "Treating 94% as good enough without asking about the 6%.",
      "Treating a wrong yes and a wrong no as equal.",
    ],
    followUps: ["Checking a sample shows it refuses one group of customers more often. What do you do?", "Staff agree with the AI 100% of the time. Good news?"],
    tags: ["ai", "risk", "human in the loop"],
    sources: [from("ai/How-Much-Should-the-AI-Decide")],
  }),
  gtm({
    id: "pm-q-adjacent-market",
    category: "Launch",
    title: "Should we expand into a new market?",
    difficulty: "Hard",
    q: "Your appointment booking tool has 4,000 salons as customers. Leadership wants to expand to small medical clinics, \"a market three times as large\". How do you decide, and what would make you say no despite the size?",
    hint: "Size says what is possible. Ask what clinics need that salons do not, and what your salons lose while you find out.",
    answer:
      "I would answer four questions.\n1. Is it the same problem? Clinics book appointments too, but they also need patient records, privacy rules, and perhaps insurance.\n2. Why would they choose us? What do they use now, and what makes them switch?\n3. Can we reach them? Salons may come through social media. Clinics may need sales visits.\n4. What does it cost our salon business? Is there still room to grow there?\n\nThe test: sell to 10 clinics with the current product and one person helping them by hand. If 6 or more still use it weekly after two months and pay, we continue.\n\nI would say no if clinics need a largely different product, if we cannot meet the rules on health data, or if salons are leaving us. Losing the market we have to chase a larger one is the worst result.",
    detail:
      "**\"Three times as large\" needs questions**\n\nThree times as many clinics, or three times the revenue? How many are small enough to want us, and are not already using clinic software? The part we can win may be smaller than the salon market.\n\n**Look for a nearer step**\n\nPhysiotherapists or dental hygienists might need most of what salons need and less of what hospitals need. A step next to what you do well teaches you about health customers at a lower risk.\n\n**Counting the cost at home**\n\nIf a third of the team moves to clinics, what is not built for 4,000 salons? Put the figure for lost salon growth beside the hoped-for clinic revenue.\n\n**Rules come first**\n\nTalk to legal about health data before the test, not after it. Even ten clinics means real patients.",
    mistakes: [
      "Deciding on market size alone.",
      "Building the clinic version before selling to a single clinic.",
    ],
    followUps: ["7 of 10 clinics stay, but each needs 5 hours of help a month. What now?", "How is this different from launching in a new country?"],
    tags: ["market entry", "go-to-market", "strategy"],
    sources: [from("situational/Should-We-Expand-Into-That-Market")],
  }),
];
