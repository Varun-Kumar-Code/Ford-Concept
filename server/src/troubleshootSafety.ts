const safetyCriticalPattern =
  /\b(smoke|fire|flames?|burning|fuel (?:leak|smell)|petrol (?:leak|smell)|gas (?:leak|smell)|(?:smell|odor|odour) .{0,20}(?:fuel|petrol|gas|diesel)|brakes?|steering|airbag|high[- ]voltage|orange cable|electric shock|battery (?:is )?(?:getting )?(?:hot|overheating|swollen|smoking)|sparks?|sparked|overheat(?:ing)?|oil pressure|coolant leak|tire blowout|tyre blowout|stuck accelerator|vehicle (?:will not|won't|cannot) stop)\b/i;

export const isSafetyCriticalProblem = (problem: string): boolean =>
  safetyCriticalPattern.test(problem);
