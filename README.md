![Terraform validate](https://github.com/justinlee-sec/portfolio/actions/workflows/terraform-validate.yml/badge.svg)
![Terraform plan](https://github.com/justinlee-sec/portfolio/actions/workflows/terraform-plan.yml/badge.svg)
![Secret scan](https://github.com/justinlee-sec/portfolio/actions/workflows/secret-scan.yml/badge.svg)
![Deploy site](https://github.com/justinlee-sec/portfolio/actions/workflows/deploy-site.yml/badge.svg)
![Hugo build](https://github.com/justinlee-sec/portfolio/actions/workflows/hugo-build.yml/badge.svg)

# Portfolio: Cloud and DevOps

A personal website that doubles as proof of skills. It is hosted on AWS,
provisioned entirely with Terraform, and deployed through GitHub Actions.

**Live site:** [Portfolio](https://justinleenelson.tech)

> Status: 🚧 In progress. Infrastructure and CI/CD are live (v0.2.0)

## Goals

- Host a static site on AWS at near-zero cost
- Manage all infrastructure as code
- Deploy automatically with a secure CI/CD pipeline (OIDC, no stored keys)
- Show live GitHub activity and TryHackMe progress on the front page
- Showcase projects grouped by type (Python, IaC, CI/CD, security)
- Showcase badges earned through various platforms (TryHackMe, Credly, AWS, Azure)

## Architecture

| Layer      | Choice                                   |
|------------|------------------------------------------|
| Hosting    | S3 (private) behind CloudFront           |
| TLS        | AWS Certificate Manager                  |
| DNS        | ROUTE53                                 |
| IaC        | Terraform                                |
| CI/CD      | GitHub Actions with OIDC                 |
| Site       | Hugo with a terminal-style theme         |
| Extras     | CloudWatch alarms, serverless visitor counter |

## CI/CD pipeline

```mermaid
flowchart LR
  dev[Developer] -->|push branch| pr[Pull request]
  pr --> validate[Terraform fmt and validate]
  pr --> plan[Terraform plan<br/>read-only OIDC role]
  pr --> scan[Gitleaks secret scan]
  validate & plan & scan -->|all green| merge[Merge to main]
  merge --> deploy[Deploy workflow<br/>deploy OIDC role]
  deploy -->|s3 sync| s3[(S3 bucket)]
  deploy -->|invalidate| cf[CloudFront]
  cf --> s3
  user[Visitor] --> r53[Route 53] --> cf
```

Infrastructure changes are applied manually after review. CI plans but never applies.

## Roadmap

- [x] Phase 0: Repo foundation
- [x] Phase 1: Infrastructure skeleton
- [x] Phase 2: CI/CD
- [ ] Phase 3: Site
- [ ] Phase 4: Trackers
- [ ] Phase 5: Hardening
- [ ] Phase 6: Visitor counter
- [ ] Phase 7: Polish

## Repository layout

```
.github/workflows/   CI/CD pipelines
infra/               Terraform
site/                Hugo site
docs/                Architecture notes and decision records
```

## Getting started

```bash
git clone --recurse-submodules https://github.com/justinlee-sec/portfolio.git
# if already cloned:
git submodule update --init
```

## Adding a project

Projects live in one file: `site/data/projects.yaml`. Add an entry under the
right type, commit it, and merge. The deploy pipeline publishes it.

```yaml
- title: Project name
  description: One or two sentences.
  repo: https://github.com/<user>/<repo>
  tech: [Terraform, AWS]
  status: live
```

## Contributing and conventions

See [CONTRIBUTING.md](CONTRIBUTING.md) for commit and branching conventions.

## License

[MIT](LICENSE)