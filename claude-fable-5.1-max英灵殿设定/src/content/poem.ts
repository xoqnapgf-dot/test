export type PoemLine = {
  text: string;
  tones: string; // 平/仄 五字
  skill: string; // 对应的式
  rhyme?: boolean;
  broken?: boolean;
  note?: string;
};

export const poem: { title: string; lines: PoemLine[] } = {
  title: "自度",
  lines: [
    { text: "天书落人颈", tones: "平平仄平仄", skill: "视", note: "特拗，合规" },
    { text: "寸铁削虚名", tones: "仄仄仄平平", skill: "削", rhyme: true },
    { text: "痛刻皮为简", tones: "仄仄平平仄", skill: "刻" },
    { text: "债偿铢必衡", tones: "仄平平仄平", skill: "偿", rhyme: true, note: "孤平自救" },
    { text: "泉分无问姓", tones: "平平平仄仄", skill: "泉" },
    { text: "户启不须盟", tones: "仄仄仄平平", skill: "户", rhyme: true },
    { text: "负石千回堕", tones: "仄仄平平仄", skill: "负" },
    { text: "予一人自倾", tones: "平仄平仄平", skill: "予", rhyme: true, broken: true, note: "出律，不救" },
  ],
};
