import {
  createStatus,
  expect,
  MOCK_ACCOUNT,
  MOCK_ACCOUNT_ID,
  MOCK_INSTANCE,
  setupApp,
  test,
} from './fixtures';

function getGridColumnCount(node) {
  if (!node.classList.contains('timeline-stable-masonry')) return 0;
  const columns = getComputedStyle(node).gridTemplateColumns;
  return columns === 'none' ? 0 : columns.split(' ').length;
}

test('shows the desktop sidebar and Masonry home timeline', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await setupApp(page, {
    'v1/timelines/home': [createStatus({ id: 'masonry-status' })],
  });

  const sidebar = page.locator('.google-plus-sidebar');
  await expect(sidebar).toBeVisible();
  const localTimelineLink = sidebar.getByRole('link', {
    name: 'Local',
  });
  await expect(localTimelineLink).toHaveAttribute(
    'href',
    `#/${MOCK_INSTANCE}/p/l`,
  );
  await expect(sidebar.locator('.google-plus-sidebar-brand span')).toHaveCSS(
    'white-space',
    'nowrap',
  );

  const timeline = page.locator('#home-page ul.timeline');
  await expect(timeline).toBeVisible();
  await expect.poll(() => timeline.evaluate(getGridColumnCount)).toBe(3);
  await expect(timeline).toHaveClass(/timeline-stable-masonry/);
  await expect
    .poll(() =>
      timeline.evaluate((node) => getComputedStyle(node).paddingBlockStart),
    )
    .toBe('28px');

  await timeline.evaluate((node) => {
    for (let index = 0; index < 12; index++) {
      const item = document.createElement('li');
      item.className = 'timeline-item';
      item.style.height = '180px';
      item.style.contentVisibility = 'visible';
      item.textContent = 'Post';
      node.append(item);
    }
  });
  await expect
    .poll(() =>
      timeline.evaluate((node) =>
        Array.from(node.children).every(
          (item) => item.style.gridColumn && item.style.gridRow,
        ),
      ),
    )
    .toBe(true);
  await expect
    .poll(() =>
      timeline.evaluate((node) => {
        const firstTopByColumn = new Map();
        for (const item of node.querySelectorAll(':scope > li')) {
          if (item.classList.contains('timeline-item-carousel')) continue;
          const rect = item.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          const column = Math.round(rect.x);
          const top = Math.round(rect.y);
          firstTopByColumn.set(
            column,
            Math.min(firstTopByColumn.get(column) ?? Infinity, top),
          );
        }
        return firstTopByColumn.size;
      }),
    )
    .toBe(3);

  const initialPositions = await timeline.evaluate((node) =>
    Array.from(node.children, (item) => {
      const rect = item.getBoundingClientRect();
      return [Math.round(rect.x), Math.round(rect.y)];
    }),
  );
  await timeline.evaluate((node) => {
    for (let index = 0; index < 3; index++) {
      const item = document.createElement('li');
      item.style.height = '240px';
      item.style.contentVisibility = 'visible';
      item.textContent = 'Post';
      node.append(item);
    }
  });
  await expect
    .poll(() =>
      timeline.evaluate((node) =>
        Array.from(node.children)
          .slice(0, 13)
          .every((item) => item.style.gridRow),
      ),
    )
    .toBe(true);
  await expect
    .poll(() =>
      timeline.evaluate(
        (node, initialPositions) =>
          Array.from(node.children, (item) => {
            const rect = item.getBoundingClientRect();
            return [Math.round(rect.x), Math.round(rect.y)];
          })
            .slice(0, initialPositions.length)
            .every(
              ([x, y], index) =>
                x === initialPositions[index][0] &&
                y === initialPositions[index][1],
            ),
        initialPositions,
      ),
    )
    .toBe(true);

  await timeline.evaluate((node) => {
    const items = Array.from({ length: 9 }, (_, index) => {
      const item = document.createElement('li');
      item.className = 'timeline-item';
      item.style.height = '220px';
      item.style.contentVisibility = 'visible';
      item.textContent = `Post ${index}`;
      return item;
    });
    const carouselItem = document.createElement('li');
    carouselItem.className = 'timeline-item-carousel';
    carouselItem.style.height = '180px';
    carouselItem.textContent = 'Boost carousel';
    node.append(...items, carouselItem);
  });
  const carousel = timeline.locator('li.timeline-item-carousel').last();
  await carousel.evaluate((node) => node.scrollIntoView({ block: 'center' }));
  await expect
    .poll(() =>
      carousel.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        const timelineRect = node.parentElement.getBoundingClientRect();
        const style = getComputedStyle(node);
        return (
          Math.abs(rect.x - timelineRect.x) < 1 &&
          Math.abs(rect.width - timelineRect.width) < 1 &&
          style.gridColumn === '1 / -1' &&
          style.transform === 'none'
        );
      }),
    )
    .toBe(true);
});

test('respects the saved Masonry preference', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.addInitScript(() => {
    localStorage.setItem('googlePlusMasonry', 'false');
  });
  await setupApp(page, {
    'v1/timelines/home': [createStatus({ id: 'single-column-status' })],
  });

  const timeline = page.locator('#home-page ul.timeline');
  await expect(timeline).toBeVisible();
  await expect.poll(() => timeline.evaluate(getGridColumnCount)).toBe(0);
});

test('uses the short Catalan label for the local timeline', async ({
  page,
}) => {
  await setupApp(page);
  await page.evaluate(() => {
    localStorage.setItem('lang', 'ca-ES');
  });
  await page.reload();
  await page.waitForSelector('#app > *', { timeout: 20000 });

  await expect(page.locator('.google-plus-sidebar a[href$="/p/l"]')).toHaveText(
    'Línia local',
  );
});

test('keeps boost grouping off by default but lets the user enable it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await setupApp(page);

  await page
    .locator('.google-plus-sidebar')
    .getByRole('button', { name: 'Settings' })
    .click();
  await expect(
    page.getByRole('link', { name: 'Phanpy+ source repository' }),
  ).toHaveAttribute('href', 'https://github.com/bgta/PhanpyPlusConcept');
  await expect(page.getByRole('link', { name: 'MIT license' })).toHaveAttribute(
    'href',
    'https://github.com/bgta/PhanpyPlusConcept/blob/main/LICENSE',
  );
  await expect(
    page.getByRole('link', { name: 'Third-party assets and credits' }),
  ).toHaveAttribute(
    'href',
    'https://github.com/bgta/PhanpyPlusConcept#recursos-de-terceros',
  );
  const boostsCarousel = page
    .locator('label')
    .filter({ hasText: 'Boosts carousel' })
    .locator('input[type="checkbox"]');
  await expect(boostsCarousel).toBeVisible();
  await expect(boostsCarousel).not.toBeChecked();
  await boostsCarousel.check();
  await expect(boostsCarousel).toBeChecked();
});

test('switches from a single timeline to the desktop Masonry layout', async ({
  page,
}) => {
  await setupApp(page, {
    'v1/timelines/home': [createStatus({ id: 'responsive-status' })],
  });
  const sidebar = page.locator('.google-plus-sidebar');
  const timeline = page.locator('#home-page ul.timeline');

  await page.setViewportSize({ width: 1279, height: 900 });
  await expect(sidebar).toBeHidden();
  await expect.poll(() => timeline.evaluate(getGridColumnCount)).toBe(0);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(sidebar).toBeVisible();
  await expect.poll(() => timeline.evaluate(getGridColumnCount)).toBe(2);
});

test('keeps the mobile timeline single-column with no horizontal overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setupApp(page, {
    'v1/timelines/home': [createStatus({ id: 'mobile-status' })],
  });

  await expect(page.locator('.google-plus-sidebar')).toBeHidden();
  const timeline = page.locator('#home-page ul.timeline');
  await expect.poll(() => timeline.evaluate(getGridColumnCount)).toBe(0);
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    )
    .toBe(0);

  const fab = await page.locator('#compose-button').boundingBox();
  expect(fab).not.toBeNull();
  expect(fab.x + fab.width).toBeLessThanOrEqual(390);
  expect(fab.y + fab.height).toBeLessThanOrEqual(844);
});

test('keeps the sidebar selection active with or without the instance prefix', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await setupApp(page, {}, '/trending');

  const exploreLink = page
    .locator('.google-plus-sidebar')
    .getByRole('link', { name: 'Explore' });
  await expect(exploreLink).toHaveAttribute('aria-current', 'page');

  await page.evaluate((path) => {
    location.hash = path;
  }, `/${MOCK_INSTANCE}/trending`);
  await expect(exploreLink).toHaveAttribute('aria-current', 'page');
});

test('keeps the desktop sidebar interactive above secondary pages', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await setupApp(page, {}, '/fh');

  const sidebar = page.locator('.google-plus-sidebar');
  await expect(sidebar).toBeVisible();
  await expect(sidebar).toHaveCSS('z-index', '11');
  await expect(sidebar.getByRole('link', { name: 'Topics' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await sidebar.getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveURL(/#\/$/);
});

test('styles the account profile as a Material surface', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await setupApp(
    page,
    { [`v1/accounts/${MOCK_ACCOUNT_ID}`]: MOCK_ACCOUNT },
    `/${MOCK_INSTANCE}/a/${MOCK_ACCOUNT_ID}`,
  );

  const profileCard = page.locator(
    '.timeline-start .account-container:not(.mini)',
  );
  await expect(profileCard).toBeVisible();
  await expect
    .poll(() =>
      profileCard.evaluate((node) => getComputedStyle(node).borderRadius),
    )
    .toBe('2px');
  await expect
    .poll(() => profileCard.evaluate((node) => getComputedStyle(node).margin))
    .toBe('16px');
});

test('styles people and topic search results as cards', async ({ page }) => {
  await setupApp(
    page,
    {
      'v2/search*': {
        accounts: [MOCK_ACCOUNT],
        hashtags: [{ name: 'mastodon', history: [] }],
        statuses: [],
        collections: [],
      },
    },
    '/search?q=test',
  );

  const accountCard = page
    .locator('#search-page ul.accounts-list > li')
    .first();
  await expect(accountCard).toBeVisible();
  await expect(accountCard).toHaveCSS('border-radius', '2px');
  await expect(accountCard).toHaveCSS('background-color', 'rgb(255, 255, 255)');

  const hashtagCard = page
    .locator('#search-page ul.link-list.hashtag-list li a')
    .first();
  await expect(hashtagCard).toBeVisible();
  await expect(hashtagCard).toHaveCSS('border-radius', '2px');
  await expect(hashtagCard).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});

test('keeps the Android PWA share target and install icons', async ({
  page,
}) => {
  await setupApp(page);
  const manifestHref = await page
    .locator('link[rel="manifest"]')
    .getAttribute('href');
  expect(manifestHref).toBeTruthy();

  const manifest = await page.evaluate(async (href) => {
    const response = await fetch(href);
    return response.json();
  }, manifestHref);

  expect(manifest).toMatchObject({
    name: 'Phanpy+',
    short_name: 'Phanpy+',
    share_target: {
      action: './share',
      method: 'POST',
      params: {
        title: 'title',
        text: 'text',
        url: 'url',
        files: [
          {
            name: 'files',
            accept: ['image/*', 'video/*', 'audio/*'],
          },
        ],
      },
    },
  });
  expect(manifest.icons).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        src: 'logo-plus-192.png',
        sizes: '192x192',
        purpose: 'any',
      }),
      expect.objectContaining({
        src: 'logo-plus-512.png',
        sizes: '512x512',
        purpose: 'any',
      }),
      expect.objectContaining({
        src: 'logo-plus-maskable-512.png',
        sizes: '512x512',
        purpose: 'maskable',
      }),
    ]),
  );
});

test('prefills the composer with shared text, URL, and image data', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const imageBytes = Uint8Array.from(
      atob('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='),
      (character) => character.charCodeAt(0),
    );
    Object.assign(window, {
      __SHARED_DATA__: {
        initialText:
          'Shared title\n\nShared text\n\nhttps://example.com/article',
        files: [new File([imageBytes], 'shared.gif', { type: 'image/gif' })],
      },
    });
  });
  await setupApp(page);
  await page.locator('#compose-button').click();

  await expect(page.locator('#compose-container')).toBeVisible({
    timeout: 15000,
  });
  await expect(
    page.locator('#compose-container textarea.compose-field'),
  ).toHaveValue('Shared title\n\nShared text\n\nhttps://example.com/article');
  await expect(
    page.locator('#compose-container .media-attachment'),
  ).toHaveCount(1);
});
