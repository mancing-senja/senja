# Sources for pixel-game-forge

Accessed 28 December 2026. These sources informed the workflow; the wording
and checklists here are original.

- Anthropic, "Skill authoring best practices":
  https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices
  Takeaways: concise SKILL.md, progressive disclosure, concrete descriptions,
  test with representative requests.
- gamedev-skills/awesome-gamedev-agent-skills:
  https://github.com/gamedev-skills/awesome-gamedev-agent-skills
  Takeaways: router pattern; playable Game Loop, playtest, native-scale checks;
  skills load only when needed.
- twglhk/gamedev-agent-skills:
  https://github.com/twglhk/gamedev-agent-skills
  Takeaways: one craft per skill, "how to do it, what good looks like, how to
  check it with numbers"; lane commands for design/art/fx/UI.
- owoevan-dev/sfx-skill (sound-effects):
  https://github.com/owoevan-dev/sfx-skill
  Takeaways: design before synthesis, layered sound, shared loudness, audition
  and user feedback, honesty about what an agent cannot hear.
- crsolver/claude-pxl and mankidev/codixel:
  https://github.com/crsolver/claude-pxl
  https://github.com/mankidev/codixel
  Takeaways: pixel art as code, reference-first workflow, look at previews
  every iteration, check silhouette and never ship first draft.
- SummerEngine/summer pixel-art skill:
  https://github.com/SummerEngine/summer/blob/main/library/skills/pixel-art/SKILL.md
  Takeaways: pixel anchor (resolution, palette, outline, shading), nearest
  filtering, reject pseudo-pixel art.
