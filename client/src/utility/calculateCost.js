export const calculateCost = (type, weight) => {
  if (type === "document") {
    return 60;
  }

  if (weight <= 3) {
    return 110;
  }

  return 110 + (weight - 3) * 40;
};
