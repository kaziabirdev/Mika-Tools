import { useState } from 'react';
import { CheckField, grid3, Note, SelectField, TextField } from '../../components/batch28';
import { OutputPanel } from '../../components/devtool';

export default function GithubActionsWorkflowGenerator() {
  const [template, setTemplate] = useState('node');
  const [name, setName] = useState('CI');
  const [branch, setBranch] = useState('main');
  const [node, setNode] = useState('20');
  const [pr, setPr] = useState(true);

  const triggers = `on:
  push:
    branches: [${branch}]${pr ? `\n  pull_request:\n    branches: [${branch}]` : ''}
  workflow_dispatch:
`;
  const bodies: Record<string, string> = {
    node: `jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${node}
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
`,
    pages: `permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${node}
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
`,
    python: `jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
          cache: pip
      - run: pip install -r requirements.txt
      - run: pytest
`,
    docker: `jobs:
  docker:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          username: \${{ secrets.DOCKERHUB_USERNAME }}
          password: \${{ secrets.DOCKERHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: \${{ secrets.DOCKERHUB_USERNAME }}/app:latest
`,
  };
  const yaml = `name: ${name}\n\n${triggers}\n${bodies[template]}`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <SelectField label="Template" value={template} onChange={setTemplate} options={[
            { value: 'node', label: 'Node.js CI' }, { value: 'pages', label: 'Deploy to GitHub Pages' },
            { value: 'python', label: 'Python CI' }, { value: 'docker', label: 'Docker build & push' },
          ]} />
          <TextField label="Workflow name" value={name} onChange={setName} />
          <TextField label="Branch" value={branch} onChange={setBranch} />
          {(template === 'node' || template === 'pages') && (
            <SelectField label="Node version" value={node} onChange={setNode}
              options={['18', '20', '22'].map((v) => ({ value: v, label: v }))} />
          )}
        </div>
        <CheckField label="Also run on pull requests" checked={pr} onChange={setPr} />
      </div>
      <OutputPanel label=".github/workflows/main.yml" value={yaml} downloadName="main.yml" />
      <Note>Save as .github/workflows/main.yml in your repository. The Pages template also needs Settings → Pages → Source: GitHub Actions. Docker secrets go in Settings → Secrets and variables → Actions.</Note>
    </div>
  );
}
