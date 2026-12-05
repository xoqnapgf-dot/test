import type { Chapter } from './types';
import { ch00 } from './ch00';
import { ch01 } from './ch01';
import { ch02 } from './ch02';
import { ch03 } from './ch03';
import { ch04 } from './ch04';
import { ch05 } from './ch05';
import { ch06 } from './ch06';
import { ch07 } from './ch07';
import { ch08 } from './ch08';
import { ch09 } from './ch09';
import { ch10 } from './ch10';
import { ch11 } from './ch11';
import { ch12 } from './ch12';

export const NOVEL_META = {
  title: '绝对无限的误投',
  subtitle: '1900 年，康托尔收到一份文本',
  form: '世界线模拟 · 中篇小说',
  premise:
    '1900 年 3 月，丧子三月、正在病中的格奥尔格·康托尔，收到一个没有寄件人的包裹：里面是一份完整的英文文稿——《衡天多维战力量级体系》第六版，从一只昆虫的焦耳数，一直量到莱因哈特基数。文稿的来历始终不明。本书只模拟一件事：他会怎样读它，以及这十八年的阅读，会怎样落在他真实的人生里。',
};

export const CHAPTERS: Chapter[] = [
  ch00, ch01, ch02, ch03, ch04, ch05, ch06,
  ch07, ch08, ch09, ch10, ch11, ch12,
];

export type { Chapter, Marginalium } from './types';
