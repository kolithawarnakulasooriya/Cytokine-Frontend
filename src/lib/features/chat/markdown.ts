import { marked } from 'marked';
import DOMPurify from 'dompurify';
marked.use({ gfm: true, breaks: true, renderer: { html: () => '', image: () => '' } });
export function markdownTokens(content: string) {
  return marked.lexer(content);
}
export function safeMarkdown(content: string) {
  const html = marked.parse(content, { async: false });
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'em',
      'del',
      'blockquote',
      'ul',
      'ol',
      'li',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'pre',
      'code',
      'a',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
      'hr',
    ],
    ALLOWED_ATTR: ['href', 'title', 'start'],
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|[#/](?!\/))/i,
    ALLOW_DATA_ATTR: false,
  });
}
