/**
 * Server-only HTML sanitisation for CMS/blog rich content.
 *
 * The admin-authored article body is rendered with dangerouslySetInnerHTML on
 * the public site. Stored XSS is prevented at the trust boundary (API response)
 * with a strict allow-list, in addition to CSP.
 */

import sanitizeHtml from 'sanitize-html';

const ALLOWED_TAGS = [
  'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup', 'mark',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
  'a', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
  'div', 'span', 'dl', 'dt', 'dd',
];

const ALLOWED_ATTRIBUTES: sanitizeHtml.IOptions['allowedAttributes'] = {
  a: ['href', 'name', 'target', 'rel', 'title'],
  img: ['src', 'srcset', 'alt', 'title', 'width', 'height', 'loading'],
  code: ['class'],
  pre: ['class'],
  span: ['class'],
  div: ['class'],
  '*': ['id'],
};

const MAX_HTML_LENGTH = 500_000;

export function sanitizeRichHtml(input: unknown): string {
  if (typeof input !== 'string') return '';
  const limited = input.length > MAX_HTML_LENGTH ? input.slice(0, MAX_HTML_LENGTH) : input;
  return sanitizeHtml(limited, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRIBUTES,
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      img: ['http', 'https'],
    },
    allowProtocolRelative: false,
    disallowedTagsMode: 'discard',
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', {
        rel: 'noopener noreferrer nofollow',
      }),
      img: sanitizeHtml.simpleTransform('img', {
        loading: 'lazy',
      }),
    },
    // Drop any style/event handler attributes outright.
    parser: {
      lowerCaseTags: true,
    },
  });
}

export function stripHtml(input: unknown, maxLength = 500): string {
  if (typeof input !== 'string') return '';
  const withoutTags = sanitizeHtml(input, {
    allowedTags: [],
    allowedAttributes: {},
    disallowedTagsMode: 'discard',
  });
  return withoutTags.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}
