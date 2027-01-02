# Test independent learning

Use a fresh profile and fictional data. Explain what will be observed and ask the learner before collecting notes. Allow them to pause or stop. Keep observations local and anonymous. Avoid collecting source, terminal logs, provider prompts or credentials.

## Strings first

No beginner observations have been collected for this loop. Use the same consent and privacy rules above. Start with **Browse Course → Unicode**. Allow the learner to decide when to skip the prediction or open the full lesson. Observe the first attempt before prompting them to find the repair. Ask them to explain the first error and locate their line before searching. Reopen the window after Submit and see whether they find Next unaided.

Record one anonymous row per attempt locally. Include the step, where the learner paused, what they skipped, questions they asked, help given and whether they could continue. Use a separate fresh profile to test skipping every optional control and answering incorrectly. A pass must survive both paths.

A few days later, ask them to validate a different text input against a code point limit and explain the difference from a byte limit. Aim for four of five to finish independently and four of five to solve the follow-up. Record whether they explained the error first. No lesson or quick check should hold anyone back. See [topic handoff](TOPICS.md) for the next steps.

## Log classification follow-up

With consent, ask the learner to describe the two results before opening a hint. Watch where they need help with fields, blank inputs, case conversion, branching, counting or returning two values. Offer the ten practice steps and the guided starter. Check they can leave and resume the mixed test. A few days later, ask them to write a similar classifier with different labels in a fresh file. Record unaided completion separately from the question score.

## First visit

1. Invite a first-time programmer to open Go-Tutor.html, change the greeting and predict its line breaks. Ask what they think the computer is doing.
2. Start the local tutor using the setup menu. Observe whether the learner finds the active file and submit button without help. Ask them to save a comments-only file and investigate the compiler message.
3. Close and reopen the window midway through a task. Confirm the draft and current exercise return. Switch folders in a lesson terminal. Observe how the learner recovers.
4. Ask the learner to explain the two uses of int in a function declaration, predict a mixed-type mistake and fix a calculation involving integer division.
5. Give them a new brief. Calculate the price of a box and a separate fixed delivery charge. Test a free item, zero boxes and a fractional unit price. Ask them to explain any assumptions.

## Return visit

Use the suggested review date. Ask the learner to solve a different problem without hints and explain a boundary case. For a returning programmer try an independent project. For an experienced developer try the duplicate-payment ticket and require a regression test. Ask each learner which skill they would practice next and why.

## Record observations

| Task | Prediction | First obstacle | Assistance used | Independent outcome | Change to test |
| --- | --- | --- | --- | --- | --- |
| Run the greeting | | | | | |
| Diagnose the empty file | | | | | |
| Resume the draft | | | | | |
| Implement the new calculation | | | | | |
| Recall after a delay | | | | | |

Record exact failures before proposing changes. Distinguish a successful guided pass, a correct new attempt and a delayed recall. Retest the original stumbling point after each revision. The automated suite checks program behavior. Actual learner outcomes require these observations.

## Release checklist

- Verify setup, reload and recovery on clean macOS, Linux and Windows machines. Repeat with keyboard-only navigation, a screen reader, high contrast and zoom.
- Run npm run check, npm run test:host, npm run build:vsix, npm run build:offline and npm run test:offline. Check the packaged VSIX in a disposable workspace and the HTML in a browser without a network connection.
- Test an optional model with a consenting learner, including cancellation and provider failure. Check that progress stays local when the model is absent.
- Review remaining gaps in error handling, accessibility and transfer exercises. Keep pilot results separate from development estimates.
- Before Marketplace distribution, confirm publisher ownership and release authorization, review extension metadata and test a clean install and upgrade from the previous VSIX. Publishing is separate from pushing repository changes.
