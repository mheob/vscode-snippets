export interface Snippet {
	readonly body: string | readonly string[];
	readonly description?: string;
	readonly prefix: string;
}
