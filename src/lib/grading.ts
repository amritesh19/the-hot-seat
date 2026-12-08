import type { CounterOption, DecisionOption, RoundData, RubricCriterion } from "@/data/rooms";

export type CriterionResult = {
  criterion: RubricCriterion;
  status: "hit" | "partial" | "missed";
  reason: string;
};

export type RoundEvaluation = {
  score: number; // 0 to 100
  verdictTier: "pass" | "warn" | "fail";
  verdictHeadline: string;
  redFlagTriggered: string | null;
  hiringSignalUnlocked: string | null;
  defenseSignalsMatched: string[];
  defenseUsed: boolean;
  timedOut: boolean;
  hesitationPenalty: number;
  criteriaResults: CriterionResult[];
  coachingFix: string;
};

export function evaluateRound(
  round: RoundData,
  selectedOption: DecisionOption,
  selectedCounter: CounterOption,
  defenseText: string,
  options?: { timedOut?: boolean }
): RoundEvaluation {
  const normalized = defenseText.toLowerCase();
  const defenseUsed = normalized.trim().length >= 12;

  const matchedSignals = round.defenseSignals.filter((sig) =>
    sig.keywords.some((kw) => normalized.includes(kw.toLowerCase()))
  );

  let baseScore = 0;
  if (selectedOption.quality === "strong") baseScore += 50;
  else if (selectedOption.quality === "mixed") baseScore += 28;
  else baseScore += 8;

  if (selectedCounter.quality === "strong") baseScore += 35;
  else if (selectedCounter.quality === "mixed") baseScore += 18;
  else baseScore += 5;

  // Written defense adds up to +15 if sharp signals hit, or +6 for concise reasoning under timer
  if (defenseUsed) {
    const signalBonus = Math.min(15, matchedSignals.length * 5 + 3);
    baseScore += signalBonus;
  } else {
    // No penalty if skipped, small baseline bonus only when both calls were strong
    if (selectedOption.quality === "strong" && selectedCounter.quality === "strong") {
      baseScore += 10;
    }
  }

  const timedOut = Boolean(options?.timedOut);
  const hesitationPenalty = timedOut ? 8 : 0;
  const score = Math.min(100, Math.max(0, baseScore - hesitationPenalty));

  let verdictTier: "pass" | "warn" | "fail" = "warn";
  let verdictHeadline = "Mixed Signal — Survived the Pushback, Left Calibration Points";
  if (score >= 80) {
    verdictTier = "pass";
    verdictHeadline = "Strong Hire Signal — Held the Room Under Pushback";
  } else if (score < 50) {
    verdictTier = "fail";
    verdictHeadline = "Red Flag Triggered — Would Struggle to Clear Bar Calibration";
  }

  const redFlagTriggered =
    selectedOption.redFlag ?? selectedCounter.redFlag ?? null;

  const hiringSignalUnlocked =
    selectedOption.quality === "strong" && selectedCounter.quality === "strong"
      ? round.hiringSignal
      : null;

  const criteriaResults: CriterionResult[] = round.rubric.map((criterion, idx) => {
    const keywordMatch =
      defenseUsed &&
      criterion.keywords.some((kw) => normalized.includes(kw.toLowerCase()));

    // Map rubric lines cleanly against the 2-step choices + defense keywords
    if (selectedOption.quality === "strong" && selectedCounter.quality === "strong") {
      return {
        criterion,
        status: "hit",
        reason: keywordMatch
          ? "Nailed in both your tactical call and written defense."
          : "Demonstrated clearly in your decision and pushback response.",
      };
    }

    if (selectedOption.quality === "red_flag" && idx === 0) {
      return {
        criterion,
        status: "missed",
        reason: selectedOption.redFlag ?? "Triggered the primary hiring-manager red flag.",
      };
    }

    if (selectedCounter.quality === "red_flag" && idx === 1) {
      return {
        criterion,
        status: "missed",
        reason: selectedCounter.redFlag ?? "Buckled or over-reached during real-time VP pushback.",
      };
    }

    if (keywordMatch) {
      return {
        criterion,
        status: "hit",
        reason: "Explicitly surfaced in your 60-second written defense.",
      };
    }

    if (selectedOption.quality === "strong" || selectedCounter.quality === "strong") {
      return {
        criterion,
        status: "partial",
        reason: "Right instinct in one phase, but diluted under pushback or missing sharper specificity.",
      };
    }

    return {
      criterion,
      status: "missed",
      reason: "Absent from your call and pushback defense.",
    };
  });

  const coachingFix =
    selectedOption.quality !== "strong"
      ? selectedOption.whyBetterAlternative
      : selectedCounter.quality !== "strong"
      ? selectedCounter.whyBetterAlternative
      : round.masteryTakeaway;

  return {
    score,
    verdictTier,
    verdictHeadline,
    redFlagTriggered,
    hiringSignalUnlocked,
    defenseSignalsMatched: matchedSignals.map((s) => s.label),
    defenseUsed,
    timedOut,
    hesitationPenalty,
    criteriaResults,
    coachingFix,
  };
}
