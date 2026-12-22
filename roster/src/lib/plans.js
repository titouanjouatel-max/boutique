export const PLANS = ["free", "starter", "pro", "enterprise"];

export const PLAN_LABELS = {
  free: "Free",
  starter: "Starter",
  pro: "Pro",
  enterprise: "Enterprise",
};

export const FEATURE_ACCESS = { recrutement: PLANS };

export function getUserPlan(user) {
  return PLANS.includes(user?.plan) ? user.plan : "free";
}

export function hasFeature(user, feature) {
  const plans = FEATURE_ACCESS[feature];
  return plans ? plans.includes(getUserPlan(user)) : true;
}
