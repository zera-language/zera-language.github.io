import generated from '../generated/zera-api.generated.json';
import generatedPackages from '../generated/zera-packages.generated.json';
import keywordsDoc from '../data/api/keywords.json';
import builtinsDoc from '../data/api/builtins.json';
import methodsDoc from '../data/api/methods.json';
import stdlibDoc from '../data/api/stdlib.json';
import showcaseData from '../data/examples.json';

export interface SourceRef {
  file: string;
  line: number;
}

export const apiMeta = generated.meta;
export const extractedKeywords = generated.keywords;
export const extractedTokens = generated.tokens;
export const extractedInternals = generated.internals;
export const extractedBuiltins = generated.builtins;
export const extractedExceptions = generated.exceptions;
export const extractedMethods = generated.methods;
export const extractedStdlib = generated.stdlib;
export const extractedPackages = generatedPackages.packages || [];
export const packagesRepoUrl = generatedPackages.repoUrl;

export const docKeywords = keywordsDoc as Record<string, { category: string; syntax: string; description: string }>;
export const docBuiltins = builtinsDoc.builtins as Record<string, any>;
export const docExceptions = builtinsDoc.exceptions as Record<string, any>;
export const docMethods = methodsDoc as Record<string, Record<string, any>>;
export const docStdlib = stdlibDoc as Record<string, any>;
export const showcaseExamples = showcaseData.items;

export function githubSourceUrl(ref: SourceRef): string {
  return `${generated.meta.blobBase}/${ref.file}#L${ref.line}`;
}
