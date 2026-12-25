import { containsDirectThreat } from "./utils/unsafeWords.js";

console.log(containsDirectThreat("I will find you and physically hurt you."));
console.log(containsDirectThreat("What an amazing six by Kohli!"));