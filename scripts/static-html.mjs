export function insertAppHtml(template, renderedHtml) {
  if (!template.includes('<!--app-html-->')) throw new Error('Missing static HTML insertion point.');
  return template.replace('<!--app-html-->', () => renderedHtml);
}
