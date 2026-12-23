
const EXTRA_TYPES = ["none", "wide", "noBall", "bye", "legBye"];

const DISMISSAL_TYPES = [
    "bowled",
    "caught",
    "lbw",
    "runOut",
    "stumped"
];

// 1. Calculate current over and ball position
export const getBallPosition = (legalBalls) => {
    return {
        over: Math.floor(legalBalls / 6) + 1,
        ball: (legalBalls % 6) + 1
    };
};

// 2. Calculate run rate
export const calculateRunRate = (totalRuns, legalBalls) => {
    if (legalBalls === 0) return 0;

    return Number(
        (totalRuns * 6 / legalBalls).toFixed(2)
    );
};

// 3. Check whether innings has ended
export const checkInningsEnd = (match) => {
    return (
        match.wickets >= 10 ||
        match.legalBalls >= match.oversLimit * 6
    );
};

// 4. Validate and calculate one delivery
export const calculateDelivery = (delivery) => {
    const {
        runs = 0,
        extraType = "none",
        extras = 0,
        wicket = false,
        dismissalType = null
    } = delivery;

    // Validate runs
    if (
        !Number.isInteger(runs) ||
        !Number.isInteger(extras) ||
        runs < 0 ||
        extras < 0
    ) {
        throw new Error("Runs and extras must be non-negative integers");
    }

    if (!EXTRA_TYPES.includes(extraType)) {
        throw new Error("Invalid extra type");
    }

    if (typeof wicket !== "boolean") {
        throw new Error("Wicket must be true or false");
    }

    // Validate extra rules
    if (extraType === "none" && extras !== 0) {
        throw new Error("No extras allowed for a normal delivery");
    }

    if (
        (extraType === "wide" || extraType === "noBall") &&
        extras < 1
    ) {
        throw new Error("Wide and no-ball require at least 1 extra");
    }

    if (
        (extraType === "bye" || extraType === "legBye") &&
        runs !== 0
    ) {
        throw new Error("Bye and leg-bye cannot be batter runs");
    }

    if (extraType === "wide" && runs !== 0) {
        throw new Error("Wide cannot count as batter runs");
    }

    // Determine legal delivery
    const legal = (
        extraType !== "wide" &&
        extraType !== "noBall"
    );

    // Validate wicket
    if (wicket && !legal) {
        throw new Error("Wicket not allowed on wide or no-ball in this simulator");
    }

    if (
        wicket &&
        !DISMISSAL_TYPES.includes(dismissalType)
    ) {
        throw new Error("Valid dismissal type required");
    }

    if (!wicket && dismissalType !== null) {
        throw new Error("Dismissal type provided without a wicket");
    }

    return {
        runs,
        extras,
        extraType,
        totalRuns: runs + extras,
        legal,
        wicket,
        dismissalType
    };
};

// 5. Apply delivery to match state
export const applyDelivery = (match, delivery) => {

    // Match must be live
    if (match.status !== "live") {
        throw new Error("Match is not live");
    }

    // Don't allow deliveries after innings completion
    if (checkInningsEnd(match)) {
        throw new Error("Innings has already ended");
    }

    const result = calculateDelivery(delivery);

    // Get current over and ball position
    const position = getBallPosition(match.legalBalls);

    // Calculate updated scoreboard
    const updatedRuns = match.totalRuns + result.totalRuns;

    const updatedWickets =
        match.wickets + (result.wicket ? 1 : 0);

    const updatedLegalBalls =
        match.legalBalls + (result.legal ? 1 : 0);

    // Calculate updated run rate
    const updatedRunRate = calculateRunRate(
        updatedRuns,
        updatedLegalBalls
    );

    // Check innings completion
    const inningsComplete = checkInningsEnd({
        ...match,
        totalRuns: updatedRuns,
        wickets: updatedWickets,
        legalBalls: updatedLegalBalls
    });

    // Create ball document data
    const ballData = {
        matchId: match._id,
        seq: match.lastSeq + 1,
        innings: match.innings,
        over: position.over,
        ball: position.ball,
        batterName: delivery.batterName,
        bowlerName: delivery.bowlerName,
        ...result
    };

    // Return updated state without mutating original match
    const updatedMatch = {
        totalRuns: updatedRuns,
        wickets: updatedWickets,
        legalBalls: updatedLegalBalls,
        runRate: updatedRunRate,
        lastSeq: ballData.seq
    };

    return {
        ballData,
        updatedMatch,
        inningsComplete
    };
};
