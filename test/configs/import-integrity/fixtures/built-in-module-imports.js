import {readFileSync} from 'node:fs';
import {getCollection} from 'astro:content';
import {test} from 'bun:test';
import {DurableObject} from 'cloudflare:workers';

export const value = [readFileSync, getCollection, test, DurableObject];
