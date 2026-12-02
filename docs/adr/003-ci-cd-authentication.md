# ADR 0003: CI/CD authentication with GitHub OIDC

Status: Accepted
Date: 2026-12-02

## Context
GitHub Actions needs to read and write AWS resources to plan changes and
deploy the site. Long-lived access keys stored as repository secrets are the
common shortcut, but they can leak, rarely get rotated, and carry the same
permissions every time they are used. The repository is public, which raises
the stakes.

## Decision
- Authenticate with GitHub's OIDC identity provider. Each workflow run gets a
  short-lived token that AWS exchanges for temporary credentials.
- Use two roles with separate trust policies:
  - `portfolio-github-plan`: trusted only for pull request runs, read-only.
  - `portfolio-github-deploy`: trusted only for runs on `main`, limited to
    writing the site bucket and invalidating the CloudFront distribution.
- Terraform applies stay manual from a local machine. CI plans but never
  applies, so no CI role can change infrastructure.
- Workflows request the minimum token permissions, with `id-token: write`
  granted only on the jobs that assume a role.
- Role ARNs are kept in repository secrets. They are not sensitive, but this
  keeps account details out of the public repo and its workflow files.

## Alternatives considered
- **Static IAM user keys in secrets:** simple, but long-lived and broadly
  reusable. This is what OIDC exists to replace.
- **Self-hosted runner with an instance role:** more infrastructure and cost
  for no benefit at this scale.
- **A single role for plan and deploy:** fewer resources, but a compromised
  pull request run would hold deploy permissions.

## Consequences
- Trust policies must match the token's `sub` claim exactly. For this
  repository the claim includes numeric owner and repository IDs
  (`repo:<owner>@<id>/<repo>@<id>:pull_request`), not just the repository
  name. A policy written with the plain name fails with a generic
  "not authorized" error. The real claim was found by decoding the token in a
  temporary workflow step.
- The IDs tie trust to the specific repository, so a deleted and recreated
  repo with the same name would not be trusted.
- Dependabot and fork pull requests do not receive OIDC access, so the plan
  job is skipped for them.
- Adding a GitHub Environment to a job changes the `sub` claim and would
  require updating the trust policy.
- The CI roles are managed by Terraform, so changing them goes through a
  manual apply.