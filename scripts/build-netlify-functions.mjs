#!/usr/bin/env node
/**
 * Bundle Netlify function sources (with safety-agent) into netlify/functions.
 * Run by: npm run build:netlify
 */
import * as esbuild from 'esbuild';
import { mkdirSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const outDir = path.join(root, 'netlify', 'functions');
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

await esbuild.build({
  entryPoints: [
    path.join(root, 'netlify', 'functions-src', 'scan.ts'),
    path.join(root, 'netlify', 'functions-src', 'demo.ts'),
  ],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outdir: outDir,
  outbase: path.join(root, 'netlify', 'functions-src'),
  target: 'node18',
});

console.log('Netlify functions built:', outDir);
