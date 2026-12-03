const ZOOMABLE = '.prose img';

const dialog = document.createElement('dialog');
dialog.className = 'lightbox';
dialog.setAttribute('aria-label', 'Podgląd obrazka w powiększeniu');

const preview = document.createElement('img');
dialog.append(preview);
document.body.append(dialog);

const findSource = target => {
	const source = target.closest(ZOOMABLE);
	return source && !source.closest('a') ? source : null;
};

const open = source => {
	preview.src = source.currentSrc || source.src;
	preview.alt = source.alt;
	dialog.showModal();
};

export const prepareImages = root => {
	for (const image of root.querySelectorAll(ZOOMABLE)) {
		if (!findSource(image)) continue;
		image.tabIndex = 0;
		image.setAttribute('role', 'button');
		image.setAttribute('aria-haspopup', 'dialog');
	}
};

document.addEventListener('click', e => {
	if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

	const source = findSource(e.target);
	if (source) open(source);
});

document.addEventListener('keydown', e => {
	if (e.key !== 'Enter' && e.key !== ' ') return;

	const source = findSource(e.target);
	if (!source) return;

	e.preventDefault();
	open(source);
});

dialog.addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => preview.removeAttribute('src'));
