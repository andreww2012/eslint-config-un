import fs from 'node:fs/promises';
import regularFont from '@fontsource/dm-sans/files/dm-sans-latin-400-normal.woff2?inline';
import boldFont from '@fontsource/dm-sans/files/dm-sans-latin-700-normal.woff2?inline';
import codeFont from '@fontsource/google-sans-code/files/google-sans-code-latin-400-normal.woff2?inline';
import titleFont from '@fontsource/momo-trust-display/files/momo-trust-display-latin-400-normal.woff2?inline';
import {publicDir, srcDir} from 'astro:config/server';
import type {CollectionEntry} from 'astro:content';
import satori from 'satori';
import sharp from 'sharp';
import rootPackageJson from '../../package.json' with {type: 'json'};
import {fillPluginCount} from './data/plugin-count';
import {SOCIAL_PREVIEW_SIZE} from './data/social-previews';

type Style = Readonly<Record<string, number | string>>;
type Child = string | {type: string; props: Record<string, unknown>};

const box = (style: Style, ...children: readonly Child[]): Child => ({
  type: 'div',
  props: {style: {display: 'flex', ...style}, children: [...children]},
});

const image = (src: string, width: number, height: number): Child => ({
  type: 'img',
  props: {src, width, height, style: {objectFit: 'contain'}},
});

const decodeDataUri = (uri: string) => Buffer.from(uri.slice(uri.indexOf(',') + 1), 'base64');

const readAsDataUri = async (url: URL) => {
  const type = url.pathname.endsWith('.svg') ? 'svg+xml' : 'png';
  return `data:image/${type};base64,${await fs.readFile(url, 'base64')}`;
};

const readLogo = () => readAsDataUri(new URL('./assets/eslint-config-un.svg', srcDir));

// The dark theme of the site
const COLORS = {
  background: '#17181c',
  title: '#ffffff',
  text: '#c1c3c8',
  quietText: '#8a8e99',
  siteName: '#ade3fb',
} as const;

const renderHeader = (logo: string) =>
  box(
    {alignItems: 'center', gap: 24, color: COLORS.siteName, fontSize: 36, fontWeight: 700},
    image(logo, 50, 64),
    rootPackageJson.name,
  );

// The colors of the logo
const STRIPES = [
  {color: '#1196d0', width: 220},
  {color: '#da4eb0', width: 120},
  {color: '#749720', width: 60},
] as const;

const LONG_TITLE_LENGTH = 24;

// The fonts have no emoji
const EMOJI_REGEX = /\p{Extended_Pictographic}\u{FE0F}?\s*/gu;

const renderFooter = () =>
  box(
    {
      justifyContent: 'space-between',
      alignItems: 'center',
      color: COLORS.quietText,
      fontSize: 28,
    },
    box(
      {gap: 14},
      ...STRIPES.map(({color, width}) =>
        box({width, height: 14, borderRadius: 7, backgroundColor: color}),
      ),
    ),
    new URL(rootPackageJson.homepage).host,
  );

const renderText = (title: Child, description: string) =>
  box(
    {flexDirection: 'column', gap: 28},
    title,
    box(
      {display: 'block', lineClamp: 3, color: COLORS.text, fontSize: 36, lineHeight: 1.4},
      description,
    ),
  );

const PADDING_PX = 72;

const CODE_FONT = 'Google Sans Code';
const TITLE_FONT = 'Momo Trust Display';

const TEXT_FONT = 'DM Sans';

const renderPage = async ({data: frontmatter}: CollectionEntry<'docs'>) => {
  const {configKey, heading, pluginPrefix, title, titleIcon} = frontmatter;
  const identifier = configKey ?? pluginPrefix;
  const titleText = heading ?? title;
  return box(
    {flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%'},
    renderHeader(await readLogo()),
    renderText(
      box(
        {alignItems: 'center', gap: 32},
        ...(titleIcon
          ? [
              box(
                {padding: 14, borderRadius: 20, backgroundColor: '#ffffff'},
                image(await readAsDataUri(new URL(`.${titleIcon}`, publicDir)), 76, 76),
              ),
            ]
          : []),
        box(
          {flexWrap: 'wrap', alignItems: 'baseline', columnGap: 28, flexShrink: 1},
          box(
            {
              color: COLORS.title,
              fontSize: titleText.length > LONG_TITLE_LENGTH ? 68 : 84,
              fontFamily: TITLE_FONT,
              lineHeight: 1.15,
            },
            titleText,
          ),
          ...(identifier
            ? [box({color: COLORS.quietText, fontSize: 40, fontFamily: CODE_FONT}, identifier)]
            : []),
        ),
      ),
      (frontmatter.description || '').replaceAll(EMOJI_REGEX, ''),
    ),
    renderFooter(),
  );
};

const HTML_TAG_REGEX = /<[^<>]+>/g;

const renderLandingPage = async ({data}: CollectionEntry<'docs'>) =>
  box(
    {justifyContent: 'space-between', alignItems: 'center', width: '100%', height: '100%'},
    box(
      {width: 660},
      renderText(
        box({color: COLORS.title, fontFamily: TITLE_FONT, fontSize: 80}, data.title),
        // It may have links
        fillPluginCount(
          data.hero?.tagline?.replaceAll(HTML_TAG_REGEX, '') || data.description || '',
        ),
      ),
    ),
    image(await readLogo(), 320, 410),
  );

/**
 * Draws the preview of a page as a PNG image
 */
export const renderSocialPreview = async (entry: CollectionEntry<'docs'>) => {
  const pageContent = await (entry.data.hero ? renderLandingPage(entry) : renderPage(entry));
  const svg = await satori(
    box(
      {
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        padding: PADDING_PX,
        backgroundColor: COLORS.background,
        fontFamily: TEXT_FONT,
      },
      pageContent,
    ),
    {
      ...SOCIAL_PREVIEW_SIZE,
      fonts: [
        {name: TEXT_FONT, data: decodeDataUri(regularFont), weight: 400},
        {name: TEXT_FONT, data: decodeDataUri(boldFont), weight: 700},
        {name: CODE_FONT, data: decodeDataUri(codeFont), weight: 400},
        {name: TITLE_FONT, data: decodeDataUri(titleFont), weight: 400},
      ],
    },
  );
  return await sharp(Buffer.from(svg)).png({palette: true}).toBuffer();
};
