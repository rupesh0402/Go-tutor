# Test independent learning

Use a fresh profile and fictional data. Explain what will be observed and ask the learner before collecting notes. Allow them to pause or stop. Keep observations local and anonymous. Avoid collecting source, terminal logs, provider prompts or credentials.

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
