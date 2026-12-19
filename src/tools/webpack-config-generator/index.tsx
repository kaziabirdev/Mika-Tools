import { useState } from 'react';
import { CheckField, grid3, Note, SelectField, TextField } from '../../components/batch28';
import { OutputPanel } from '../../components/devtool';

export default function WebpackConfigGenerator() {
  const [entry, setEntry] = useState('./src/index.js');
  const [mode, setMode] = useState('production');
  const [port, setPort] = useState('8080');
  const [css, setCss] = useState(true);
  const [ts, setTs] = useState(false);
  const [images, setImages] = useState(true);
  const [html, setHtml] = useState(true);

  const rules: string[] = [];
  if (ts) rules.push(`      { test: /\\.tsx?$/, use: 'ts-loader', exclude: /node_modules/ },`);
  else rules.push(`      { test: /\\.jsx?$/, exclude: /node_modules/, use: { loader: 'babel-loader', options: { presets: ['@babel/preset-env'] } } },`);
  if (css) rules.push(`      { test: /\\.css$/, use: ['style-loader', 'css-loader'] },`);
  if (images) rules.push(`      { test: /\\.(png|jpe?g|gif|svg)$/, type: 'asset/resource' },`);

  const code = `const path = require('node:path');
${html ? `const HtmlWebpackPlugin = require('html-webpack-plugin');\n` : ''}
module.exports = {
  mode: '${mode}',
  entry: '${entry}',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash].js',
    clean: true,
  },${ts ? `
  resolve: { extensions: ['.tsx', '.ts', '.js'] },` : ''}
  module: {
    rules: [
${rules.join('\n')}
    ],
  },${html ? `
  plugins: [new HtmlWebpackPlugin({ template: './public/index.html' })],` : ''}
  devServer: {
    port: ${Number(port) || 8080},
    hot: true,
    historyApiFallback: true,
  },
  devtool: '${mode === 'production' ? 'source-map' : 'eval-source-map'}',
};
`;
  const deps = ['webpack', 'webpack-cli', 'webpack-dev-server',
    ...(html ? ['html-webpack-plugin'] : []),
    ...(css ? ['style-loader', 'css-loader'] : []),
    ...(ts ? ['ts-loader', 'typescript'] : ['babel-loader', '@babel/core', '@babel/preset-env']),
  ];
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <div className={grid3}>
          <TextField label="Entry file" value={entry} onChange={setEntry} />
          <SelectField label="Mode" value={mode} onChange={setMode} options={[
            { value: 'production', label: 'Production' }, { value: 'development', label: 'Development' },
          ]} />
          <TextField label="Dev server port" value={port} onChange={setPort} />
        </div>
        <div className="flex flex-wrap gap-5">
          <CheckField label="CSS loaders" checked={css} onChange={setCss} />
          <CheckField label="TypeScript (ts-loader)" checked={ts} onChange={setTs} />
          <CheckField label="Image assets" checked={images} onChange={setImages} />
          <CheckField label="HtmlWebpackPlugin" checked={html} onChange={setHtml} />
        </div>
      </div>
      <OutputPanel label="webpack.config.js" value={code} downloadName="webpack.config.js" />
      <OutputPanel label="Install the packages" value={`npm install -D ${deps.join(' ')}`} downloadName="install.txt" />
      <Note>A solid starting config: hashed filenames for caching, clean output folder, SPA fallback on the dev server. New projects usually start faster with Vite — webpack still wins for complex custom pipelines.</Note>
    </div>
  );
}
