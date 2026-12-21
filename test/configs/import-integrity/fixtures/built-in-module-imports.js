import {readFileSync} from 'node:fs';
import {getCollection} from 'astro:content';
import {test} from 'bun:test';
import {DurableObject} from 'cloudflare:workers';
import {goto} from '$app/navigation';

export const value = [readFileSync, getCollection, test, DurableObject, goto];
