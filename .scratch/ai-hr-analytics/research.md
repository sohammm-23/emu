# Research brief — AI-enabled HR analytics and work engagement

**Paper:** Zhang, C., & Liu, L. (2026). *AI-enabled HR analytics and work engagement: Work digital pressure and employee resilience as mediators and inclusive leadership as a moderator.* Journal of Innovation & Knowledge, 18, 101081. doi:10.1016/j.jik.2026.101081 · open access (CC BY-NC-ND) · funded by NOPSS grant 23CSH077.

**Status:** every number below is traced to the DOI PDF (pages cited as `p1`–`p11`). No claim in the script goes beyond what the tables and text report; my own arithmetic is marked **[computed]**.

---

## 1. The claim in one sentence

Inside the Job Demands–Resources model, AI-enabled HR analytics is not one thing for engagement: it raises engagement by building employee resilience (motivational path) and lowers it by raising work digital pressure (health-impairment path). Inclusive leadership amplifies the resilience path but does **not** soften the digital-pressure path. `p1, p9`

## 2. Model — nine hypotheses `p2–p4, p8`

| # | Path | Predicted sign | Result |
|---|---|---|---|
| H1 | AIHR → work engagement (direct) | + | supported |
| H2 | AIHR → work digital pressure | + | supported |
| H3 | work digital pressure → engagement | − | supported |
| H4 | digital pressure **mediates** AIHR → engagement | − indirect | supported |
| H5 | AIHR → employee resilience | + | supported |
| H6 | resilience → engagement | + | supported |
| H7 | resilience **mediates** AIHR → engagement | + indirect | supported |
| H8 | inclusive leadership **buffers** digital pressure → engagement | weaker when IL high | **not supported** |
| H9 | inclusive leadership **strengthens** resilience → engagement | stronger when IL high | supported |

## 3. Design `p4–p5`

- **When/where:** January 2024, one large Chinese enterprise group with subsidiaries in hospitality, manufacturing and services — varied work contexts, consistent HR systems.
- **Two-wave, multi-source** (Podsakoff et al., 2003). T1: employees rate AI-enabled HR analytics and work digital pressure; **supervisors** rate inclusive leadership. T2, **+2 weeks**: employees rate resilience and work engagement.
- **Sample:** 160 managers invited → **147 valid** (91.9%); 480 subordinate questionnaires → 420 at T1 → **367 matched** at T2 (76.5%); nested leader–employee, 2.5 subordinates per manager.
- **Employees:** 53.7% male, 40.6% aged 31–40, 41.4% bachelor's, 48.2% earning 5,001–10,000 RMB/month.
- **Scales** (5-point Likert, Brislin back-translation): AIHR 5 items (Xiao et al., 2025, α=.83); inclusive leadership 9 items (Carmeli et al., 2010, α=.93); work digital pressure 3 items (Büchi et al., 2019, α=.82); work engagement 9 items (Schaufeli et al., 2006, α=.91); resilience 9 items (Näs wall et al., 2019, α=.91).
- **Analysis:** AMOS CFA, then SPSS PROCESS **Model 14**, 5,000 bootstrap resamples, 95% bias-corrected CIs. Controls: leader gender/age/education/team size; employee gender/age/education/salary.
- **CMV check:** Harman single factor 32.23% of variance, under the 50% threshold. `p5`

## 4. Measurement checks `p6–p7`

- Five-factor CFA: χ² = 624.52, df = 550, χ²/df = 1.14, RMSEA = .02, CFI = .99, TLI = .99, IFI = .99, GFI = .91, AGFI = .90 — beats four-, three-, two- and one-factor alternatives (χ²/df 2.31 → 7.21).
- AVE: AIHR **.50** (borderline), WDP .60, IL .59, ER .54, WE .54; CR .82–.93.
- **Discriminant validity is strained:** r(resilience, engagement) = **.92** exceeds both √AVE values (.74, .73). The authors run a nested CFA constraining that correlation to 1: Δχ² = 17.73, Δdf = 1, p < .001 — statistically distinct, conceptually overlapping.

## 5. Results `p7–p8`

Correlations: AIHR–digital pressure **.32**\*\*, AIHR–resilience **.12**\*, AIHR–engagement **.13**\*, digital pressure–engagement −.09 (ns), resilience–engagement **.92**\*\*.

| Path | β | SE | t | p | 95% CI |
|---|---|---|---|---|---|
| AIHR → engagement (H1) | .05 | .02 | 1.97 | <.05 | .00, .09 |
| AIHR → digital pressure (H2) | **.43** | .07 | 6.55 | <.001 | .30, .56 |
| AIHR → resilience (H5) | .12 | .06 | 2.20 | .03 | .01, .23 |
| digital pressure → engagement (H3) | −.05 | .02 | −2.68 | .008 | −.08, −.01 |
| resilience → engagement (H6) | **.91** | .02 | 43.79 | <.001 | .87, .95 |
| WDP × IL → engagement (H8) | −.01 | .02 | −0.34 | .73 | −.04, .03 |
| ER × IL → engagement (H9) | .04 | .02 | 2.06 | .04 | .00, .09 |

Indirect effects (bootstrap 5,000): **via digital pressure −.02** [−.04, −.01]; **via resilience +.11** [.00, .23] `p7, p8`.

Model fit: digital pressure R² = .12, F = 5.42\*\*\*; resilience R² = **.02, F = 0.67 (n.s.)**; engagement R² = .85, F = 145.64\*\*\*.

Simple slopes, resilience → engagement: low IL (−1 SD) **.87**, mean **.91**, high IL (+1 SD) **.96**, all p < .001. The effect never turns negative; it steepens. `p7, Fig. 2`

## 6. What the authors take from it `p8–p10`

1. **JD–R extension:** one technology-enabled practice can be resource *and* demand simultaneously — "hybrid structures" rather than discrete job characteristics.
2. **Technostress reaches motivation:** digital demands don't only produce strain/burnout outcomes, they erode vigour, dedication and absorption directly.
3. **Resilience as an outcome:** data-driven HR can supply informational, structural and developmental resources — but they flag this as weak in their own data.
4. **Leadership's buffering is bounded:** system-embedded demands may operate "beyond the buffering capacity of interpersonal leadership resources."

**Managerial:** design for resources not surveillance; set explicit boundaries on digital availability and cut needless intrusion at the *system design* level; give individualised feedback, transparent criteria, learning, and let employees question AI recommendations; don't outsource system problems to leaders.

## 7. Caveats a critical viewer should hear `p9, p11`

1. **The resilience path is the fragile one.** Resilience→engagement β = .91 while the pair correlates .92 and both √AVEs are ~.73 — near-overlap. The paper concedes "partial conceptual overlap."
2. **The +.11 indirect is barely there.** Its CI lower bound is exactly .00, and the resilience regression *fails overall* (R² = .02, F = 0.67 ns). H5 rests on a single coefficient (p = .03).
3. **Two weeks is short.** Authors note resilience likely builds over cumulative experience, not a fortnight of a new dashboard.
4. **Single enterprise group, one country**, all constructs self-reported except inclusive leadership. No causal identification; the design buys temporal separation, nothing more.
5. **H8 is a null.** "System demands outrun inclusive leadership" is a plausible interpretation, but structural embeddedness was never measured — it is not a tested mechanism.
6. **No total effect is reported.** Direct .05 + indirect .11 − .02 = **.14 [computed]**, which lines up with the raw r = .13 — net effect is small.
7. **The strongest, most robust number is the demand side:** AIHR → digital pressure .43\*\*\*. The weakest link in the chain (pressure → engagement, −.05) is what shrinks the harm.

## 8. Reel angle

**"One system, two paths."** The hook is the $8.9T engagement bill and the AI-in-HR spending spree; the payoff is that the same dashboard is a coach and a supervisor at once — and only design (not leadership charisma) separates them.

Beat order: hook → dual-process model → the 147/367 two-wave design → demand path (.43, −.05, −.02) → resource path (.12, .91, +.11, with the caveat) → leadership (.87/.91/.96 vs p = .73) → takeaway.

Context numbers available for the hook `p1`: Gallup 2024 — low engagement costs **US$8.9T**, 9% of global GDP, managers explain 70% of team-level variance; IBM IBV 2025 — **53%** of executives use AI in workforce planning, **62%** employee self-service, **52%** recruiting, expected gains of **35%** productivity, **30%** training effectiveness, **20%** retention, **56%** of employees need upskilling.
