import { questionsFor } from "../helpers";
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
 * Each takes its scenario from a published guide, which is linked.
 */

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
];
