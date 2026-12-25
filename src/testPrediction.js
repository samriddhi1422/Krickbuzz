
import { calculatePredictionPoints } from "./utils/predictionEngine.js";

console.log(calculatePredictionPoints("0-5", 4));  // 10
console.log(calculatePredictionPoints("0-5", 8));  // 3
console.log(calculatePredictionPoints("0-5", 14)); // 0
console.log(calculatePredictionPoints("6-10", 8)); // 10
console.log(calculatePredictionPoints("11+", 15)); // 10
