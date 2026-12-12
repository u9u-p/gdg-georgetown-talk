# Now You See Me: Deploying Your First AI Observability System

How do you find out why an AI agent gave an unexpected answer? In this hands-on workshop, you’ll use Google ADK to follow a request through its model and tool calls, find the first incorrect step, and turn the failure into a regression test.

## Run the workshop

[Open the notebook in Google Colab](https://colab.research.google.com/github/u9u-p/gdg-georgetown-talk/blob/main/notebook/llm_bug_triage_workshop.ipynb) and run the cells in order. Step 0 downloads the lab and installs its dependencies.

To use the scripted agent, leave the model API key prompt blank. You can inspect its traces directly in the notebook. To view them in Google Cloud Trace as well, enter a Google Cloud project ID with billing enabled when prompted.

## Materials

- [Workshop slides (PDF)](slides/exports/Now-You-See-Me.pdf)
- [Interactive slide deck](slides/index.html) — download the repository and open this file locally to play the animations.
- [Workshop notebook](notebook/llm_bug_triage_workshop.ipynb)
