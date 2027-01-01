import { mkdir, rm } from 'node:fs/promises';

import {
	JS_FILE_NAME,
	JS_REACT_FILE_NAME,
	JS_REACT_SNIPPETS_DIRECTORY,
	JS_SNIPPETS_DIRECTORY,
	MD_FILE_NAME,
	MD_SNIPPETS_DIRECTORY,
	OUTPUT_DIRECTORY,
	TS_FILE_NAME,
	TS_REACT_FILE_NAME,
	TS_REACT_SNIPPETS_DIRECTORY,
	TS_SNIPPETS_DIRECTORY,
} from './constants.ts';
import { getSnippetsFromFolder, writeSnippetFile } from './utils.ts';

/** Generate snippets files. */
const generateSnippetFiles = async (): Promise<void> => {
	await rm(OUTPUT_DIRECTORY, { force: true, recursive: true });
	await mkdir(OUTPUT_DIRECTORY);

	const [md, js, jsReact, ts, tsReact] = await Promise.all([
		getSnippetsFromFolder(MD_SNIPPETS_DIRECTORY),
		getSnippetsFromFolder(JS_SNIPPETS_DIRECTORY),
		getSnippetsFromFolder(JS_REACT_SNIPPETS_DIRECTORY),
		getSnippetsFromFolder(TS_SNIPPETS_DIRECTORY),
		getSnippetsFromFolder(TS_REACT_SNIPPETS_DIRECTORY),
	]);

	await Promise.all([
		writeSnippetFile(MD_FILE_NAME, md),
		writeSnippetFile(JS_FILE_NAME, js),
		writeSnippetFile(JS_REACT_FILE_NAME, { ...js, ...jsReact }),
		writeSnippetFile(TS_FILE_NAME, { ...js, ...ts }),
		writeSnippetFile(TS_REACT_FILE_NAME, { ...js, ...jsReact, ...ts, ...tsReact }),
	]);
};

await generateSnippetFiles();
