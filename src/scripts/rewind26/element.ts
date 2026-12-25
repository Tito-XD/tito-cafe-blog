/** A missing film control is a template error. Report its selector immediately. */
export function required<T extends Element>(
	root: ParentNode,
	selector: string,
): T {
	const el = root.querySelector<T>(selector);
	if (!el) throw new Error(`Missing REWIND control ${selector}`);
	return el;
}
