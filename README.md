# Go Tutor

Learn Go in VS Code with 75 lessons and 15 projects. Write the code yourself, get local hints and check your work with Go. No chatbot or API key required.

[Open the Go Tutor site](https://rupesh0402.github.io/Go-tutor/) · [Download the guide](https://rupesh0402.github.io/Go-tutor/#download) · [Cheatsheet](https://rupesh0402.github.io/Go-tutor/Go-Guide.html#cheat-types) · [Interview practice](https://rupesh0402.github.io/Go-tutor/Go-Guide.html#iv-evenodd) · [Bug hunts](https://rupesh0402.github.io/Go-tutor/Go-Guide.html#bug-nilmap)

**[Practise 1,324 problems](docs/CURRICULUM.md)** in VS Code. All 75 guided lessons show an input, expected result and explanation. Choose **Practise this lesson** or run **Go Drill Coach: Practise the Basics** from the Command Palette. Browse by lesson number or name. Each lesson offers two knowledge checks, five Go functions to write and five outputs to predict. Choose **Write in Go editor** and then **Run experiment** to test your function without changing the lesson file.

Expand **Go by Example · 27 extra topics** for another 324 exercises, from arrays and iterators to TCP servers and shutdown signals. [Find a topic and its related lesson](docs/CURRICULUM.md#compare-with-go-by-example). Use Go 1.23 or later for the iterator pack. Optional practice shares your review list and never blocks a course pass.

For **Log classification**, choose **Build up to audit**. The 100 foundation questions cover ten steps, from counters to returning two values. Choose **Write audit with prompts** to put the steps together.

The 50-question foundations test and the 75-question course prediction test are optional. Both save your place after each answer. Review misses after finishing, then return to your original file. Practice and test scores stay separate from course passes.

**Try the strings lesson in VS Code.** Choose **Go Drill Coach: Browse Course** and select **Unicode**. Predict the output or choose **Start problem**. Under the strings recap, try **Repair a broken example**. Run and Submit your solution to see the debrief. Choose **Next** whenever you like. A missed quick check schedules practice and keeps your pass.

**Remember a fix.** Open **Go Drill Coach: Error Journal** in the Command Palette. Edit the message to remove private details and add your fix. Notes stay in the current workspace for this learner. Select one to revisit or delete it. For an optional race check, open the **Debug lost updates** lesson and follow its LAB.md.

## Quick start

**New to programming?** Open [Go from zero](https://rupesh0402.github.io/Go-tutor/Go-Guide.html#start) in a browser. Start with your first file, then learn how to name variables, write functions and store values. In Guided lessons and practice projects, **Read first · Beginner guide** opens the pages for your task beside the editor.

**Try it without installing anything.** Open [Go-Tutor.html](https://rupesh0402.github.io/Go-tutor/Go-Tutor.html) in a browser or [download it from the site](https://rupesh0402.github.io/Go-tutor/#download) for offline use. Explore all 75 lessons and run 47 examples offline. Use VS Code for graded exercises and saved progress.

**Install the tutor.** [Download and unzip the project](https://github.com/rupesh0402/Go-tutor/archive/refs/heads/main.zip) or clone it. Open a terminal in the project folder.

| Your setup | Start or resume |
| --- | --- |
| macOS or desktop Linux | `sh start` |
| Windows x64 in PowerShell | `.\Start.ps1` |
| Existing Docker course | `./go-tutor start` |

In the setup menu, choose **1** and review the installation plan. Only run code you trust. Keep using the same setup to resume your progress.

## Your first lesson

1. Choose **Read first** and trace the example. Write your solution under the question in the Go file. **Hint** gives a local clue.
2. Choose **Run** to check your code. A ✓ reveals a **Recommended solution** and a short explanation. Use **Compare code** to see the differences alongside your work.
3. Choose **Submit** to save the passing solution and continue. If you edit it, run it again.

Open **Get unstuck** for a first step. In lessons 1–18, **Try a starter** opens a separate runnable file. Change one line and check the sample output. Use **Return to lesson** to write the solution yourself. Open **Visualize execution** for a step-by-step example. To reopen a lesson, press **F1** and choose **Go Drill Coach: Continue Course**.

[Installation options](docs/GUIDE.md#start-with-the-setup-menu) · [Docker](docs/GUIDE.md#one-command-desktop-workspace) · [Existing VS Code](docs/GUIDE.md#use-an-existing-desktop-vs-code-installation) · [Learner guide](docs/GUIDE.md#live-instructor) · [Course outline](docs/GUIDE.md#continuous-course) · [Projects](docs/GUIDE.md#optional-projects)

## Practice one question

Look up a Go pattern in the **Cheatsheet**, try one of 19 **Interview practice** questions or repair one of six **Spot the bug** programs. Mark a question **Solved** or **Review later**. The guide shows your count and links back to saved questions in the same browser.

In VS Code or the Docker tutor, choose **Practice this** on a question or press **F1** and select **Go Drill Coach: Practice This**. Edit `main.go`, save it and run `go test` in the terminal that opens. Choosing the question again reopens your work.

From a clone with Node.js and Go installed, run `npm run practice` to list IDs. For example, to repair a map that panics, run these commands in the repository root.

```sh
npm run practice -- bug-nilmap
cd practice-bug-nilmap
# Edit main.go and save your fix.
go test
```

The equivalent command is `node scripts/practice.js bug-nilmap`. Each exercise gets its own folder. The CLI leaves existing attempts untouched.

## Choose a study session

Open **Review & course** in the instructor. Try **Predict output → Daily five** for a warm-up, **Mistake notebook** to revisit a hard lesson, or **Timed interview** for a fresh coding problem and a comparison of two solutions. These activities work without a chatbot.

[Practice and interviews](docs/GUIDE.md#practice-between-lessons) · [Move your progress](docs/GUIDE.md#manage-learners-and-move-progress)

## Use any editor

The [portable workbook](docs/GUIDE.md#portable-workbook) includes all 75 exercises, walkthroughs, examples and a local checker. Open `START.md` in the extracted workbook.

## Developer guide

[Contribute](CONTRIBUTING.md) · [Set up and test](docs/START_HERE.md) · [File map](docs/MASTER.md) · [Roadmap](docs/ROADMAP.md) · [Security](SECURITY.md) · [MIT license](LICENSE)
