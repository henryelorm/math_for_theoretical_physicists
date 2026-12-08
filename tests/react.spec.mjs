import { test, expect } from '@playwright/test';
import { lessons } from '../src/book/lessons.js';

const key = 'foundations-mathematics-book-v1';

test('legacy notes, answers, assistance and review flags survive migration and reload', async ({ page }) => {
  await page.addInitScript(({ key }) => {
    if (!localStorage.getItem(key)) localStorage.setItem('older-mathematics-book-v1', JSON.stringify({ version: 1, records: { 1: { notes: '<b>Legacy notes</b>', answers: { statement: 1 }, reviewed: true, assisted: true } } }));
  }, { key });
  await page.goto('/#lesson/1');
  await expect(page.locator('#notes')).toHaveValue('<b>Legacy notes</b>');
  await expect(page.locator('#review-button')).toHaveText('Reopen for further study');
  await expect(page.locator('#first-attempts')).toContainText('First attempt not recorded');
  await page.locator('#notes').fill('Edited notes with <script>plain text</script>');
  await page.reload();
  await expect(page.locator('#notes')).toHaveValue('Edited notes with <script>plain text</script>');
  await expect(page.locator('#notes script')).toHaveCount(0);
  await expect(page.locator('#progress')).toHaveAttribute('value', '1');
});

test('quizzes preserve the first attempt, gate review, track assistance and export the record', async ({ page }) => {
  await page.goto('/#lesson/1');
  await expect(page.locator('#review-button')).toBeDisabled();
  const first = lessons[1].questions[0];
  await page.locator(`[data-question="${first.id}"] input[value="${(first.answer + 1) % first.options.length}"]`).check();
  await page.locator(`[data-question="${first.id}"] button[type=submit]`).click();
  await expect(page.locator(`#feedback-${first.id}`)).toHaveClass(/incorrect/);
  for (const question of lessons[1].questions) {
    await page.locator(`[data-question="${question.id}"] input[value="${question.answer}"]`).check();
    await page.locator(`[data-question="${question.id}"] button[type=submit]`).click();
  }
  await page.locator('#reflection').fill('Definitions fix meanings, axioms state assumptions, and theorems require proofs.');
  await page.locator('[data-hint]').first().locator('summary').click();
  await expect(page.locator('#assistance')).toContainText('Assistance used');
  await expect(page.locator('#review-button')).toBeEnabled();
  await page.locator('#review-button').click();
  await expect(page.locator('#progress')).toHaveAttribute('value', '1');
  await expect(page.locator('#first-attempts')).toContainText('Incorrect');
  const download = page.waitForEvent('download');
  await page.locator('#export').click();
  const exported = await download;
  const { readFile } = await import('node:fs/promises');
  const data = JSON.parse(await readFile(await exported.path(), 'utf8'));
  expect(data.records[1].reviewed).toBe(true);
  expect(data.records[1].firstAnswers[first.id]).not.toBe(first.answer);
  await page.reload();
  await expect(page.locator('#review-button')).toHaveText('Reopen for further study');
});

test('all authored lessons load their visuals and retain independent notebooks', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#lesson/1');
  for (let id = 1; id <= 12; id++) {
    await page.evaluate(id => { location.hash = `#lesson/${id}`; }, id);
    await expect(page.locator('.kicker').first()).toHaveText(`Lesson ${id}`);
    await expect(page.locator('.quiz')).toHaveCount(4);
    await expect(page.locator('[data-visual], [data-proof-visual]')).not.toHaveCount(0);
    await page.locator('#notes').fill(`Notebook for lesson ${id}`);
    await page.locator('[data-solution]').first().locator('summary').click();
    await expect(page.locator('#assistance')).toContainText('Assistance used');
  }
  await page.goto('/#lesson/1');
  await expect(page.locator('#notes')).toHaveValue('Notebook for lesson 1');
  await page.goto('/#lesson/12');
  await expect(page.locator('#notes')).toHaveValue('Notebook for lesson 12');
  await page.locator('.lesson-pagination a').last().click();
  await expect(page.locator('h2').first()).toHaveText('Lesson not yet available');
  expect(errors).toEqual([]);
});

test('truth explorer covers all assignments and animation controls remain mounted while typing', async ({ page }) => {
  await page.goto('/#lesson/2');
  for (const p of [true, false]) for (const q of [true, false]) {
    for (const [name, value] of [['p', p], ['q', q]]) {
      const button = page.locator(`[data-toggle=${name}]`);
      if (await button.getAttribute('aria-pressed') !== String(value)) await button.click();
    }
    await expect(page.locator('.active-row td')).toHaveText([p, q, !p, p && q, p || q, !p || q].map(value => value ? 'T' : 'F'));
  }
  const visual = page.locator('[data-visual="implication"]');
  await visual.locator('[data-next]').click();
  const step = await visual.getAttribute('data-step');
  await page.locator('#notes').fill('Typing should leave visual state intact.');
  await expect(visual).toHaveAttribute('data-step', step);
  await page.locator('.skip').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await expect(page).toHaveURL(/#lesson\/2$/);
});

test('search, contents and hash navigation work with direct links and browser back', async ({ page }) => {
  await page.goto('/#lesson/3');
  await expect(page.locator('h1')).toContainText('Quantifiers');
  await page.locator('#search').fill('determinants');
  await expect(page.locator('#chapter-list')).toContainText('237');
  await page.locator('#chapter-list a').first().click();
  await expect(page.locator('h1')).toContainText('Determinants');
  await page.goBack();
  await expect(page.locator('h1')).toContainText('Quantifiers');
  await page.locator('.book-nav a[href="#contents"]').click();
  await expect(page.locator('.catalog a')).toHaveCount(238);
});

test('theme persists, print stays light and narrow screens do not overflow', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/#lesson/1');
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.locator('#menu').click();
    await expect(page.locator('.sidebar')).toHaveClass(/is-open/);
    await page.keyboard.press('Escape');
    await expect(page.locator('.sidebar')).not.toHaveClass(/is-open/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.sidebar')).toBeHidden();
  await expect(page.locator('h1')).toBeVisible();
});

test('unavailable storage still permits quizzes, notes and export', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('Storage blocked'); };
    Storage.prototype.setItem = () => { throw new Error('Storage blocked'); };
  });
  await page.goto('/#lesson/1');
  await expect(page.locator('#storage-warning')).toBeVisible();
  await page.locator('#notes').fill('Unsaved notes remain usable.');
  const question = lessons[1].questions[0];
  await page.locator(`[data-question="${question.id}"] input[value="${question.answer}"]`).check();
  await page.locator(`[data-question="${question.id}"] button[type=submit]`).click();
  await expect(page.locator(`#feedback-${question.id}`)).toHaveClass(/correct/);
  const pending = page.waitForEvent('download');
  await page.locator('#export').click();
  expect((await pending).suggestedFilename()).toBe('foundations-mathematics-study-record.json');
});
