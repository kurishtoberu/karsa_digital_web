@AGENTS.md

## Flow model

Each kind of work runs on its own model. When work is handed to a subagent, set its `model` to the one below:

| Work | Model | Subagent |
| --- | --- | --- |
| Plan | Sonnet 5.5 (`sonnet`) | Plan |
| Search | Haiku 5.5 (`haiku`) | Explore |
| Edit | Sonnet 5.5 (`sonnet`) | general-purpose |
| Test | Haiku 5.5 (`haiku`) | general-purpose |
| Review | Opus 5.5 (`opus`) | general-purpose |

The main session's own model is chosen with `/model`; this table does not switch it.
