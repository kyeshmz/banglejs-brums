type DataItem = Record<string, number | any>;
type TrainedData = Record<string, { mean: number; stdDev: number }>;

export function trainZScore(data: DataItem[]): TrainedData {
  const intermediate: Record<string, number[]> = {};

  for (const dataItem of data) {
    for (const key in dataItem) {
      const value = dataItem[key];
      if (typeof value === 'number') {
        if (!intermediate[key]) {
          intermediate[key] = [];
        }
        intermediate[key].push(value);
      }
    }
  }

  const trained: TrainedData = {};
  for (const key in intermediate) {
    const values = intermediate[key];
    const meanVal = mean(values);
    const stdDevVal = stdDev(values, meanVal);
    trained[key] = { mean: meanVal, stdDev: stdDevVal };
  }

  return trained;
}

export function calculateZScore(dataItem: DataItem, trained: TrainedData): Record<string, number> {
  const zScores: Record<string, number> = {};

  for (const key in dataItem) {
    const value = dataItem[key];
    if (typeof value === 'number' && trained[key]) {
      const { mean, stdDev } = trained[key];
      if (stdDev !== 0) {
        zScores[key] = (value - mean) / stdDev;
      }
    }
  }

  return zScores;
}

// Helper functions

function mean(values: number[]): number {
  return values.reduce((sum, val) => sum + val, 0) / values.length;
}

function stdDev(values: number[], meanVal: number): number {
  return Math.sqrt(variance(values, meanVal));
}

function variance(values: number[], meanVal: number): number {
  const squaredDiffs = values.map(val => Math.pow(val - meanVal, 2));
  return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
}

//how to use
// const data = [
//     { heartRate: 80, temperature: 37.1 },
//     { heartRate: 85, temperature: 37.5 },
//     { heartRate: 78, temperature: 36.9 }
//   ];
  
//   const model = trainZScore(data);
//   const newItem = { heartRate: 82, temperature: 37.0 };
//   const z = calculateZScore(newItem, model);
  
//   console.log(z); // e.g., { heartRate: 0.1, temperature: -0.2 }

