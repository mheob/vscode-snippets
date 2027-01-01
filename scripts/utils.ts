import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { CODE_SNIPPETS_EXTENSION, OUTPUT_DIRECTORY } from './constants.ts';
import type { Snippet } from './types.ts';

/**
 * Get list if files paths based on directory
 *
 * @param directoryPath - Path to directory
 * @returns List of files paths inside directory
 */
export const getAllFilesInDirection = async (directoryPath: string): Promise<string[]> => {
	const files = await readdir(directoryPath);
	return files.map((file: string) => path.join(directoryPath, file));
};

/**
 * Get files content based on paths
 *
 * @param filesPaths - List of paths to files
 * @returns List of content of each file
 */
export const getFilesContent = async (filesPaths: readonly string[]): Promise<string[]> =>
	Promise.all(
		filesPaths.map(async (filePath) => {
			const fileContent = await readFile(filePath);
			return fileContent.toString();
		}),
	);

const isSnippet = (value: unknown): value is Snippet =>
	typeof value === 'object' && value !== null && 'prefix' in value && 'body' in value;

const isSnippetRecord = (value: unknown): value is Record<string, Snippet> =>
	typeof value === 'object' &&
	value !== null &&
	!Array.isArray(value) &&
	Object.values(value).every((entry: unknown) => isSnippet(entry));

/**
 * Parse the content of a snippet source file
 *
 * @param content - JSON content of the file
 * @returns Object with the snippets of the file
 */
const parseSnippets = (content: string): Record<string, Snippet> => {
	const json: unknown = JSON.parse(content);
	if (!isSnippetRecord(json))
		throw new TypeError('A snippet file needs a prefix and body per entry.');
	return json;
};

/**
 * Get all snippets in object format collected from files in one folder
 *
 * @param folderPath - Folder that contains snippets
 * @returns Object with all snippets
 */
export const getSnippetsFromFolder = async (
	folderPath: string,
): Promise<Record<string, Snippet>> => {
	const filesPaths = await getAllFilesInDirection(folderPath);
	const snippetFiles = filesPaths.filter((filePath) => filePath.endsWith(CODE_SNIPPETS_EXTENSION));
	const snippetsContent = await getFilesContent(snippetFiles);

	const snippetsObject: Record<string, Snippet> = {};
	for (const snippetContent of snippetsContent) {
		Object.assign(snippetsObject, parseSnippets(snippetContent));
	}

	return snippetsObject;
};

/**
 * Write a snippet object to a file in the output directory as a JSON file.
 *
 * @param file - The name of the output file (should include .json extension).
 * @param snippetObject - An object containing VS Code snippet definitions, keyed by snippet name.
 * @returns A Promise that resolves when the file has been written.
 */
export const writeSnippetFile = async (
	file: string,
	snippetObject: Readonly<Record<string, Snippet>>,
): Promise<void> => writeFile(`${OUTPUT_DIRECTORY}/${file}`, JSON.stringify({ ...snippetObject }));
