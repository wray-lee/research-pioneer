---
name: research-pioneer
description: Fast exploratory pass that turns a dataset and question into ranked, minimal candidate effects by probing a frozen baseline's residual before mechanism modeling or confirmatory tests. Use when exploring data for leads, using a flexible model as a probe, or asking "what might be in this data".
---

# Research pioneer

A **pioneer pass** turns a dataset and question into a ranked shortlist of **provisional candidates** before investing in hand-built mechanism models or confirmatory tests. Core move: use a flexible model as a **probe** on a frozen baseline's residual to locate where structure lives, then ablate it down to the smallest one-equation model. Label every output exploratory.

## Ground rules

- **Speed over polish.** Throwaway scripts, small fits, one seed first; spend engineering effort only after a candidate survives.
- **Closed test split.** Keep any held-out/test split closed for the whole pass; if none exists, lock one before step 1 and record its split rule.
- **Honest denominator.** Report every model, ablation, and comparison run, including nulls.
- **Convergence before scores.** Check optimizer status, gradient norm, and boundary hits before reading any score.

## Steps

1. **Freeze a null baseline.** Pick the strongest model omitting the target effect (independent factors, no interaction, no history). Fit and score it on a **grouped CV split** over the unit of independence (subject, site, batch) and freeze its per-fold predictions (if frozen once on all exploration data instead, state that explicitly).
   *Done when:* per-unit CV baseline scores and residuals exist, and an `f = 0` check through the same scoring code matches baseline within `1e-4` relative (or absolute near zero).
2. **Describe residuals cheaply.** Plot or tabulate observed minus baseline per subgroup with the simplest nonparametric estimator (group means, empirical or survival curves). Often the lead is already visible here.
   *Done when:* every subgroup has a residual summary and a one-line note on where it departs from zero.
3. **Probe the residual.** Fit a flexible probe on top of the frozen baseline (`baseline * exp(f)` or `baseline + f`, `f` zero-initialized) on the same grouped CV folds, restricting inputs to candidate causes. Pick the simplest probe whose architecture exposes the axis you want to localize (e.g. trees for tabular features; causal attention over recurrent states when localizing past moments). Treat probe internals as ablation pointers, never as explanations. Pair it with two universal **control classes**:
   - *Negative & leak controls:* a genuine lead **exceeds** within-group shuffled inputs and **survives** tiny boundary perturbations that expose immediate target leakage.
   - *Attribution & specificity controls:* compare against simpler explanations (group-only offset, index/time-only inputs) and perturbations of the hypothesized structure itself (e.g. destroying alignment or shifting beyond the hypothesized window); matching a simpler control or surviving perturbation attributes the effect to that simpler level or a design confound rather than the candidate input. (If design geometry lets index or group reconstruct the input, perturbation controls cannot prove independence.)
   Break down CV gain **by subgroup** with uncertainty across independent units (unit-level CI or fold range). If the probe does not cleanly beat baseline and negative controls, stop and run one quick synthetic positive control (inject a plausible effect into baseline-simulated data) before calling it a null; without that check, report **underpowered / inconclusive**.
   *Done when:* overall and per-subgroup CV gains (with unit-level CI/fold spread) and all control scores are reported, or a verified null / inconclusive stop is declared.
4. **Ablate down the ladder.** Strip capacity one rung at a time (complexity, nonlinearity, linear basis, input channels, fine structure) until gain drops; replace the surviving piece with the smallest interpretable form.
   *Done when:* you have the smallest one-equation model whose unit-level CV CI overlaps the probe's, plus the rung where gain dropped (noting CV gain along a searched path is optimistic until scored on the closed split).
5. **Inventory confounds.** List every design factor collinear with each candidate (cohort, session, date, batch, instrument, unit-to-group assignment). A probe cannot break a design confound; name the rivals the data cannot separate.
   *Done when:* every candidate lists its collinear factors and unseparated rivals.
6. **Name the decider.** State the concrete observation that separates each candidate from its rivals (new condition, within-unit manipulation, direct measurement, held-out test) and write down quantitative rival predictions now.
   *Done when:* every candidate has a falsifying observation and concrete rival predictions.

## Output

One report in the user's working language:

1. Data, grouped CV split, frozen baseline, and what stayed closed.
2. Ranked candidate table (or verified null / inconclusive statement if step 3 stopped early):

   | # | Candidate (one equation) | CV gain + unit CI (overall & by subgroup) | Controls (neg / leak / attribution) | Confounds | Decider |

3. Full denominator table of every fit run with convergence status.
4. Recommendation: which candidate to freeze (equation, data rule, comparison) for mechanism modeling or a preregistered test before opening any held-out data, and what to drop.
