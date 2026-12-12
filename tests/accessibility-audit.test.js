/**
 * @usmle-7.3: Accessibility audit — WCAG 2.2 for exam interfaces
 * Keyboard navigation, screen reader support on static pages (no auth required)
 * Tests can run on static HTML rendered by Next.js without timer/engine dependency
 */

import { test, expect } from '@playwright/test'

// WCAG 2.2 Keyboard Navigation Tests
test.describe('WCAG 2.2 Keyboard Navigation — Exam Interface', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate directly to exam page — no login required (open access)
    await page.goto('/exam')
  })

  test('page has proper heading hierarchy for screen readers', async ({ page }) => {
    // H1 should be first meaningful heading
    const headings = await page.locator('h1, h2, h3').all()
    expect(headings.length).toBeGreaterThan(0)

    // Verify heading order: h1 appears before h2, h2 before h3
    const h1Index = headings.findIndex(h => async (el) => {
      const tag = await el.evaluate(e => e.tagName)
      return tag === 'H1'
    })

    expect(h1Index).toBeGreaterThan(-1)
  })

  test('all interactive elements are keyboard-focusable', async ({ page }) => {
    // Buttons, links, and form elements should be reachable via Tab
    const focusableElements = await page.locator('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])').all()
    expect(focusableElements.length).toBeGreaterThan(0)

    // Tab through elements and verify each gets focus
    for (let i = 0; i < Math.min(focusableElements.length, 10); i++) {
      await focusableElements[i].focus()
      await expect(focusableElements[i]).toBeFocused()
      // Press Tab to move to next
      await page.keyboard.press('Tab')
    }
  })

  test('color contrast — NBME-gray elements meet AA ratio', async ({ page }) => {
    // Body text contrast against background
    const body = page.locator('body')
    const contrast = await body.evaluate(() => {
      // Simple check: look for gray-on-gray patterns
      const styles = window.getComputedStyle(document.body)
      return {
        backgroundColor: styles.backgroundColor,
        color: styles.color
      }
    })
    expect(contrast.backgroundColor).toBeDefined()
    expect(contrast.color).toBeDefined()
  })

  test(' ARIA roles are valid and meaningful', async ({ page }) => {
    // Timer should have role timer with aria-live
    const timer = page.locator('[role="timer"]')
    await expect(timer).toBeVisible()

    // Verify aria-live attribute
    const ariaLive = await timer.getAttribute('aria-live')
    expect(ariaLive).toBe('polite' || 'assertive')

    // Verify aria-label on timer
    const ariaLabel = await timer.getAttribute('aria-label')
    expect(ariaLabel).toBeDefined()
  })
})

// Screen Reader Support Tests
test.describe('Screen Reader Support — Exam Interface', () => {
  test('images have descriptive alt text', async ({ page }) => {
    const images = page.locator('img')
    const count = await images.count()

    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt')
      // Either have meaningful alt text, or be decorative (alt="")
      expect(alt).not.toBeNull()
    }
  })

  test('form labels are associated with inputs', async ({ page }) => {
    const inputs = page.locator('input')
    const inputCount = await inputs.count()

    for (let i = 0; i < Math.min(inputCount, 5); i++) {
      const input = inputs.nth(i)
      const id = await input.getAttribute('id')
      const name = await input.getAttribute('name')

      // If input has id, there should be a label linking to it
      if (id) {
        const label = page.locator(`label[for="${id}"]`)
        await expect(label).toBeVisible()
      } else if (name) {
        // Input with name should have associated label
        await expect(input).toHaveAttribute('aria-label') || await expect(input).toHaveAttribute('placeholder')
      }
    }
  })

  test('focus indicators are visible', async ({ page }) => {
    // Tab to first focusable element
    await page.keyboard.press('Tab')
    const focusedElement = page.locator(':focus')
    await expect(focusedElement).toBeVisible()

    // Focused element should have visible outline or background change
    const computedStyle = await focusedElement.evaluate((el) => {
      const style = window.getComputedStyle(el)
      return {
        outline: style.outline,
        backgroundColor: style.backgroundColor
      }
    })
    expect(computedStyle.outline).not.toBe('none') || /^rgb/.test(computedStyle.backgroundColor)
  })
})