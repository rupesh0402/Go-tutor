# Security policy

## Reporting a concern

Use [GitHub private vulnerability reporting](https://github.com/rupesh0402/Go-tutor/security/advisories/new) if the repository offers it. If the form is unavailable, request a private contact from the maintainer without posting the details. Do not put credentials, logs, personal code or sensitive reproduction details into public issues or pull requests.

Include the version or commit, operating system, editor mode, expected behavior and impact. Share only sanitized examples. Maintainers should acknowledge the report privately, check supported configurations, prepare a fix and publish a migration note. Maintenance targets the latest release on main.

## Supported use

Go Tutor is a single-user environment for code you trust. Keep the default loopback binding. Do not expose code-server through public ports, shared tunnels or a public reverse proxy. Avoid running on a shared host. Use a maintained Docker Engine, version 28 or newer, due to the [older loopback publishing limitation](https://docs.docker.com/engine/network/port-publishing/).

- Containers run as coder with all Linux capabilities dropped, no new privileges and a process limit. Practice and state volumes persist. The default Compose configuration mounts neither the Docker socket nor a host source directory.
- A fresh password is generated on each container start. Retrieve it with `go-tutor password` in a private terminal. Docker administrators and processes with the editor user's permissions can access it. The same account can read or modify practice files and state.
- Running a program or a test executes arbitrary code. The desktop VSIX runs it on the host. The Docker course runs it in the editor container. The grader uses a restricted environment, but neither environment isolates hostile code. Interactive shells inherit their own environment. Avoid signing in to unrelated services, adding secrets, forwarding credentials or mounting sensitive files.
- Model assistance is optional. Review the outgoing prompt before approval. A selected provider may process the submitted content. Avoid selecting secrets or proprietary code.
- Use one course editor at a time. Back up important exercises before deleting volumes.

## Updating older installations

Before 0.7.0 the browser password was printed to container logs. Treat earlier logs as sensitive even if the repository is public. Save work and recreate the container from an updated checkout with `./go-tutor update`. For browser-only deployments use `docker compose up -d --build --force-recreate` from the updated clone. Restarting an old image keeps its old logging behavior. Remove any shared copies of the old logs. Rotate any other exposed credentials at their issuer.

## Maintainer checklist

- Review dependency updates and pinned base image digests. Check image advisories before releasing. Keep CI permissions read-only and never give untrusted pull requests repository secrets.
- Review GitHub secret scanning, push protection, private reporting, branch rules and required checks in repository settings. These controls are managed separately from this checkout.
- A clean pattern scan cannot demonstrate the absence of secrets. Revoke exposed credentials immediately, even after removing a file from the current branch.
