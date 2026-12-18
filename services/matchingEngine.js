function evaluatePartners(partners, reqData) {
  const { venue = '', mealCount = 0, category = '', pickupWindow = '' } = reqData;
  const venueLower = venue.toLowerCase();
  const catLower = category.toLowerCase();

  return partners
    .map((p) => {
      const serviceAreaFit =
        Boolean(venueLower) &&
        (p.serviceAreas.includes('All Hyderabad Zones') ||
          p.serviceAreas.some((area) => venueLower.includes(area.toLowerCase())));

      const foodCategoryFit = p.acceptedCategories.includes(catLower);
      const capacityFit = p.availableCapacity >= Number(mealCount);
      const pickupWindowFit =
        !pickupWindow ||
        p.pickupSlots.some((slot) =>
          slot.toLowerCase().includes(pickupWindow.toLowerCase().split(' ')[0])
        ) ||
        pickupWindow.toLowerCase().includes('immediate');

      const score =
        (serviceAreaFit ? 1 : 0) +
        (foodCategoryFit ? 1 : 0) +
        (capacityFit ? 1 : 0) +
        (pickupWindowFit ? 1 : 0);

      return {
        partner: p,
        checks: { serviceAreaFit, foodCategoryFit, capacityFit, pickupWindowFit },
        eligible: score === 4,
        score
      };
    })
    .sort((a, b) => b.score - a.score);
}

module.exports = { evaluatePartners };
