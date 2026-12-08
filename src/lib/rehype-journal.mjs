// Turns plain Markdown into journal formatting, so authors never write code:
//
//  * A line that starts with "Figure 1." under an image becomes its caption.
//  * A line that starts with "Table 1." above a table becomes its caption, and
//    a line that starts with "Note." under the table becomes the table note.
//  * Wide tables scroll sideways on phones instead of breaking the page.
//  * Everything under a "References" heading gets a hanging indent.
//  * "- [ ] something" becomes a checklist people can tick.
//  * [BOARD TO CONFIRM] is highlighted so nobody forgets it.
//  * Notes written <!-- like this --> are removed.
//
// It also stops the build if an image has no description (needed by people who
// use screen readers), if an equation cannot be read, or if an article contains
// an email address (privacy).

const isElement = (node, ...tags) => node?.type === 'element' && tags.includes(node.tagName);
const isBlank = (node) => node?.type === 'text' && !node.value.trim();
const isNote = (node) => node.type === 'raw' && /^\s*<!--[\s\S]*-->\s*$/.test(node.value);
const element = (tagName, properties, children) => ({ type: 'element', tagName, properties, children });

function textOf(node) {
  if (node.type === 'text') return node.value;
  return (node.children ?? []).map(textOf).join('');
}

function walk(node, visit) {
  for (const child of node.children ?? []) {
    visit(child, node);
    walk(child, visit);
  }
}

/** The next node that is not just empty space, and where it is. */
function nextAfter(nodes, index) {
  let next = index + 1;
  while (isBlank(nodes[next])) next++;
  return { node: nodes[next], index: next };
}

const onlyImage = (node) => {
  if (!isElement(node, 'p')) return false;
  const inside = node.children.filter((child) => !isBlank(child));
  return inside.length === 1 && isElement(inside[0], 'img');
};
const startsWith = (node, pattern) => isElement(node, 'p') && pattern.test(textOf(node).trim());

/** Makes the "Figure 1." part of a caption stand out. */
function captionChildren(paragraph) {
  const [first, ...rest] = paragraph.children;
  const match = first?.type === 'text' && first.value.match(/^\s*((?:Figure|Table)\s+\w+[.:]?)([\s\S]*)$/);
  if (!match) return paragraph.children;
  return [element('strong', {}, [{ type: 'text', value: match[1] }]), { type: 'text', value: match[2] }, ...rest];
}

const scrollBox = (table, labelledBy) =>
  element(
    'div',
    {
      className: ['table-scroll'],
      role: 'region',
      tabIndex: 0,
      ...(labelledBy ? { ariaLabelledBy: [labelledBy] } : { ariaLabel: 'Table' }),
    },
    [table],
  );

function groupFiguresAndTables(nodes) {
  const result = [];
  let tableCount = 0;
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const next = nextAfter(nodes, i);

    if (onlyImage(node) && startsWith(next.node, /^Figure\s+\w+/)) {
      const image = node.children.find((child) => isElement(child, 'img'));
      result.push(element('figure', {}, [image, element('figcaption', {}, captionChildren(next.node))]));
      i = next.index;
    } else if (startsWith(node, /^Table\s+\w+/) && isElement(next.node, 'table')) {
      const id = `table-caption-${++tableCount}`;
      const children = [element('figcaption', { id }, captionChildren(node)), scrollBox(next.node, id)];
      i = next.index;
      const note = nextAfter(nodes, i);
      if (startsWith(note.node, /^Note\./)) {
        children.push(element('p', { className: ['table-note'] }, note.node.children));
        i = note.index;
      }
      result.push(element('figure', { className: ['table-figure'] }, children));
    } else if (isElement(node, 'table')) {
      result.push(scrollBox(node));
    } else {
      result.push(node);
    }
  }
  return result;
}

function markReferences(nodes) {
  let inside = false;
  for (const node of nodes) {
    if (isElement(node, 'h1', 'h2', 'section')) {
      inside = isElement(node, 'h2') && /^(references|works cited)$/i.test(textOf(node).trim());
    } else if (inside && isElement(node, 'p')) {
      node.properties.className = ['reference'];
    }
  }
}

function makeChecklist(item) {
  const box = item.children.find((child) => isElement(child, 'input'));
  if (!box) return;
  const label = item.children.filter((child) => child !== box);
  item.children = [
    element('label', {}, [
      element('input', { type: 'checkbox', checked: box.properties.checked }, []),
      element('span', {}, label),
    ]),
  ];
}

function highlightNotes(parent) {
  parent.children = parent.children.flatMap((child) => {
    if (child.type !== 'text' || !child.value.includes('[BOARD TO CONFIRM]')) return child;
    return child.value.split(/(\[BOARD TO CONFIRM\])/).map((value) =>
      value === '[BOARD TO CONFIRM]'
        ? element('mark', { className: ['to-confirm'] }, [{ type: 'text', value }])
        : { type: 'text', value },
    );
  });
}

export default function rehypeJournal() {
  return (tree, file) => {
    const path = decodeURIComponent(String(file.path ?? ''));
    const name = path.replace(/^.*\/content\//, 'content/');

    if (name.startsWith('content/articles/')) {
      const email = textOf(tree).match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/);
      if (email) {
        throw new Error(
          `${name} contains an email address (${email[0]}). To protect students, articles never show emails. Delete it.`,
        );
      }
    }

    walk(tree, (node) => {
      if (isElement(node, 'img') && !node.properties.alt?.trim()) {
        throw new Error(
          `An image in ${name} has no description (${node.properties.src}). ` +
            'Write one between the square brackets: ![What the image shows](../images/file.png)',
        );
      }
      if (isElement(node, 'span') && node.properties.className?.includes('katex-error')) {
        throw new Error(
          `${name} has an equation the site cannot read: ${textOf(node)}\n${node.properties.title ?? ''}\n` +
            'Fix the equation. If you meant a dollar sign and not math, write \\$ instead of $.',
        );
      }
      if (isElement(node, 'span') && node.properties.className?.includes('katex-display')) {
        node.properties.tabIndex = 0; // Lets keyboard users scroll a wide equation on a small screen.
      }
      if (isElement(node, 'li') && node.properties.className?.includes('task-list-item')) makeChecklist(node);
      if (node.children && !isElement(node, 'code', 'pre', 'mark')) highlightNotes(node);
    });

    tree.children = groupFiguresAndTables(tree.children.filter((node) => !isNote(node)));
    markReferences(tree.children);
  };
}
