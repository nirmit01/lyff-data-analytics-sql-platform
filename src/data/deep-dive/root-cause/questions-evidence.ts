import { adapted, questionsFor } from "../helpers";
import type { Citation, DeepDiveItem } from "../types";

const q = questionsFor("DATA", "root-cause");

/**
 * Root cause questions that come with the evidence.
 *
 * The earlier set opens with "a metric dropped" and tests structure. These hand
 * over a small table and test whether the candidate can read it: which segment
 * moved, whether it is mix or rate, whether anything happened at all. Every
 * figure is invented for the exercise and the arithmetic is checked by hand.
 *
 * Most are our own writing and say so. Two take their scenario from a published
 * guide, which is linked.
 */

const OWN = adapted("Original exercise with invented figures, written for root cause practice.");

const ROCKETBLOCKS: Citation = {
  kind: "COMMON_INTERVIEW",
  name: "RocketBlocks",
  title: "Product execution interview guide",
  url: "https://www.rocketblocks.me/guide/pm/product-execution-interviews.php",
  evidence: "The guide works through a spike in ride cancellations. Figures and answer here are our own.",
};

const DS_BOOK: Citation = {
  kind: "COMMON_INTERVIEW",
  name: "Product Data Science Interview: The Bar to Get Hired",
  title: "Metrics and problem solving",
  url: "https://bookdown.org/madinterviewllc/Product-Data-Science-Interview-The-Bar-to-Get-Hired/metrics.html",
  evidence: "The chapter discusses a sudden engagement drop on a Q&A forum. Figures and answer here are our own.",
};

export const RCA_QUESTIONS_EVIDENCE: DeepDiveItem[] = [
  // ================================================================== EASY
  q({
    id: "rca-q-first-questions",
    category: "Method",
    title: "Sign-ups fell 15%: your first five questions",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "Your manager messages you: \"Sign-ups are down 15%. Find out why.\" You know nothing else. What are the first five questions you ask, and why in that order?",
    hint: "Before asking why it fell, ask what \"down\" means and whether the number can be trusted.",
    answer:
      "1. Down compared with what? Yesterday, last week and last year give different answers.\n2. Is the number right? Did tracking, a pipeline or the definition change?\n3. When did it start, and was it sudden or gradual? Sudden points to a release or an outage, gradual to the market or a slow decline in quality.\n4. Is it everywhere or in one place? Split by platform, country, channel, and new versus returning visitors.\n5. Did we change anything around that date? Releases, campaigns, prices, forms.\n\nThe order goes from cheapest to most expensive. The first two can end the investigation in minutes.",
    detail:
      "**Why the order matters**\n\nMany reported drops are a comparison problem or a tracking problem. Checking those first stops you explaining something that never happened.\n\n**What each answer rules out**\n\n- A sudden start on one date removes most market explanations.\n- A drop on one platform removes most company-wide explanations.\n- No drop in visits, only in completed sign-ups, moves you from marketing to the form itself.\n\n**How to say it in an interview**\n\nState the order and the reason for it in one sentence, then ask the first question and wait. Reciting all five without listening to the answers looks like a memorised list.",
    mistakes: [
      "Listing possible causes before confirming the drop is real.",
      "Asking for every breakdown at once instead of the one most likely to split the problem.",
    ],
    followUps: ["The drop is only on Android. What do you ask next?", "What if nobody knows when it started?"],
    tags: ["root cause", "clarifying questions"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-tracking-bug",
    category: "Method",
    title: "Purchases fell 30% but the bank says otherwise",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "Your analytics tool shows purchases down 30% since Tuesday. The payment provider's report shows the same number of successful payments as last week. App version 5.2 was released on Tuesday. What happened, and how do you confirm it?",
    hint: "Two systems count the same thing. Which of them is closer to the money?",
    answer:
      "Sales did not fall. The purchase event stopped being recorded for some users, most likely in version 5.2.\n\nTo confirm it, I would split purchase events by app version. If I am right, older versions still record as before and 5.2 records few or none. Then I would match order IDs from the payment report against the events for one day: the missing ones should nearly all be on 5.2.\n\nI would tell the team today that revenue is fine and the dashboard is not, ask for the event to be fixed, and mark the affected dates so nobody uses them later.",
    detail:
      "**Which source to trust**\n\nPayment records exist because money moved. Analytics events exist because a line of code ran on someone's phone. When they disagree, start by doubting the events.\n\n**Can the gap be repaired?**\n\nUsually yes. Order records can be loaded back in for the affected dates. If they cannot, exclude the period from comparisons and label it on the chart.\n\n**The lasting fix**\n\nAdd a daily check that compares recorded purchases with payments and alerts when they differ by more than a couple of per cent. That would have caught this on Tuesday.",
    mistakes: [
      "Proposing promotions to recover sales that were never lost.",
      "Declaring it a tracking bug without checking by app version.",
    ],
    followUps: ["What if payments were down 5% as well?", "Who needs to know, and what do you tell them?"],
    tags: ["root cause", "data quality", "tracking"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-weekday-comparison",
    category: "Orders",
    title: "Orders fell 22% since yesterday",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "An alert says orders fell 22% in one day:\n\n- Sunday: 10,000 orders\n- Monday: 7,800 orders\n- Previous Monday: 7,700 orders\n\nWhat do you tell the team?",
    hint: "Which of the other two days is the fair comparison for a Monday?",
    answer:
      "Nothing is wrong. Mondays are normally quieter than Sundays. Against the previous Monday, orders are up 100, about 1.3%.\n\nThe alert is the thing to fix. It should compare each day with the same weekday in recent weeks, not with the day before.",
    detail:
      "**The arithmetic**\n\n- Against Sunday: (7,800 − 10,000) ÷ 10,000 = −22%\n- Against last Monday: (7,800 − 7,700) ÷ 7,700 = +1.3%\n\n**A better alert**\n\nCompare with the average of the last four same weekdays, and alert only when the gap is larger than the usual week-to-week variation. One earlier Monday is a thin baseline: if that day was itself unusual, the comparison misleads.\n\n**Other calendar effects to know**\n\nPaydays, public holidays, festivals that move between months, and months with five weekends all create changes that are not problems.",
    mistakes: [
      "Investigating causes before choosing a fair comparison.",
      "Trusting a single previous Monday without checking a few more.",
    ],
    followUps: ["How would you set the alert threshold?", "How do you compare a festival week?"],
    tags: ["root cause", "seasonality", "alerts"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-platform-table",
    category: "Orders",
    title: "Find the segment behind the drop",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "Weekly orders fell from 10,000 to 9,050:\n\n- Android: 6,000 to 5,950\n- iOS: 3,000 to 2,100\n- Web: 1,000 to 1,000\n\nWhere is the problem, how much of the drop does it explain, and what do you look at next?",
    hint: "Work out each platform's change in orders, then divide by the total change.",
    answer:
      "The total drop is 950 orders. iOS lost 900 of them, about 95%. Android lost 50 and web did not move.\n\nSo this is an iOS problem. A cause that affects everyone, such as prices, stock or a competitor, would have shown on Android too.\n\nNext I would look at iOS by app version and by step in the order journey, and ask what was released or changed on iOS that week.",
    detail:
      "**Why share of the drop matters**\n\niOS fell 30% within itself, which sounds dramatic, but a tiny segment can fall 80% and explain nothing. Always work out how much of the total change a segment accounts for.\n\n**What the flat segments tell you**\n\nAndroid and web holding steady is evidence too. It removes shared causes in one step: catalogue, pricing, delivery, demand.\n\n**Likely iOS causes, most checkable first**\n\n- A bad app release. Compare versions.\n- A payment method that broke on iOS only.\n- A change in app store visibility, which would show as fewer new installs, not fewer orders per user.",
    mistakes: [
      "Saying \"iOS is down 30%\" without saying it explains nearly the whole drop.",
      "Ignoring what the unaffected platforms rule out.",
    ],
    followUps: ["iOS visits are unchanged. What does that tell you?", "What if every platform had fallen by 9.5%?"],
    tags: ["root cause", "segmentation"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-funnel-table",
    category: "Conversion",
    title: "Which step of the funnel broke?",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "Completed purchases fell from 3,200 to 2,400 a week:\n\n- Visits: 100,000 to 100,000\n- Viewed a product: 40,000 to 40,000\n- Added to cart: 8,000 to 8,000\n- Reached payment: 4,000 to 4,000\n- Paid: 3,200 to 2,400\n\nWhich step changed, and what are your first three checks?",
    hint: "Divide each step by the one before it, for both weeks.",
    answer:
      "Only the last step changed. Of the people who reached payment, 80% paid before and 60% pay now. Every earlier step is identical, so traffic, product pages and the cart are not the cause.\n\nMy first three checks:\n1. Payment success by method and bank. One failing provider could cause this on its own.\n2. What changed on the payment page: a release, a new fee, a new verification step.\n3. Whether people get an error or leave without trying. Errors point to a technical fault, leaving points to a surprise such as an added charge.",
    detail:
      "**The step rates**\n\n- Visit to product view: 40% both weeks\n- Product view to cart: 20% both weeks\n- Cart to payment: 50% both weeks\n- Payment to paid: 80%, now 60%\n\n**Why step rates beat overall conversion**\n\nOverall conversion went from 3.2% to 2.4%. That tells you something is wrong but not where. The step rates point straight at one page.\n\n**What it cost**\n\n800 purchases a week. Multiply by the average order value to give the team a sense of urgency.",
    mistakes: [
      "Suggesting marketing or product page fixes when those steps did not move.",
      "Quoting only the overall conversion rate.",
    ],
    followUps: ["How would the table look if a new delivery fee appeared in the cart?", "What if every step dipped slightly?"],
    tags: ["root cause", "funnel"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-revenue-drivers",
    category: "Revenue",
    title: "More visitors, less revenue",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "An online shop's month:\n\n- Visitors: 50,000 to 55,000\n- Conversion rate: 4% to 4%\n- Average order value: ₹800 to ₹640\n\nDid revenue rise or fall, by how much, and what would you investigate?",
    hint: "Revenue = visitors × conversion rate × average order value. Work out both months.",
    answer:
      "Revenue fell 12%. Before: 50,000 × 4% × ₹800 = ₹16,00,000. After: 55,000 × 4% × ₹640 = ₹14,08,000.\n\nOrders rose 10%, from 2,000 to 2,200, but each order is worth 20% less. So the question is why orders got smaller. There are three possible reasons: fewer items per order, cheaper items, or bigger discounts. I would split average order value into those three first.",
    detail:
      "**Checking the split**\n\nVisitors +10% and order value −20% combine as 1.10 × 0.80 = 0.88, which is the 12% fall.\n\n**Matching causes to evidence**\n\n- Bigger discounts: list prices unchanged, discount per order up.\n- Cheaper items: price per item down, items per order steady. Look for a campaign that pushed low-priced products.\n- Fewer items: items per order down. Look at a lower free-delivery threshold, which removes the reason to add one more item.\n\n**A useful extra split**\n\nCompare new and returning customers. If the extra visitors came from one campaign and buy small baskets, existing customers may not have changed at all.",
    mistakes: [
      "Seeing more visitors and assuming a good month.",
      "Adding the percentages (+10 − 20 = −10%) instead of multiplying them.",
    ],
    followUps: ["What order value would have kept revenue flat?", "When is a lower order value acceptable?"],
    tags: ["root cause", "revenue", "metric tree"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-average-outlier",
    category: "Operations",
    title: "Average support time tripled, the median did not move",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "Average time to resolve a support ticket went from 10 to 30 minutes this week. The median stayed at 10 minutes. There were 100 tickets. What probably happened, and is the team slower?",
    hint: "If a typical ticket still takes 10 minutes, where did the extra time come from?",
    answer:
      "The team is not slower. A typical ticket still takes 10 minutes. A few very long tickets pulled the average up.\n\n100 tickets at an average of 30 minutes is 3,000 minutes in total. If 98 took about 10 minutes, that is 980, so two tickets share about 2,020 minutes, roughly 17 hours each.\n\nI would look at those tickets individually. Either they were hard problems that needed help sooner, or someone forgot to close them.",
    detail:
      "**Average and median answer different questions**\n\nThe median describes a typical ticket. The average reflects the total time spent. When they separate, the shape of the data changed, not the usual case.\n\n**What to report**\n\nShow the median alongside a high percentile, such as the time within which 95% of tickets are resolved. The average on its own hides both the normal experience and the bad one.\n\n**Do not just delete the outliers**\n\nTwo customers waited a very long time. If the tickets were really open that long, they matter more than the average does. If they were simply left open by mistake, correct the data and add a reminder for stale tickets.",
    mistakes: [
      "Concluding that the whole team slowed down.",
      "Removing the long tickets without checking whether they were real.",
    ],
    followUps: ["What if the median had risen to 25 as well?", "Which measure would you set a target on?"],
    tags: ["root cause", "outliers", "median"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-timing-not-proof",
    category: "Method",
    title: "The redesign went live and sales fell the next day",
    difficulty: "Easy",
    sourceType: "ADAPTED_PRACTICE",
    q: "A new home page went live on Monday. On Tuesday sales fell 8%. A director says, \"The redesign did this. Roll it back.\" How do you find out whether they are right?",
    hint: "If the redesign is the cause, who should be affected and who should not?",
    answer:
      "The timing makes it a suspect, not the cause. I would test what must be true if the redesign is responsible:\n\n- People who saw the new home page buy less, and people who landed straight on a product page do not.\n- The fall begins at release time, not hours earlier.\n- An 8% fall is larger than the usual variation between Tuesdays.\n- Nothing else changed: a campaign ending, stock running out, a payment problem.\n\nIf the first two hold, I would support a rollback. If rolling back is quick and safe, doing it for half the visitors is the best test of all.",
    detail:
      "**Why the comparison group matters**\n\nVisitors who never saw the home page lived through the same Tuesday. If they also bought 8% less, the redesign cannot be the reason.\n\n**Weighing the rollback**\n\nWaiting has a cost if the director is right. So give a time limit: \"I can check this in two hours. If the home page visitors are the ones who dropped, we roll back.\" That respects the urgency without guessing.\n\n**For next time**\n\nRelease large changes to a small share of visitors first. Then this question answers itself.",
    mistakes: [
      "Refusing to consider a rollback until there is perfect proof.",
      "Accepting the explanation because the dates match.",
    ],
    followUps: ["Sales recover on Wednesday with no change. What now?", "What if every visitor sees the home page?"],
    tags: ["root cause", "causation"],
    sources: [OWN],
  }),

  // ================================================================ MEDIUM
  q({
    id: "rca-q-mix-shift-conversion",
    category: "Conversion",
    title: "Every platform improved, but the total got worse",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "Overall conversion fell from 3.5% to 2.86%:\n\n- Desktop: 50,000 visits at 5.0%, now 40,000 visits at 5.5%\n- Mobile: 50,000 visits at 2.0%, now 160,000 visits at 2.2%\n\nHow can the total fall when both rose? Is this bad news?",
    hint: "Count the purchases in each period, then look at what share of visits is mobile.",
    answer:
      "The mix changed. Mobile converts far less than desktop, and it went from 50% to 80% of visits. The overall rate moved towards the mobile rate even though both platforms improved. This is Simpson's paradox.\n\nIt is not bad news. Purchases went from 3,500 to 5,720, up 63%. I would report conversion by platform and keep the blended rate off the headline. Then I would ask where 110,000 extra mobile visits came from and what they cost, because that decides whether the growth is worth having.",
    detail:
      "**The arithmetic**\n\n- Before: 50,000 × 5% + 50,000 × 2% = 2,500 + 1,000 = 3,500 purchases on 100,000 visits, 3.5%\n- After: 40,000 × 5.5% + 160,000 × 2.2% = 2,200 + 3,520 = 5,720 purchases on 200,000 visits, 2.86%\n\n**A quick way to show it**\n\nApply the new rates to the old mix: 50% × 5.5% + 50% × 2.2% = 3.85%. With the mix held still, conversion rose. The whole fall comes from the change in mix.\n\n**What still deserves a look**\n\nDesktop visits dropped by 10,000. People may be moving to mobile, or a desktop channel may be weakening. The good headline should not hide that.",
    mistakes: [
      "Hunting for a fault in a funnel that improved everywhere.",
      "Saying \"Simpson's paradox\" without showing the change in mix.",
    ],
    followUps: ["What would you put on the dashboard instead?", "How would you check whether the mobile visits are profitable?"],
    tags: ["root cause", "simpson's paradox", "mix"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-margin-mix",
    category: "Revenue",
    title: "Sales up 50%, margin down six points",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "Sales grew from ₹10 lakh to ₹15 lakh, but gross margin fell from 28% to 22%:\n\n- Product A, 40% margin: ₹6 lakh to ₹6 lakh\n- Product B, 10% margin: ₹4 lakh to ₹9 lakh\n\nThe finance head wants to raise prices. What is your advice?",
    hint: "Did either product's own margin change? Work out the profit in rupees too.",
    answer:
      "Neither product's margin changed. All the growth came from B, which earns 10%, so the blend fell. Raising prices would treat a problem that is not there.\n\nIn rupees, gross profit rose from ₹2.8 lakh to ₹3.3 lakh. The business earned ₹50,000 more.\n\nMy advice: leave prices alone for now and ask two questions. Does B's growth use up money, space or people that A needs? And why has A not grown at all? A flat 40% margin product is the bigger concern.",
    detail:
      "**The arithmetic**\n\n- Before: 6 × 40% + 4 × 10% = 2.4 + 0.4 = ₹2.8 lakh, 28% of ₹10 lakh\n- After: 6 × 40% + 9 × 10% = 2.4 + 0.9 = ₹3.3 lakh, 22% of ₹15 lakh\n\n**When a falling blended margin is a real problem**\n\n- B's buyers would otherwise have bought A. Then B is replacing profit, not adding it.\n- B has extra costs below gross margin: delivery, returns, support. At 10% there is little room for them.\n\n**How to check the first one**\n\nLook at whether customers who used to buy A now buy B. A's sales are flat rather than falling, so there is no sign of it yet, but customer-level data would settle it.",
    mistakes: [
      "Reading a lower percentage as lower profit.",
      "Recommending a price rise without checking each product's own margin.",
    ],
    followUps: ["At what point should you stop pushing B?", "What would you show the finance head on one slide?"],
    tags: ["root cause", "margin", "mix"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-ride-cancellations",
    category: "Marketplace",
    title: "Ride cancellations jumped in one city",
    difficulty: "Medium",
    q: "At a ride-hailing app, cancellations in one city rose from 12% to 18% of bookings in a week. Other cities did not change. How do you find the cause?",
    hint: "Two different people can cancel a ride, and they do it for different reasons.",
    answer:
      "First I would split cancellations by who cancelled and when: rider or driver, before or after a driver was assigned.\n\n- Riders cancelling after a long wait means too few drivers nearby.\n- Drivers cancelling after seeing the trip means the trip is not worth it to them: a long pickup, a low fare or an unpopular destination.\n- Cancellations within seconds of booking suggest an app or pricing problem.\n\nOnly one city changed, so I would look for local causes: a transport strike, an event, a new competitor paying drivers more, a local change to fares or driver pay. Then I would map the rise by area and hour to see which fits.",
    detail:
      "**Follow one likely path**\n\nSuppose driver cancellations explain the rise, mostly on trips to the airport at night. Drivers cannot find a return fare, so they accept and then cancel. The fix is about that trip, for example paying for the empty return, not a city-wide bonus.\n\n**Cancellations feed themselves**\n\nEach cancelled ride makes the rider wait again, which causes more rider cancellations. So the first group to rise is usually the cause and the other one the consequence. Check which moved first.\n\n**Measuring the fix**\n\nTrack completed rides as a share of bookings, not only cancellations. Penalising drivers can cut cancellations while drivers simply stop accepting, and riders are no better off.",
    mistakes: [
      "Treating rider and driver cancellations as one number.",
      "Proposing penalties before knowing why drivers cancel.",
    ],
    followUps: ["Both rider and driver cancellations rose. Which came first?", "What would you do today, before the full answer?"],
    tags: ["root cause", "marketplace"],
    sources: [ROCKETBLOCKS],
  }),
  q({
    id: "rca-q-forum-replies",
    category: "Engagement",
    title: "People still post, but nobody replies",
    difficulty: "Medium",
    q: "On a question-and-answer forum, weekly engagement (posts + replies + likes) fell 10%. New posts are unchanged. Replies and likes fell, almost entirely on posts written by new members. What could explain it, and how would you test it?",
    hint: "If new members still post, what decides whether anyone sees their posts?",
    answer:
      "New members write as much as before, but fewer people respond to them. So the likely break is between writing a post and others seeing it.\n\nMy hypotheses, in the order I would test them:\n1. Visibility: a ranking or feed change shows new members' posts less. Check views per post by member age.\n2. Notifications: the people who usually answer are no longer alerted. Check notifications sent and opened.\n3. Quality: the new members ask different or weaker questions. Check topics and sample some posts.\n\nViews per post separates them. If views fell, it is visibility or notifications. If views held and replies fell, it is the content.",
    detail:
      "**Why the split helps**\n\nEngagement here is a sum of three things. Breaking it apart shows that one is steady, which rules out an outage or a general loss of interest.\n\n**Why it matters more than 10%**\n\nA new member whose first question goes unanswered is less likely to come back. So today's drop in replies can become a drop in posts later. I would watch second posts from new members as an early sign.\n\n**Confirming the cause**\n\nIf a ranking change is the suspect, show the old ranking to a random half of visitors for a few days and compare replies on new members' posts.",
    mistakes: [
      "Explaining the drop with seasonality, which would affect posts too.",
      "Fixing replies with bots or badges before knowing whether posts are being seen.",
    ],
    followUps: ["Views fell but only on mobile. What next?", "How would you define engagement better?"],
    tags: ["root cause", "engagement", "community"],
    sources: [DS_BOOK],
  }),
  q({
    id: "rca-q-email-opens",
    category: "Traffic",
    title: "Newsletter opens halved overnight",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "A newsletter goes to 100,000 people a week. Opens fell from 30,000 to 15,000:\n\n- Mail provider A, 60,000 people: 18,000 opens to 3,000\n- All other providers, 40,000 people: 12,000 opens to 12,000\n\nThe marketing team blames a weak subject line. Do you agree?",
    hint: "Would a dull subject line affect only the people who use one mail provider?",
    answer:
      "No. A weak subject line would lower opens everywhere. Here the other providers did not move at all: 30% before and 30% now. Provider A went from 30% to 5%.\n\nThe likely cause is that provider A now sends our mail to spam, or it changed how opens are recorded. I would send a test to our own accounts there and see where it lands, then check spam complaints, our sender authentication settings and any recent change to our sending address or list.\n\nClicks help separate the two. If clicks from A also collapsed, people are not seeing the mail. If clicks held, only the open tracking changed.",
    detail:
      "**Why it happens suddenly**\n\nMail providers judge the sender. Mailing an old or bought list, a jump in volume, or a new sending domain can push all mail from that sender into spam at once.\n\n**What to do**\n\n- Stop sending to people who have not opened anything in months.\n- Correct the authentication records if they are broken.\n- Resume with the most engaged readers first, and increase slowly.\n\n**A caution about opens**\n\nSome mail apps load images automatically or block them, so opens are only an estimate. Clicks and orders are safer measures of whether a newsletter works.",
    mistakes: [
      "Rewriting subject lines when only one provider changed.",
      "Resending to everyone, which can make spam filtering worse.",
    ],
    followUps: ["Clicks from provider A are unchanged. What does that mean?", "How would you have noticed on day one?"],
    tags: ["root cause", "email", "segmentation"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-payment-success",
    category: "Conversion",
    title: "Payment success fell from 92% to 86%",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "Payment success fell from 92% to 86%. One bank, Bank X, handles 30% of attempts. Its success rate is now 72%. Every other bank is still at 92%. Does Bank X explain the whole drop? What do you do in the next hour, and what after that?",
    hint: "Rebuild the overall rate as a weighted average of Bank X and everyone else.",
    answer:
      "Yes. 30% × 72% + 70% × 92% = 21.6% + 64.4% = 86%, exactly what we see.\n\nIn the next hour: confirm it with the failure codes, contact the payment provider and the bank, and show Bank X customers a message suggesting another way to pay. If we have a second payment route, send Bank X traffic through it.\n\nAfter that: set alerts on success rate by bank and method, and contact customers whose payments failed, because many still want to buy.",
    detail:
      "**Why the calculation is worth doing**\n\nFinding a bad segment is not the same as explaining the drop. If the sum had come to 89%, something else would still be wrong and you would need to keep looking.\n\n**Failure codes separate the causes**\n\n- Bank unavailable or timed out: the bank or the connection.\n- Authentication failed: a change in the verification step.\n- Insufficient funds: customers, and it would not jump for one bank alone.\n\n**The size of the loss**\n\nSix failed payments in every hundred attempts. Some customers retry and succeed, so count customers who never completed, not failed attempts.",
    mistakes: [
      "Stopping at \"Bank X is low\" without checking that it accounts for the full drop.",
      "Counting every failed attempt as a lost sale.",
    ],
    followUps: ["The calculation gave 89%, not 86%. What would you do?", "How would you decide when to hide a payment option?"],
    tags: ["root cause", "payments", "weighted average"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-return-rate",
    category: "Operations",
    title: "Returns rose from 8% to 11% at a clothing store",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "An online clothing store's return rate rose from 8% to 11%. A supplier added two months ago makes 20% of the orders and has a 23% return rate. The other 80% are still returned at 8%. The buying team wants to drop the supplier. What do you do first?",
    hint: "You know where the returns come from. You do not yet know why.",
    answer:
      "The supplier explains the whole rise: 20% × 23% + 80% × 8% = 4.6% + 6.4% = 11%.\n\nBut dropping them assumes they make bad clothes. I would look at the return reasons first.\n- \"Wrong size\" points to a size chart that does not match theirs, which we can fix this week.\n- \"Not as pictured\" points to our photos or descriptions.\n- \"Damaged\" or \"poor quality\" points to the supplier.\n\nI would also check whether it is every item or two or three styles, and whether their orders still make money after returns.",
    detail:
      "**Timing trap**\n\nReturns arrive days or weeks after the order. A new supplier's recent orders may not have been returned yet, so 23% could still rise. Compare orders of the same age.\n\n**Putting a cost on it**\n\nFor each group of products: sales kept after returns, minus return delivery, inspection and items that cannot be resold. A supplier with a 23% return rate can still be profitable, and one with 8% may not be.\n\n**A reasonable decision**\n\nCorrect the size chart, pause the worst styles, and review in a month with a clear target. Drop the supplier if quality is the main reason and does not improve.",
    mistakes: [
      "Moving from where the problem is to a decision, without finding out why.",
      "Comparing a new supplier's recent orders with older ones that have had time to come back.",
    ],
    followUps: ["80% of the reasons are left blank. What now?", "What return rate would make you drop them?"],
    tags: ["root cause", "returns", "e-commerce"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-satisfaction-survey",
    category: "Engagement",
    title: "Customer satisfaction dropped after the survey changed",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "Net Promoter Score fell from 40 to 25 this quarter. This quarter the survey was emailed to every customer. Before, it popped up in the app right after a purchase. Support tickets, repeat purchases and refunds have not changed. Has satisfaction fallen?",
    hint: "Who answered before, and who is answering now?",
    answer:
      "We cannot say it has. The old survey reached people who had just completed a purchase, who tend to be happy. The new one also reaches people who left or rarely buy. The score would fall even if nobody changed their mind.\n\nThe other signs, repeat purchases, refunds and tickets, are steady, which supports a survey effect.\n\nTo check, I would look at this quarter's answers only from recent buyers and compare those with the old score. Better still, run both versions side by side for a few weeks. Until then I would start a new trend line and not present it as a 15-point fall.",
    detail:
      "**What the score is**\n\nNet Promoter Score is the percentage of people answering 9 or 10 out of 10, minus the percentage answering 0 to 6. It depends heavily on who is asked, when, and how.\n\n**Even the recent buyers are not a perfect match**\n\nAn email days later is not the same as a pop-up at the moment of success. If recent buyers score 38 by email, most of the fall is the audience. If they score 27, either the timing matters or something is really wrong.\n\n**The new number is still useful**\n\nIt includes unhappy customers the old survey missed. Read their comments. The level is not comparable with last quarter, but the complaints are real.",
    mistakes: [
      "Presenting the fall as a real decline in satisfaction.",
      "Dismissing the new results completely because the method changed.",
    ],
    followUps: ["The CEO's bonus depends on this score. What do you say?", "How would you design the survey from scratch?"],
    tags: ["root cause", "survey", "sampling bias"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-acquisition-cost",
    category: "Growth",
    title: "Cost per new customer rose 40%",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "Advertising spend rose from ₹10 lakh to ₹16.8 lakh a month. New customers rose from 5,000 to 6,000, so cost per customer went from ₹200 to ₹280. The cost of a click stayed at ₹10. What happened, and what did the extra customers really cost?",
    hint: "Work out clicks and conversion for both months, then look only at the extra spend and the extra customers.",
    answer:
      "Clicks went from 100,000 to 168,000 at the same price, but conversion fell from 5% to about 3.6%. The extra money bought visitors who are less interested.\n\nThe extra ₹6.8 lakh brought 1,000 customers, so each extra customer cost ₹680, not ₹280. The average hides that.\n\nI would find where the extra spend went, such as a new audience or channel, and compare ₹680 with what a customer earns us. If they are worth less than that, I would pull back to roughly the old level.",
    detail:
      "**The arithmetic**\n\n- Before: ₹10,00,000 ÷ ₹10 = 100,000 clicks, 5,000 customers, 5%\n- After: ₹16,80,000 ÷ ₹10 = 168,000 clicks, 6,000 customers, 3.6%\n- Extra: 68,000 clicks, 1,000 customers, 1.5%\n\nThis assumes the original spend still performs as before. Check that by channel.\n\n**Average and marginal cost**\n\nThe average tells you how the whole budget is doing. The cost of the next customer tells you whether to spend more. Budget decisions need the second one.\n\n**Another explanation to rule out**\n\nIf every channel's conversion fell, not just the new ones, the landing page or the offer may have got worse, and cutting spend would not fix it.",
    mistakes: [
      "Judging the extra budget on the average cost of ₹280.",
      "Blaming advertising prices when the cost per click did not change.",
    ],
    followUps: ["Customers are worth ₹500 each. What budget would you suggest?", "How would you test a higher budget safely?"],
    tags: ["root cause", "marketing", "marginal cost"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-search-no-results",
    category: "Conversion",
    title: "Search stopped leading to orders",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "On a shopping site, the share of searches that lead to an order fell from 6% to 5.4%. Searches that return no results rose from 5% to 14%. Searches that do return results convert almost as well as before. What do you investigate?",
    hint: "Estimate conversion among searches that found something, then ask why more find nothing.",
    answer:
      "The rise in empty searches explains most of it. Among searches with results, conversion went from 6 ÷ 95 = 6.3% to 5.4 ÷ 86 = 6.3%. It has not changed.\n\nSo I would ask why more searches find nothing:\n1. Did products disappear from the search index? Search for items we know are in stock.\n2. Did the search itself change, for example no longer handling spelling mistakes?\n3. Did people start searching for things we do not sell?\n\nListing the most common empty searches usually answers it within minutes.",
    detail:
      "**Reading the list of empty searches**\n\n- Products we stock: the index is broken or out of date. Urgent, and quick to fix.\n- Misspellings and different words for the same thing: a matching problem.\n- Products we do not stock: demand we could meet, so pass it to the buying team.\n\n**Check the date**\n\nIf empty searches jumped on one day, look for a release or a failed catalogue update. A slow rise suggests changing demand or a shrinking range.\n\n**While it is being fixed**\n\nShow popular or related products in place of an empty page, and alert when the empty share passes about 7%.",
    mistakes: [
      "Redesigning the results page when searches with results convert as before.",
      "Reporting the empty search rate without reading what people typed.",
    ],
    followUps: ["The rise is only in one language. What do you suspect?", "Which team fixes each cause?"],
    tags: ["root cause", "search", "conversion"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-dashboards-disagree",
    category: "Method",
    title: "Two dashboards show different revenue",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "The sales dashboard says March revenue was ₹52 lakh. The finance dashboard says ₹47 lakh. The leadership meeting is tomorrow. How do you find the reason, and what do you present?",
    hint: "Both numbers may be right. List the ways two people could define \"revenue in March\".",
    answer:
      "I would compare definitions before data. The usual differences are: refunds and cancellations, tax, discounts, order date against payment or delivery date, time zone, and test orders.\n\nThen I would take one day and compare the two lists order by order. Orders in only one list, and orders with different amounts, show which rules differ. I would add up the effect of each until the ₹5 lakh is explained.\n\nTomorrow I would present one number, with its definition written next to it and one line explaining the gap. For leadership that is normally finance's figure.",
    detail:
      "**An example of a finished explanation**\n\nSales ₹52 lakh − refunds ₹3 lakh − tax ₹1.5 lakh − orders placed in March and paid in April ₹0.5 lakh = finance ₹47 lakh.\n\n**Why one day and not the whole month**\n\nA single day is small enough to check by eye, and most differences in rules show up in it. Month-end effects will not, so check the last day of the month as well.\n\n**Preventing it**\n\nAgree one definition for each metric, write it down, name an owner, and have both dashboards read from the same table. If sales needs its own version, give it a different name, such as \"booked orders\".",
    mistakes: [
      "Declaring one dashboard wrong before comparing definitions.",
      "Taking both numbers into the meeting without an explanation.",
    ],
    followUps: ["You can only explain ₹4 lakh by tomorrow. What do you present?", "Who should own the definition of revenue?"],
    tags: ["root cause", "metric definition", "reconciliation"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-warehouse-bottleneck",
    category: "Operations",
    title: "Orders are leaving the warehouse late",
    difficulty: "Medium",
    sourceType: "ADAPTED_PRACTICE",
    q: "A warehouse receives 1,000 orders an hour through a 10-hour shift:\n\n- Picking: 12 people, 100 orders an hour each\n- Packing: 9 people, 100 orders an hour each\n- Loading: handles 1,100 an hour\n\nLate dispatches have doubled. The manager wants to hire more pickers. What do you advise?",
    hint: "Work out the capacity of each stage and compare it with 1,000.",
    answer:
      "Do not hire pickers. Picking can do 1,200 an hour and loading 1,100. Packing can only do 900, so it is the bottleneck. 100 orders an hour pile up there, about 1,000 by the end of a shift.\n\nMove one or two pickers to packing. With one moved, picking does 1,100 and packing 1,000, which just matches demand. With two, both do 1,000 and 1,100. Either costs nothing and can be tried today.\n\nMore pickers would only make the pile in front of packing grow faster.",
    detail:
      "**Matching is not enough**\n\nAt exactly 1,000 against 1,000 there is no room for a sick day, a busy hour or a jammed printer. Any interruption creates a queue that never clears. Moving one person stops the pile growing. Clearing the pile that already exists needs overtime in packing, or the second person moved as well.\n\n**Check with your eyes**\n\nThe bottleneck is normally where work is piling up. Walk the floor and confirm that boxes are waiting before packing.\n\n**What changed?**\n\nLate dispatches doubled recently, so something moved. Perhaps orders rose from 900 to 1,000 an hour, a packer left, or a new packing step slowed everyone. That answer tells you whether the problem will return.",
    mistakes: [
      "Adding people to a stage that already has spare capacity.",
      "Assuming a stage that exactly matches demand will cope with a bad day.",
    ],
    followUps: ["Pickers need two weeks of training to pack. Now what?", "Demand rises to 1,200 an hour. Where is the next bottleneck?"],
    tags: ["root cause", "operations", "bottleneck"],
    sources: [OWN],
  }),

  // ================================================================== HARD
  q({
    id: "rca-q-test-win-no-lift",
    category: "Conversion",
    title: "The test won, but the launch changed nothing",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "An A/B test of a new checkout showed conversion up 5%, statistically significant. You launched it to everyone a month ago and overall conversion is flat. Give the possible reasons and say how you would tell them apart.",
    hint: "Either the test was too optimistic, the effect was real and faded, or something else is hiding it.",
    answer:
      "I would put the reasons in three groups.\n\n1. The test overstated the effect. It was stopped as soon as it looked good, or it was one winner among many tests, or the groups were not split evenly.\n2. The effect was real but is smaller now. It was novelty, or the test covered only some users, such as Android, so 5% of a part is far less than 5% of the whole.\n3. The effect is there but hidden. Traffic mix, prices or season pushed conversion down in the same month.\n\nThe cleanest way to separate them is a holdback: give 5 to 10% of users the old checkout again and compare them in the same month. If the new one still wins, it is group 3. If there is no difference, it is group 1 or 2, and I would go back to the original test.",
    detail:
      "**Why the holdback decides it**\n\nBefore and after compares two different months. A holdback compares two groups living through the same month, so season, mix and prices affect both equally.\n\n**Checks on the original test**\n\n- Was the split what you intended? A 50/50 test with 52/48 users on a large sample is a warning sign.\n- Was the length fixed in advance? Stopping at the first significant day makes false wins much more common.\n- How did the effect move by week? A lift that shrinks each week is novelty.\n- What share of all purchases could the test affect?\n\n**Even honest winners shrink**\n\nIf you only launch tests that look good, the ones you launch were lucky on average. So expect the real effect to be somewhat smaller than measured, and read the whole confidence interval, not only its middle.",
    mistakes: [
      "Judging the launch by comparing this month with last month.",
      "Concluding that testing does not work, instead of checking this test.",
    ],
    followUps: ["The holdback needs 8 weeks to be reliable. Do you wait?", "What would you change about how tests are run?"],
    tags: ["root cause", "a/b testing", "holdback"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-retention-mix-rate",
    category: "Retention",
    title: "Split a retention drop into its two causes",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "30-day retention fell from 30% to 24%:\n\n- Organic users: 50% of sign-ups at 36% retention, now 20% of sign-ups at 36%\n- Paid users: 50% of sign-ups at 24% retention, now 80% of sign-ups at 21%\n\nHow much of the six-point drop comes from the change in mix, and how much from users behaving differently? What would you recommend?",
    hint: "Keep the old retention rates, apply the new mix, and see how far that alone takes you.",
    answer:
      "New mix with the old rates: 20% × 36% + 80% × 24% = 26.4%. So the change in mix explains 30 − 26.4 = 3.6 points.\n\nThe remaining 2.4 points come from paid users retaining worse, 21% instead of 24%, across 80% of sign-ups.\n\nSo about 60% of the drop is who we are bringing in and 40% is that paid users are weaker. Organic users have not changed, so the product itself is probably fine. I would look at which paid campaigns grew and what they promise, and compare cost with value by campaign before spending more.",
    detail:
      "**Checking the totals**\n\n- Before: 50% × 36% + 50% × 24% = 18 + 12 = 30%\n- After: 20% × 36% + 80% × 21% = 7.2 + 16.8 = 24%\n- Mix 3.6 + behaviour 2.4 = 6 points\n\n**The order changes the split**\n\nChange the rates first and you get 50% × 36% + 50% × 21% = 28.5%, so 1.5 points for behaviour and 4.5 for mix. Both are valid. Say which order you used, or average the two. Either way, mix is the larger part.\n\n**Is the lower mix a problem?**\n\nNot by itself. If organic sign-ups stayed the same in number and paid ones were added on top, the business has more retained users than before. Check the counts. If organic sign-ups actually fell, that is a separate and more serious question.",
    mistakes: [
      "Asking the product team to fix retention when organic users did not change.",
      "Presenting the split as exact without saying it depends on the order.",
    ],
    followUps: ["Organic sign-ups halved in number. Does your answer change?", "How would you show this to someone who dislikes formulas?"],
    tags: ["root cause", "retention", "decomposition"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-two-changes",
    category: "Orders",
    title: "A price rise and a new checkout in the same week",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "In one week a company raised prices and launched a new checkout, but not everywhere. Change in orders by region:\n\n- North, price rise only: −10%\n- South, new checkout only: −3%\n- East, both: −12%\n- West, neither: −1%\n\nHow much did each change cost? Which would you reverse?",
    hint: "West shows what would have happened anyway. Subtract it from the others.",
    answer:
      "West fell 1% with no changes, so I take that as the background and subtract it.\n\n- Price rise: −10 − (−1) = −9 points\n- New checkout: −3 − (−1) = −2 points\n- Both: −12 − (−1) = −11 points, which equals −9 and −2 added together. The two do not make each other worse.\n\nThe price rise did most of the damage to orders, but that does not mean reversing it. Fewer orders at a higher price can still earn more. I would compare gross profit in North before and after. The checkout brings no benefit to weigh against its loss, so I would fix or reverse that first.",
    detail:
      "**When the price rise pays off**\n\nSay an item sold for ₹100 with ₹70 of cost, and the price rose 10%. Profit per order goes from ₹30 to ₹40. Losing 9% of orders gives 0.91 × 40 = 36.4 against 30, so profit rises 21%. With a different margin the answer could be the opposite, so use the real figures.\n\n**What this method assumes**\n\nThat the four regions would have moved alike without the changes. Check several earlier weeks. If they normally differ by 3 points, then a 2-point checkout effect could be noise, and I would say so.\n\n**What to request next**\n\nThe checkout effect by step and device, to see whether a fault explains the 2 points, and a longer period for price, because customers may leave gradually.",
    mistakes: [
      "Reading North's −10% as the price effect without subtracting the background.",
      "Reversing the price rise because of orders alone, without looking at profit.",
    ],
    followUps: ["East had fallen 20%. What would that mean?", "How sure are you about the 2 points?"],
    tags: ["root cause", "difference in differences", "pricing"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-order-growth-fraud",
    category: "Growth",
    title: "Orders up 40%, deliveries flat",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "A week after launching a \"₹200 off your first order\" offer, an app's daily orders rose from 10,000 to 14,000. Delivered orders went from 9,000 to 9,100. The growth team is celebrating. What do you suspect, and how do you prove it?",
    hint: "If 4,000 extra orders produce 100 extra deliveries, what is happening to the rest?",
    answer:
      "Undelivered orders went from 1,000 to 4,900 a day. The offer brought almost no real demand, so I suspect abuse, or a failure that hits new customers' orders.\n\nFirst I would see what happens to the extra orders: cancelled by the customer, cancelled by us, or refused at the door. Then I would look for signs of abuse among the new accounts:\n- many accounts on one device, address or payment method\n- accounts created seconds apart\n- orders just above the minimum value, cancelled after some reward is paid\n\nIf new accounts look normal and simply wait too long, the problem is delivery capacity. I would report delivered orders to the growth team from now on.",
    detail:
      "**Follow the money**\n\nSomeone who cancels gains nothing from ₹200 off. So ask what they do gain: a referral bonus paid at order time, cashback paid before delivery, or a seller inflating its order count to rank higher. The incentive tells you which accounts to examine.\n\n**Proving it fairly**\n\nCompare new accounts from offer week with new accounts from a normal week on shared devices, shared addresses and cancellation rate. Shared addresses alone prove nothing: families and hostels share them.\n\n**Limiting it without punishing real customers**\n\n- Pay rewards after delivery, not at order.\n- One offer per device and payment method.\n- Send suspicious orders for a check instead of blocking them.\n\n**The lesson about metrics**\n\nIf a team is measured on orders placed, it will get orders placed. Measure delivered orders, or second orders from new customers.",
    mistakes: [
      "Assuming fraud without checking for a simple delivery failure.",
      "Blocking everyone who shares an address.",
    ],
    followUps: ["Half the extra orders are abuse and half are capacity. What first?", "How would you estimate the money lost?"],
    tags: ["root cause", "fraud", "promotions"],
    sources: [OWN],
  }),
  q({
    id: "rca-q-default-rate-denominator",
    category: "Monetization",
    title: "The default rate rose 50% and lending did not get riskier",
    difficulty: "Hard",
    sourceType: "ADAPTED_PRACTICE",
    q: "A lender's default rate went from 3% to 4.5% in six months. Six months ago there were 300 defaults on 10,000 active loans. Now there are 315 on 7,000. New lending was paused five months ago. The board fears the borrowers are getting worse. What do you tell them?",
    hint: "A rate has two parts. Which one moved?",
    answer:
      "Most of the rise comes from the denominator. Defaults went up only 5%, from 300 to 315, while active loans fell 30%. With 10,000 loans, 315 defaults would be 3.15%, not 4.5%.\n\nPausing new lending does this by itself. New loans have had no time to default, so they used to keep the rate low. Without them, the remaining loans are older, and people who repay well leave the book.\n\nThat is not proof that everything is fine. I would compare loans made in different months at the same age. If loans from each month default at the same rate after six months, borrowers have not got worse.",
    detail:
      "**Why comparing at the same age is the right test**\n\nGroup loans by the month they were made and draw each group's defaults against months since the loan began. Lines on top of each other mean steady quality. Later lines sitting higher mean newer loans really are worse, whatever the overall rate says.\n\n**The same effect in reverse**\n\nA lender growing quickly can show a falling default rate while its loans get worse, because fresh loans swell the denominator. That is the more dangerous case, since it looks like success.\n\n**What to tell the board**\n\n\"The rate rose mainly because we stopped lending, not because more people are failing to pay. Here are defaults by loan age. This is the chart to watch, and here is what would worry us.\"",
    mistakes: [
      "Explaining the rise with the economy before looking at the denominator.",
      "Telling the board there is no risk, when the age comparison has not been done.",
    ],
    followUps: ["The latest groups default faster at the same age. Now what?", "What will the rate do when lending restarts?"],
    tags: ["root cause", "cohorts", "denominator"],
    sources: [OWN],
  }),
];
