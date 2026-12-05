---
name: Localize stream content
on:
  bots: ["litomore-live[bot]"]
  workflow_call:
    secrets:
      COPILOT_GITHUB_TOKEN:
        required: true
permissions:
  contents: read
engine: copilot
tools:
  github: false
  edit:
safe-outputs:
  create-issue: false
  report-failed-jobs: false
  report-incomplete:
    create-issue: false
  report-failure-as-issue: false
  threat-detection:
    report-as-issue: false
network:
  allowed: []
steps:
  - name: Download changed source text
    uses: actions/download-artifact@v8
    with:
      name: localization-request
      path: localization
post-steps:
  - name: Return the translations
    uses: actions/upload-artifact@v7
    with:
      name: localization-result
      path: localization/result.json
      if-no-files-found: error
      overwrite: true
      retention-days: 1
---

Follow the **Localize stream content** instructions in the repository-root
`AGENTS.md`. The prepared request is in `localization/request.json`. Write the
result to `localization/result.json`, then call `noop` to finish.
