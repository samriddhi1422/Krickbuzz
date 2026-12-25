
const getBucket = (runs) => {
  if (runs <= 5) return "0-5";
  if (runs <= 10) return "6-10";
  return "11+";
};

const bucketOrder = ["0-5", "6-10", "11+"];

export const calculatePredictionPoints = (predicted, actualRuns) => {
  const actual = getBucket(actualRuns);

  if (predicted === actual) {
    return 10;
  }

  const predictedIndex = bucketOrder.indexOf(predicted);
  const actualIndex = bucketOrder.indexOf(actual);

  if (Math.abs(predictedIndex - actualIndex) === 1) {
    return 3;
  }

  return 0;
};
