import { applyDelivery } from "./utils/cricketEngine.js";

const match = {
    _id: "demo",
    status: "live",
    innings: 1,
    totalRuns: 0,
    wickets: 0,
    legalBalls: 0,
    runRate: 0,
    lastSeq: 0,
    oversLimit: 20
};

// Simulate one delivery
const delivery = {
    batterName: "Virat Kohli",
    bowlerName: "Pat Cummins",
    runs: 0,
    extras: 1,
    extraType: "wide",
    wicket: false,
    dismissalType: null
};

const result = applyDelivery(match, delivery);

console.log("Ball Data:", result.ballData);
console.log("Updated Score:", result.updatedMatch);
console.log("Innings Complete:", result.inningsComplete);