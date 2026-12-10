# Changesets

Every pull request that changes the published package adds a changeset:

```sh
pnpm changeset
```

Pick the bump (patch, minor or major) and write one line for the changelog. On merge
to `main`, the release workflow opens a "Version packages" pull request; merging that
publishes to npm with provenance.
