// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cityOrder } from '../src/data/cities'
import { initTabs } from '../src/lib/tabs'

const tab = (key: string) => document.getElementById(`city-tab-${key}`)!
const press = (key: string, init: KeyboardEventInit = {}) =>
  document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }))
const selected = () =>
  Array.from(document.querySelectorAll('[role="tab"][aria-selected="true"]')).map((el) => el.id)

let onSelect: ReturnType<typeof vi.fn>

beforeEach(() => {
  document.body.innerHTML = `
    <div role="tablist">
      ${cityOrder.map((key, i) => `<button id="city-tab-${key}" role="tab" aria-selected="${i === 0}" aria-controls="city-panel">${key}</button>`).join('')}
    </div>
    <div id="city-panel" role="tabpanel" aria-labelledby="city-tab-${cityOrder[0]}"></div>`
  onSelect = vi.fn()
  initTabs(document.querySelector('[role="tablist"]'), onSelect)!(tab(cityOrder[0]))
  tab(cityOrder[0]).focus()
})

describe('City tabs keyboard and panel semantics (#9)', () => {
  it('keeps a single tab stop on the selected city without moving focus on load', () => {
    expect(cityOrder.map((key) => tab(key).tabIndex)).toEqual([0, -1, -1, -1])
    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it('moves focus, selection and the panel label together with the arrow keys', () => {
    press('ArrowDown')
    expect(document.activeElement).toBe(tab(cityOrder[1]))
    expect(selected()).toEqual([`city-tab-${cityOrder[1]}`])
    expect(tab(cityOrder[1]).tabIndex).toBe(0)
    expect(tab(cityOrder[0]).tabIndex).toBe(-1)
    expect(document.getElementById('city-panel')!.getAttribute('aria-labelledby')).toBe(`city-tab-${cityOrder[1]}`)
    expect(onSelect).toHaveBeenLastCalledWith(tab(cityOrder[1]))
    press('ArrowUp')
    expect(document.activeElement).toBe(tab(cityOrder[0]))
  })

  it('wraps at both ends and supports Home and End', () => {
    press('ArrowUp')
    expect(document.activeElement).toBe(tab(cityOrder[3]))
    press('ArrowDown')
    expect(document.activeElement).toBe(tab(cityOrder[0]))
    press('End')
    expect(document.activeElement).toBe(tab(cityOrder[3]))
    press('Home')
    expect(document.activeElement).toBe(tab(cityOrder[0]))
  })

  it('leaves other keys and browser shortcuts alone, and still selects on click', () => {
    expect(press('a')).toBe(true)
    expect(press('ArrowLeft', { altKey: true })).toBe(true)
    expect(selected()).toEqual([`city-tab-${cityOrder[0]}`])
    tab(cityOrder[2]).click()
    expect(selected()).toEqual([`city-tab-${cityOrder[2]}`])
  })

  it('does nothing when the tab list is missing', () => {
    expect(initTabs(null, onSelect)).toBeNull()
  })
})
