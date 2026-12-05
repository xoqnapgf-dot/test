export interface Marginalium {
  /** 在第几段（从 0 计）之后插入这条批注 */
  after: number;
  /** 康托尔的德文批注（模拟） */
  de: string;
  /** 中文译注 */
  zh: string;
}

export interface Chapter {
  id: string;
  /** 章回号，如「序章」「第一章」 */
  no: string;
  title: string;
  /** 时间与地点 */
  date: string;
  image?: string;
  imageCaption?: string;
  epigraph?: { text: string; from: string };
  /**
   * 正文段落。前缀约定：
   * 「> 」英文引文（那份文本的英译节录）
   * 「§ 」世界线模拟记录
   * 「✉ 」书信
   * 「—」场景分隔
   */
  paras: string[];
  marginalia?: Marginalium[];
}
