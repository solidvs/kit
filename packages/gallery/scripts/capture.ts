/**
 * Screenshots every gallery section, light and dark, plus the interaction states that only exist
 * after a hover, a click or a keyboard focus. Usage: `node scripts/capture.ts <out-dir>` against a
 * running preview (`pnpm build && pnpm preview`, port 5180). Uses the installed Google Chrome, so no
 * browser download is needed.
 */
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, type Page } from 'playwright-core';

const BASE = process.env.GALLERY_URL ?? 'http://localhost:5180';
const outDir = process.argv[2];
if (!outDir) throw new Error('Usage: node scripts/capture.ts <out-dir>');

const FREEZE = `*,*::before,*::after{transition-duration:0s!important;transition-delay:0s!important;animation-duration:0s!important;animation-delay:0s!important;caret-color:transparent!important}`;

type Shot = { name: string; section: string; act?: (page: Page) => Promise<void>; fullPage?: boolean };

const SHOTS: Shot[] = [
  { name: 'shell', section: 'shell' },
  { name: 'shell-home', section: 'shell-home' },
  { name: 'buttons', section: 'buttons', fullPage: true },
  { name: 'typography', section: 'typography', fullPage: true },
  { name: 'lozenges', section: 'lozenges', fullPage: true },
  { name: 'status-badges', section: 'status-badges', fullPage: true },
  { name: 'avatars', section: 'avatars', fullPage: true },
  { name: 'layout', section: 'layout', fullPage: true },
  { name: 'icons', section: 'icons', fullPage: true },
  { name: 'html', section: 'html', fullPage: true },
  {
    name: 'shell-nav-hover',
    section: 'shell-home',
    act: (page) => page.getByRole('link', { name: 'Integrações' }).hover(),
  },
  {
    name: 'shell-projects-hover',
    section: 'shell-home',
    act: (page) => page.getByRole('button', { name: 'Projetos', exact: true }).hover(),
  },
  {
    name: 'shell-profile-menu',
    section: 'shell-home',
    act: async (page) => {
      await page.getByRole('button', { name: 'Conta de Ana Souza' }).click();
      await page.getByRole('menuitemradio').first().waitFor();
    },
  },
  { name: 'shell-minimal', section: 'shell-minimal' },
  { name: 'forms', section: 'forms', fullPage: true },
  {
    name: 'forms-select-open',
    section: 'forms',
    act: async (page) => {
      await page.getByRole('combobox', { name: 'Transportadora' }).click();
      await page.getByRole('option').first().waitFor();
    },
  },
  {
    name: 'forms-search-select-open',
    section: 'forms',
    act: async (page) => {
      await page.getByRole('combobox', { name: 'Cidade' }).click();
      await page.keyboard.type('pa');
      await page.getByRole('option').first().waitFor();
    },
  },
  {
    name: 'forms-date-picker-open',
    section: 'forms',
    act: async (page) => {
      await page.getByRole('button', { name: 'Abrir calendário' }).first().click();
      await page.getByRole('grid').waitFor();
    },
  },
  { name: 'table', section: 'table', fullPage: true },
  {
    name: 'table-row-hover',
    section: 'table',
    act: (page) => page.getByRole('row', { name: 'Abrir nota 104533' }).hover(),
  },
  { name: 'messages', section: 'messages', fullPage: true },
  { name: 'record', section: 'record', fullPage: true },
  { name: 'choices', section: 'choices', fullPage: true },
  {
    name: 'confirm-open',
    section: 'choices',
    act: async (page) => {
      await page.getByRole('button', { name: 'Remover ligação' }).click();
      await page.getByRole('alertdialog').waitFor();
    },
  },
  { name: 'standalone', section: 'standalone' },
  {
    name: 'shell-tooltip',
    section: 'shell-home',
    act: async (page) => {
      await page.getByRole('button', { name: 'Notificações' }).hover();
      await page.getByRole('tooltip').waitFor();
    },
  },
  {
    name: 'shell-collapsed',
    section: 'shell-home',
    act: async (page) => {
      await page.getByRole('button', { name: 'Recolher barra lateral' }).click();
      await page.mouse.move(900, 600);
    },
  },
  {
    name: 'shell-focus',
    section: 'shell-home',
    act: async (page) => {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
    },
  },
  {
    name: 'buttons-hover',
    section: 'buttons',
    act: (page) => page.getByRole('button', { name: 'Primário' }).hover(),
  },
  {
    name: 'board-card-hover',
    section: 'shell',
    act: (page) => page.getByRole('listitem', { name: 'Tela de deploys' }).hover(),
  },
  {
    name: 'project-tab-hover',
    section: 'shell',
    act: (page) => page.getByRole('tab', { name: 'Lista' }).hover(),
  },
  { name: 'area', section: 'area' },
  {
    name: 'area-modal',
    section: 'area-modal',
    act: (page) => page.getByRole('dialog').waitFor(),
  },
  {
    name: 'area-tab-hover',
    section: 'area',
    act: (page) => page.getByRole('link', { name: 'Lista' }).hover(),
  },
  {
    name: 'area-resource-hover',
    section: 'area',
    act: (page) => page.getByRole('link', { name: 'Estrutura', exact: true }).hover(),
  },
  {
    name: 'search-focus',
    section: 'shell',
    act: (page) => page.getByRole('textbox', { name: 'Pesquisar' }).focus(),
  },
  { name: 'page-header', section: 'page-header' },
  {
    name: 'page-header-scrolled',
    section: 'page-header',
    act: (page) => page.locator('main').evaluate((main) => main.scrollTo(0, 500)),
  },
  {
    name: 'page-header-filter-open',
    section: 'page-header',
    act: async (page) => {
      await page.getByRole('button', { name: 'Situação' }).click();
      await page.getByRole('checkbox').first().waitFor();
    },
  },
  {
    name: 'page-header-period-open',
    section: 'page-header',
    act: async (page) => {
      await page.getByRole('button', { name: 'Emissão' }).click();
      await page.getByRole('button', { name: 'Aplicar' }).waitFor();
    },
  },
  {
    name: 'page-header-more-open',
    section: 'page-header',
    act: async (page) => {
      await page.getByRole('button', { name: 'Mais', exact: true }).click();
      await page.getByRole('menuitemcheckbox').first().waitFor();
    },
  },
  { name: 'page-header-filtered', section: 'page-header-filtered' },
  { name: 'page-header-tabs', section: 'page-header-tabs' },
  { name: 'page-header-wide', section: 'page-header-wide' },
  {
    name: 'page-header-wide-scrolled',
    section: 'page-header-wide',
    act: async (page) => {
      await page.locator('main').evaluate((main) => main.scrollTo(0, 500));
      await page.locator('.ui-dynamic-table__scroll').evaluate((box) => box.scrollTo(240, 0));
    },
  },
  { name: 'page-header-root', section: 'page-header-root' },
];

async function main() {
  await mkdir(outDir!, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome' });
  const only = process.env.ONLY?.split(',');
  try {
    for (const mode of ['light', 'dark'] as const) {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 2,
        colorScheme: mode,
        reducedMotion: 'reduce',
        locale: 'pt-BR',
        timezoneId: 'America/Sao_Paulo',
      });
      for (const shot of SHOTS) {
        if (only && !only.includes(shot.name)) continue;
        const page = await context.newPage();
        // The calendar marks today: a fixed clock keeps the screenshots the same on any day.
        await page.clock.setFixedTime(new Date('2026-12-10T12:00:00-03:00'));
        await page.goto(`${BASE}/?section=${shot.section}&mode=${mode}`, { waitUntil: 'networkidle' });
        await page.addStyleTag({ content: FREEZE });
        await page.evaluate(() => document.fonts.ready);
        if (shot.act) await shot.act(page);
        await page.waitForTimeout(400);
        const file = join(outDir!, `${shot.name}.${mode}.png`);
        await page.screenshot({ path: file, fullPage: shot.fullPage ?? false });
        console.log(file);
        await page.close();
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

await main();
