# Template migration staging

This branch is a temporary bootstrap for a clean import of Kooraseru-Hub/Template. Run `bash migrate-template.sh` from a clean checkout of `rework/template`. The resulting commit uses the pinned Template commit as its first parent and this branch as its second parent. Preserve the production main branch and do not enable publication until the new repository configuration is reviewed. No KERO tooling is required.
