---
name: reward-droughts
description: Analyze reward fairness, duplicate drops and long waits using the existing game rules.
---

# Analyze reward fairness, duplicate drops and long waits using the existing game rules

## Establish the case

Define what counts as useful for a specific inventory and progression state. Record eligible attempts including misses, duplicates and guarantees. Keep independent attempts separate from stateful pity systems.

## Test the explanation

Replay fixed seeds through the actual reward path. Compare time to first useful item, long gaps and inventory saturation. Include unfinished runs as censored observations. For constant independent probability p, compare the observed miss fraction after n attempts to (1-p)^n.

## Deliver evidence

Return trial count, seed set, distribution and worst observed gap. Verify guarantee reset and save reload at the boundary. Never infer a guarantee from the mean.
