# Reel: "one system, two paths"

Narration script for a psychopomp explainer reel. Clip ids follow the skill's
`scenes/<name>/narration/script.json` convention; text is what the narrator says.
Anchors are phrases the visuals wait for — plain words a transcript will contain
(no acronyms, no spoken punctuation, unique within the clip).

Structure note: the psychopomp default is *behavior → code* per pull request. This
reel is a **research paper**, so the mapping is *claim → evidence → coefficient*,
keeping the same rhythm: state what the model predicts, replay the data that
confronts it, then show the number.

---

## 1. `intro` — the bill (≈24s)

> Low engagement is expensive. Gallup puts the cost at eight point nine trillion
> dollars a year. So companies are buying AI for human resources: workforce
> planning, self-service, recruiting. The question this paper asks is simple. Does
> that AI make people more engaged, or less?

Anchors: `eight point nine trillion dollars` · `workforce planning` · `more engaged`

Visual: Rolling Number counting to 8.9T (red tone); three cards drop in for the
buying spree; hero orb (engagement) pulses and splits into two differently
coloured trails.

## 2. `model` — two tracks (≈25s)

> The authors borrow the job demands and resources model. Work runs on two tracks.
> Resources feed motivation. Demands drain energy. Their claim is that AI in human
> resources sits on both tracks at once. It builds resilience, which is a resource.
> It also creates digital pressure, which is a demand. Two paths, opposite signs,
> one system.

Anchors: `two tracks` · `feeds motivation` · `digital pressure` · `opposite signs`

Visual: two parallel beams from one source card; green lane `resilience`, red lane
`digital pressure`; both converge on the engagement orb with opposite packet
colours. Camera holds wide — this is the map the rest of the reel reuses.

## 3. `method` — who they asked (≈26s)

> To test it, they went to one large Chinese enterprise group. One hundred and
> forty seven supervisors rated their own inclusive leadership. Three hundred and
> sixty seven employees rated the rest. Two waves, two weeks apart, so the causes
> and the outcomes never sat on the same questionnaire.

Anchors: `one large chinese enterprise group` · `one hundred and forty seven` ·
`three hundred and sixty seven` · `two weeks apart`

Visual: 147 supervisor cards and 367 employee cards settle into a nested grid;
a timeline advances T1 → +2 weeks → T2; the "same questionnaire" line triggers a
split-screen with a strike separating predictors from outcomes.

## 4. `demand` — the strongest link (≈27s)

> Start with the demand path. Employees who see more AI in human resources report
> more digital pressure. The coefficient is point four three, the strongest link in
> the whole model. That pressure then predicts lower engagement, minus point zero
> five. The indirect effect is small, but it is negative: minus point zero two.

Anchors: `point four three` · `minus point zero five` · `minus point zero two`

Visual: the red lane lights while the green dims. Beams `connect`; a packet travels
AIHR → pressure (thick, .43), then pressure → engagement (thin, −.05). Rolling
Number counts 0.00 → −0.02 for the indirect. Footer: *the demand path is the most
robust number in the paper.*

## 5. `resource` — real but fragile (≈29s)

> Now the resource path. AI in human resources also predicts higher resilience, at
> point one two. And resilience predicts engagement strongly: point nine one. The
> indirect effect is positive, point one one. But read the fine print. The
> resilience model explains two percent of variance, and fails overall. And
> resilience correlates point nine two with engagement. That path is real, and it
> is fragile.

Anchors: `point one two` · `point nine one` · `point one one` · `two percent` ·
`point nine two` · `fragile`

Visual: green lane lights; packet travels .12 then .91; Rolling Number climbs to
+0.11, then **rewinds** as the caveats land — a Meter drains from 100% to 2%, and
two overlapping orbs merge to visualise r = .92. The rewind is the honest beat:
the paper itself walks it back.

## 6. `leadership` — helps one path only (≈28s)

> Inclusive leadership was supposed to help, and partly it does. When leaders are
> more inclusive, resilience turns into engagement more efficiently: point eight
> seven at low, point nine six at high. But inclusive leadership did nothing to the
> digital pressure path. The interaction term is minus point zero one, at a
> p-value of point seven three. System level demands, the authors argue, outrun
> interpersonal support.

Anchors: `point eight seven` · `point nine six` · `point seven three` ·
`outrun interpersonal support`

Visual: three simple-slope lines fan upward (.87 → .91 → .96), then the red lane's
moderation beam simply fails to connect — a greyed stub with `n.s.` chip. This is
the reel's surprise: leadership is not the fix.

## 7. `outro` — design, not charisma (≈25s)

> So the answer is neither good nor bad. AI in human resources gives resources and
> takes energy, and the two paths do not cancel neatly. Design it as coaching, not
> surveillance. Set boundaries on availability. And do not ask leaders to fix a
> problem that lives in the system.

Anchors: `neither good nor bad` · `coaching, not surveillance` ·
`boundaries on availability` · `lives in the system`

Visual: both lanes return to rest, unequal signs pinned to the orb; three takeaway
cards settle in on the `coaching`, `boundaries`, `leaders` lines; final chip
`after the paper`. No confetti — the finding is a tension, not a win.

---

## Delivery notes

- Themes: `--theme neutral`; lowercase b-roll captions; one accent keyword per
  caption (accent = the number under discussion).
- Tones: demand path red, resource path green, null result muted grey, the hero
  orb accent.
- Every coefficient on screen must match `research.md` §5 exactly; the footer on
  each coefficient beat says *reported in table 6*.
- Draft voice first with `--draft` (macOS `say`); re-voice later with ElevenLabs
  `eleven_v4` and rebuild the plan against the new word timings.
