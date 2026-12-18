// The `diff` package (v7) ships no TypeScript types and @types/diff is not
// installed, so declare the small surface this tool uses.
declare module 'diff' {
  export interface Change {
    value: string;
    added?: boolean;
    removed?: boolean;
    count?: number;
  }

  export interface DiffOptions {
    ignoreCase?: boolean;
    ignoreWhitespace?: boolean;
    newlineIsToken?: boolean;
  }

  export function diffLines(
    oldStr: string,
    newStr: string,
    options?: DiffOptions,
  ): Change[];

  export function diffWordsWithSpace(
    oldStr: string,
    newStr: string,
    options?: DiffOptions,
  ): Change[];
}
