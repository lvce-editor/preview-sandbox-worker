import type { HtmlToken } from '../HtmlToken/HtmlToken.ts'
import * as Assert from '../Assert/Assert.ts'
import * as TokenType from '../HtmlTokenType/HtmlTokenType.ts'
import { UnexpectedTokenError } from '../UnexpectedTokenError/UnexpectedTokenError.ts'

const State = {
  AfterAttributeEqualSign: 8,
  AfterAttributeName: 7,
  AfterAttributeValueClosingQuote: 11,
  AfterAttributeValueInsideDoubleQuote: 10,
  AfterClosingTagName: 5,
  AfterClosingTagSlash: 4,
  AfterExclamationMark: 16,
  AfterOpeningAngleBracket: 2,
  InsideAttributeAfterDoubleQuote: 9,
  InsideComment: 17,
  InsideOpeningTag: 3,
  InsideOpeningTagAfterWhitespace: 6,
  InsideRawTextElement: 18,
  TopLevelContent: 1,
}

// Raw-text elements whose content should not be parsed as HTML
const RAW_TEXT_ELEMENTS = new Set(['script', 'style'])

const RE_ANGLE_BRACKET_OPEN = /^</
const RE_ANGLE_BRACKET_OPEN_TAG = /^<(?![\s%])/
const RE_ANGLE_BRACKET_CLOSE = /^>/
const RE_SLASH = /^\//
const RE_TAGNAME = /^[a-zA-Z\d$]+/
const RE_CONTENT = /^[^<>]+/
const RE_WHITESPACE = /^\s+/
const RE_ATTRIBUTE_NAME = /^[a-zA-Z\d-]+/
const RE_EQUAL_SIGN = /^=/
const RE_DOUBLE_QUOTE = /^"/
const RE_ATTRIBUTE_VALUE_INSIDE_DOUBLE_QUOTE = /^[^"\n]+/
const RE_TEXT = /^[^<>]+/
const RE_EXCLAMATION_MARK = /^!/
const RE_DASH_DASH = /^--/
const RE_DOCTYPE = /^doctype/i
const RE_BLOCK_COMMENT_CONTENT = /^[a-zA-Z\s]+/
const RE_COMMENT_END = /^-->/
const RE_TAG_TEXT = /^[^\s>]+/
const RE_ANY_TEXT = /^[^\n]+/
const RE_ATTRIBUTE_TEXT = /^[^<>/\s]+/
const RE_BLOCK_COMMENT_START = /^<!--/
const RE_SELF_CLOSING = /^\/>/

export const tokenizeHtml = (text: string): readonly HtmlToken[] => {
  Assert.string(text)
  let state = State.TopLevelContent
  let index = 0
  let next
  const tokens: HtmlToken[] = []
  let token: TokenType.HtmlTokenType
  let rawTextTagName = '' // Track which raw-text element we're inside
  while (index < text.length) {
    const part = text.slice(index)
    switch (state) {
      case State.AfterAttributeEqualSign:
        if ((next = RE_DOUBLE_QUOTE.exec(part))) {
          token = TokenType.AttributeQuoteStart
          state = State.InsideAttributeAfterDoubleQuote
        } else if ((next = RE_ANGLE_BRACKET_CLOSE.exec(part))) {
          token = TokenType.ClosingAngleBracket
          state = State.TopLevelContent
        } else if ((next = RE_ATTRIBUTE_TEXT.exec(part))) {
          token = TokenType.AttributeValue
          state = State.InsideOpeningTag
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.AfterAttributeName:
        if ((next = RE_EQUAL_SIGN.exec(part))) {
          token = TokenType.AttributeEqualSign
          state = State.AfterAttributeEqualSign
        } else if ((next = RE_ANGLE_BRACKET_CLOSE.exec(part))) {
          token = TokenType.ClosingAngleBracket
          state = State.TopLevelContent
        } else if ((next = RE_WHITESPACE.exec(part))) {
          token = TokenType.WhitespaceInsideOpeningTag
          state = State.InsideOpeningTagAfterWhitespace
        } else if ((next = RE_ANGLE_BRACKET_OPEN.exec(part))) {
          token = TokenType.OpeningAngleBracket
          state = State.AfterOpeningAngleBracket
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.AfterAttributeValueClosingQuote:
        if ((next = RE_ANGLE_BRACKET_CLOSE.exec(part))) {
          token = TokenType.ClosingAngleBracket
          state = State.TopLevelContent
        } else if ((next = RE_WHITESPACE.exec(part))) {
          token = TokenType.WhitespaceInsideOpeningTag
          state = State.InsideOpeningTagAfterWhitespace
        } else if ((next = RE_SELF_CLOSING.exec(part))) {
          token = TokenType.ClosingAngleBracket
          state = State.TopLevelContent
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.AfterAttributeValueInsideDoubleQuote:
        if ((next = RE_DOUBLE_QUOTE.exec(part))) {
          token = TokenType.AttributeQuoteEnd
          state = State.AfterAttributeValueClosingQuote
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.AfterClosingTagName:
        if ((next = RE_ANGLE_BRACKET_CLOSE.exec(part))) {
          token = TokenType.ClosingAngleBracket
          state = State.TopLevelContent
        } else if ((next = RE_WHITESPACE.exec(part))) {
          token = TokenType.Content
          state = State.TopLevelContent
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.AfterClosingTagSlash:
        if ((next = RE_TAGNAME.exec(part))) {
          token = TokenType.TagNameEnd
          state = State.AfterClosingTagName
        } else if ((next = RE_WHITESPACE.exec(part))) {
          token = TokenType.WhitespaceAfterClosingTagSlash
          state = State.TopLevelContent
        } else if ((next = RE_ANGLE_BRACKET_CLOSE.exec(part))) {
          token = TokenType.ClosingAngleBracket
          state = State.TopLevelContent
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.AfterExclamationMark:
        if ((next = RE_DASH_DASH.exec(part))) {
          token = TokenType.StartCommentDashes
          state = State.InsideComment
        } else if ((next = RE_DOCTYPE.exec(part))) {
          token = TokenType.Doctype
          state = State.InsideOpeningTag
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.AfterOpeningAngleBracket:
        if ((next = RE_TAGNAME.exec(part))) {
          token = TokenType.TagNameStart
          state = State.InsideOpeningTag
          // Track raw-text elements so we can switch to raw content mode after >
          if (RAW_TEXT_ELEMENTS.has(next[0].toLowerCase())) {
            rawTextTagName = next[0].toLowerCase()
          }
        } else if ((next = RE_SLASH.exec(part))) {
          token = TokenType.ClosingTagSlash
          state = State.AfterClosingTagSlash
        } else if ((next = RE_WHITESPACE.exec(part))) {
          token = TokenType.WhitespaceAfterOpeningTagOpenAngleBracket
          state = State.TopLevelContent
        } else if ((next = RE_ANGLE_BRACKET_CLOSE.exec(part))) {
          token = TokenType.ClosingAngleBracket
          state = State.TopLevelContent
        } else if ((next = RE_EXCLAMATION_MARK.exec(part))) {
          token = TokenType.ExclamationMark
          state = State.AfterExclamationMark
        } else if ((next = RE_ANY_TEXT.exec(part))) {
          token = TokenType.Text
          state = State.TopLevelContent
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.InsideAttributeAfterDoubleQuote:
        if ((next = RE_ATTRIBUTE_VALUE_INSIDE_DOUBLE_QUOTE.exec(text.slice(index)))) {
          token = TokenType.AttributeValue
          state = State.AfterAttributeValueInsideDoubleQuote
        } else if ((next = RE_DOUBLE_QUOTE.exec(part))) {
          token = TokenType.AttributeQuoteEnd
          state = State.AfterAttributeValueClosingQuote
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.InsideComment:
        if ((next = RE_BLOCK_COMMENT_CONTENT.exec(part))) {
          token = TokenType.Comment
          state = State.InsideComment
        } else if ((next = RE_COMMENT_END.exec(part))) {
          token = TokenType.EndCommentTag
          state = State.TopLevelContent
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.InsideOpeningTag:
        if ((next = RE_ANGLE_BRACKET_CLOSE.exec(part))) {
          token = TokenType.ClosingAngleBracket
          state = State.TopLevelContent
        } else if ((next = RE_WHITESPACE.exec(part))) {
          token = TokenType.WhitespaceInsideOpeningTag
          state = State.InsideOpeningTagAfterWhitespace
        } else if ((next = RE_TAG_TEXT.exec(part))) {
          token = TokenType.Text
          state = State.TopLevelContent
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.InsideOpeningTagAfterWhitespace:
        if ((next = RE_ATTRIBUTE_NAME.exec(part))) {
          token = TokenType.AttributeName
          state = State.AfterAttributeName
        } else if ((next = RE_ANGLE_BRACKET_CLOSE.exec(part))) {
          token = TokenType.ClosingAngleBracket
          state = State.TopLevelContent
        } else if ((next = RE_SELF_CLOSING.exec(part))) {
          token = TokenType.ClosingAngleBracket
          state = State.TopLevelContent
        } else if ((next = RE_TEXT.exec(part))) {
          token = TokenType.AttributeName
          state = State.AfterAttributeName
        } else {
          throw new UnexpectedTokenError()
        }
        break
      case State.InsideRawTextElement: {
        // Match everything up to the closing tag for the current raw-text element
        const closingTagPattern = new RegExp(`^([\\s\\S]*?)(<\\/${rawTextTagName}>)`, 'i')
        const rawMatch = part.match(closingTagPattern)
        if (rawMatch) {
          // Emit content before the closing tag (if any)
          if (rawMatch[1].length > 0) {
            tokens.push({
              text: rawMatch[1],
              type: TokenType.Content,
            })
            index += rawMatch[1].length
          }
          // Now emit the closing tag tokens: <, /, tagname, >
          // < token
          tokens.push({
            text: '<',
            type: TokenType.OpeningAngleBracket,
          })
          index += 1
          // / token
          tokens.push({
            text: '/',
            type: TokenType.ClosingTagSlash,
          })
          index += 1
          // tagname token
          tokens.push({
            text: rawTextTagName,
            type: TokenType.TagNameEnd,
          })
          index += rawTextTagName.length
          // > token
          tokens.push({
            text: '>',
            type: TokenType.ClosingAngleBracket,
          })
          index += 1
          rawTextTagName = ''
          state = State.TopLevelContent
          continue
        }
        // No closing tag found — consume everything as content
        next = [part]
        token = TokenType.Content
        rawTextTagName = ''
        state = State.TopLevelContent
        break
      }
      case State.TopLevelContent:
        if ((next = RE_ANGLE_BRACKET_OPEN_TAG.exec(part))) {
          token = TokenType.OpeningAngleBracket
          state = State.AfterOpeningAngleBracket
        } else if ((next = RE_CONTENT.exec(part))) {
          token = TokenType.Content
          state = State.TopLevelContent
        } else if ((next = RE_BLOCK_COMMENT_START.exec(part))) {
          token = TokenType.CommentStart
          state = State.InsideComment
        } else if ((next = RE_ANGLE_BRACKET_CLOSE.exec(part))) {
          token = TokenType.Content
          state = State.TopLevelContent
        } else if ((next = RE_ANGLE_BRACKET_OPEN.exec(part))) {
          token = TokenType.Text
          state = State.TopLevelContent
        } else {
          throw new UnexpectedTokenError()
        }
        break
      default:
        throw new UnexpectedTokenError()
    }
    const tokenText = next[0]
    // After closing angle bracket of a raw-text element opening tag,
    // switch to raw text content mode instead of top-level content
    if (rawTextTagName && token === TokenType.ClosingAngleBracket && state === State.TopLevelContent) {
      state = State.InsideRawTextElement
    }
    tokens.push({
      text: tokenText,
      type: token,
    })
    index += tokenText.length
  }
  return tokens
}
