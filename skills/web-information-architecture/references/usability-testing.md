# Usability Testing

Use when validating flows, navigation, or language with real users before build, before launch, or after a redesign. Coordinate with `web-qa-strategy` for test planning and `web-information-architecture` for the flows under test.

## Decide the questions first

- What decision will the result change? If nothing would change, do not run it.
- Pick 3-5 questions, for example: can users find a slot and finish a booking; do they understand the error message; do they trust the price.
- Choose the method: moderated sessions (why), unmoderated tasks (what), tree test (navigation), first-click test (layout), or guerrilla hallway tests.
- Five users per round find most major issues in a flow; iterate rather than running one giant study.

## Recruit and prepare

- Recruit participants who resemble real users (role, device, language, accessibility needs). Include at least one person using assistive technology for accessibility work.
- Get consent for recording, explain the purpose, and offer compensation.
- Prepare realistic tasks without leading words: "Book an appointment for next Tuesday" not "Use the date picker".
- Set up the prototype or staging environment with realistic content and data. Never test on production with real personal data.
- Have a moderator, a note-taker, and a recording tool. A script keeps rounds comparable.

## Run the session

- Warm-up, then tasks one at a time: "What would you do next?" Let them struggle a little before helping.
- Do not explain the UI, defend it, or finish their sentences. Silence is data.
- Probe with open questions: "What are you expecting?", "What did that message mean?"
- Note: what they did, where they hesitated, what they said, errors recovered vs abandoned, and emotional reactions.
- Stop or adapt a task that is clearly broken; record why.
- Keep each session to about 30-45 minutes, and debrief with the team right after.

## Analyze

- Cluster notes by theme with evidence counts, not by loudest opinion.
- Separate severity: blocks completion, causes wrong result, friction, cosmetic.
- Distinguish a user problem (language, logic, missing info) from a preference.
- Report findings as: observation, evidence, impact, recommendation, owner.

## Report and follow up

- Short report: questions, method, participants (anonymized), top findings with severity, what to change, what to keep.
- Prioritize fixes with the team, decide what to implement, and record what was rejected and why.
- Re-test after material changes with a fresh set of users.
- Store recordings and notes with consent, retention limits, and no unnecessary personal data.

## Verification

- [ ] Research questions and the decision they inform are written.
- [ ] Participants match the target users; consent and privacy are handled.
- [ ] Tasks were neutral and the moderator did not lead.
- [ ] Findings carry evidence, severity, and recommendations.
- [ ] Decisions and re-test plan are recorded.

## Anti-patterns

- Asking "do you like it?" instead of observing behavior.
- Testing only colleagues or only the happy path.
- Changing the design between sessions and breaking comparability.
- Collecting recordings forever with no consent or retention.
- Running a study after the launch decision is already final.
