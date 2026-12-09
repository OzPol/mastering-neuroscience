import { posix } from 'node:path';
import MarkdownIt from 'markdown-it';
import GithubSlugger from 'github-slugger';

export const markdown = new MarkdownIt({ html: true, linkify: false });
export const escape = (value: string) => markdown.utils.escapeHtml(value);
export const anchor = (value: string) => new GithubSlugger().slug(value);

export const pagePath = (source: string) =>
  source.endsWith('README.md') ? source.replace(/README\.md$/, 'index.html') : source.replace(/\.md$/, '/index.html');

interface RenderEnvironment {
  source: string;
  slugger: GithubSlugger;
}

export function render(body: string, source = 'README.md') {
  const html = markdown.render(body, { source, slugger: new GithubSlugger() });
  return html.replace(/<a name="([a-z0-9-]+)"><\/a>/g, '<a id="$1" name="$1"></a>');
}

markdown.renderer.rules.heading_open = (tokens, index, options, env, renderer) => {
  const context = env as RenderEnvironment | undefined;
  if (context) tokens[index].attrSet('id', context.slugger.slug(tokens[index + 1].content));
  return renderer.renderToken(tokens, index, options);
};
markdown.renderer.rules.link_open = (tokens, index, options, env, renderer) => {
  const token = tokens[index];
  const context = env as RenderEnvironment | undefined;
  const href = String(token.attrGet('href') ?? '');
  const [file, hash] = href.split('#', 2);
  if (context && file && !file.includes(':') && file.endsWith('.md')) {
    const sourceDirectory = posix.dirname(context.source);
    const pageDirectory = posix.dirname(pagePath(context.source));
    const to = pagePath(posix.normalize(posix.join(sourceDirectory, file)));
    token.attrSet('href', posix.relative(pageDirectory, to) + (hash ? `#${hash}` : ''));
  }
  return renderer.renderToken(tokens, index, options);
};

const renderImage = markdown.renderer.rules.image!;
markdown.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const token = tokens[index];
  const context = env as RenderEnvironment | undefined;
  const path = String(token.attrGet('src') ?? '');
  if (context && path && !/^(?:[a-z][a-z0-9+.-]*:|[/#])/i.test(path)) {
    const target = posix.normalize(posix.join(posix.dirname(context.source), path));
    token.attrSet('src', posix.relative(posix.dirname(pagePath(context.source)), target));
  }
  return renderImage(tokens, index, options, env, renderer);
};
