import type {APIRoute, GetStaticPaths, InferGetStaticPropsType} from 'astro';
import {getCollection} from 'astro:content';
import {renderSocialPreview} from '../../social-preview';

export const getStaticPaths = (async () =>
  (await getCollection('docs')).map((entry) => ({
    params: {path: `${entry.id}.png`},
    props: {entry},
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<InferGetStaticPropsType<typeof getStaticPaths>> = async ({props}) =>
  new Response(await renderSocialPreview(props.entry), {headers: {'Content-Type': 'image/png'}});
