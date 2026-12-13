import pgPromise from 'pg-promise';
import { dbConfig } from './config.js';

const pgp = pgPromise();
export const db = pgp(dbConfig);
