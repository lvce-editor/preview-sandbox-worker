# Preview SandBox Worker

WebWorker for the Preview functionality in Lvce Editor.

## Bundled dependencies

The published worker inlines third-party npm packages such as happy-dom-without-node and @babel/types, so dependency scanners cannot see them in `package.json`. `npm run build` writes a CycloneDX SBOM of every bundled package to `dist/bundled-dependencies.cdx.json` in the published package, and the weekly `audit` workflow scans it with [osv-scanner](https://github.com/google/osv-scanner).

## Contributing

```sh
git clone git@github.com:lvce-editor/preview-sandbox-worker.git &&
cd preview-sandbox-worker &&
npm ci &&
npm test
```
