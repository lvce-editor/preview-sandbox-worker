/* eslint-disable @cspell/spellchecker */
// Common HTML attributes that are safe to allow by default
const commonAllowedAttributes = new Set([
  // Global attributes
  'id',
  'title',
  'tabindex',
  'class',
  'style',
  'lang',
  'dir',
  'hidden',
  'contenteditable',
  'draggable',
  'spellcheck',
  'translate',
  'role',

  // Form input attributes
  'disabled',
  'name',
  'type',
  'value',
  'placeholder',
  'required',
  'readonly',
  'checked',
  'autofocus',
  'autocomplete',
  'multiple',
  'accept',
  'min',
  'max',
  'step',
  'pattern',
  'maxlength',
  'minlength',
  'size',
  'rows',
  'cols',
  'wrap',
  'inputmode',

  // Form attributes
  'action',
  'method',
  'enctype',
  'target',
  'novalidate',
  'form',

  // Link attributes
  'href',
  'rel',
  'download',
  'hreflang',

  // Image attributes
  'src',
  'alt',
  'width',
  'height',
  'loading',
  'decoding',
  'crossorigin',
  'srcset',
  'sizes',

  // Media attributes
  'controls',
  'autoplay',
  'loop',
  'muted',
  'preload',
  'poster',

  // Table attributes
  'colspan',
  'rowspan',
  'headers',
  'scope',

  // List attributes
  'reversed',
  'start',

  // Other semantic attributes
  'open',
  'datetime',
  'cite',
  'for',
  'label',
])

const svgAllowedAttributes = new Set([
  'cx',
  'cy',
  'd',
  'fill',
  'fill-opacity',
  'fill-rule',
  'offset',
  'opacity',
  'points',
  'preserveAspectRatio',
  'r',
  'rx',
  'ry',
  'stop-color',
  'stop-opacity',
  'stroke',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-opacity',
  'stroke-width',
  'transform',
  'vector-effect',
  'viewBox',
  'x',
  'x1',
  'x2',
  'y',
  'y1',
  'y2',
])

export const isDefaultAllowedAttribute = (attributeName: string, defaultAllowedAttributes: readonly string[]): boolean => {
  return (
    attributeName.startsWith('data-') ||
    attributeName.startsWith('aria-') ||
    commonAllowedAttributes.has(attributeName) ||
    svgAllowedAttributes.has(attributeName) ||
    defaultAllowedAttributes.includes(attributeName)
  )
}
