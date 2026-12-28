import Link from '@docusaurus/Link';
import {getCollection} from 'astro:content';
import {Database} from 'bun:sqlite';
import 'uno.css';
import 'uno:components.css';
import {registerSW} from 'virtual:pwa-register';
import {goto} from '$app/navigation';

export const value = [Link, getCollection, Database, registerSW, goto];
