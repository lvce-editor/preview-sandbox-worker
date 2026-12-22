import { expect, test } from '@jest/globals'
import * as GetTopLevelFunctionNames from '../src/parts/GetTopLevelFunctionNames/GetTopLevelFunctionNames.ts'

test('getTopLevelFunctionNames - empty script', () => {
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames('')).toStrictEqual([])
})

test('getTopLevelFunctionNames - single function declaration', () => {
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames('function hello() {}')).toStrictEqual(['hello'])
})

test('getTopLevelFunctionNames - multiple function declarations', () => {
  const script = `function foo() {}
function bar() {}`
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames(script)).toStrictEqual(['foo', 'bar'])
})

test('getTopLevelFunctionNames - function with underscore name', () => {
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames('function _private() {}')).toStrictEqual(['_private'])
})

test('getTopLevelFunctionNames - function with dollar sign name', () => {
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames('function $helper() {}')).toStrictEqual(['$helper'])
})

test('getTopLevelFunctionNames - function after semicolon', () => {
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames('var x = 1; function test() {}')).toStrictEqual(['test'])
})

test('getTopLevelFunctionNames - no function declarations', () => {
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames('var x = 1; var y = 2;')).toStrictEqual([])
})

test('getTopLevelFunctionNames - arrow function is not matched', () => {
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames('const fn = () => {}')).toStrictEqual([])
})

test('getTopLevelFunctionNames - function expression is not matched', () => {
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames('const fn = function() {}')).toStrictEqual([])
})

test('getTopLevelFunctionNames - function with body content', () => {
  const script = `function greet() {
  return "hello";
}`
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames(script)).toStrictEqual(['greet'])
})

test('getTopLevelFunctionNames - functions separated by newlines', () => {
  const script = `function a() {}

function b() {}

function c() {}`
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames(script)).toStrictEqual(['a', 'b', 'c'])
})

test('getTopLevelFunctionNames - nested function should not be included', () => {
  const script = `function outer() {
  function inner() {}
}`
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames(script)).toStrictEqual(['outer'])
})

test('getTopLevelFunctionNames - multiple nested functions', () => {
  const script = `function outer() {
  function inner1() {}
  function inner2() {}
}
function topLevel() {}`
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames(script)).toStrictEqual(['outer', 'topLevel'])
})

test('getTopLevelFunctionNames - deeply nested functions', () => {
  const script = `function a() {
  function b() {
    function c() {}
  }
}
function d() {}`
  expect(GetTopLevelFunctionNames.getTopLevelFunctionNames(script)).toStrictEqual(['a', 'd'])
})
