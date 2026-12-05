/**
 * 参考文献库。key 用于正文中的 [[key]] 引注标记。
 * short + year 生成正文内的“作者-年份”引注；full 为参考文献条目。
 */
export interface Ref {
  key: string;
  short: string;
  year: string;
  full: string;
}

export const refs: Ref[] = [
  {
    key: "adorno",
    short: "Adorno et al.",
    year: "1950",
    full: "Adorno, T. W., Frenkel-Brunswik, E., Levinson, D. J., & Sanford, R. N. (1950). The authoritarian personality. Harper & Brothers.",
  },
  {
    key: "anderson",
    short: "Anderson",
    year: "1983",
    full: "Anderson, B. (1983). Imagined communities: Reflections on the origin and spread of nationalism. Verso.",
  },
  {
    key: "asch",
    short: "Asch",
    year: "1951",
    full: "Asch, S. E. (1951). Effects of group pressure upon the modification and distortion of judgments. In H. Guetzkow (Ed.), Groups, leadership and men (pp. 177–190). Carnegie Press.",
  },
  {
    key: "berlin",
    short: "Berlin",
    year: "1969",
    full: "Berlin, I. (1969). Two concepts of liberty. In Four essays on liberty (pp. 118–172). Oxford University Press.",
  },
  {
    key: "billig",
    short: "Billig",
    year: "1995",
    full: "Billig, M. (1995). Banal nationalism. Sage.",
  },
  {
    key: "festinger",
    short: "Festinger",
    year: "1957",
    full: "Festinger, L. (1957). A theory of cognitive dissonance. Stanford University Press.",
  },
  {
    key: "fromm",
    short: "Fromm",
    year: "1941",
    full: "Fromm, E. (1941). Escape from freedom. Farrar & Rinehart.",
  },
  {
    key: "gellner",
    short: "Gellner",
    year: "1983",
    full: "Gellner, E. (1983). Nations and nationalism. Cornell University Press.",
  },
  {
    key: "hayek",
    short: "Hayek",
    year: "1945",
    full: "Hayek, F. A. (1945). The use of knowledge in society. American Economic Review, 35(4), 519–530.",
  },
  {
    key: "hobsbawm",
    short: "Hobsbawm & Ranger",
    year: "1983",
    full: "Hobsbawm, E., & Ranger, T. (Eds.). (1983). The invention of tradition. Cambridge University Press.",
  },
  {
    key: "hogg",
    short: "Hogg",
    year: "2007",
    full: "Hogg, M. A. (2007). Uncertainty–identity theory. Advances in Experimental Social Psychology, 39, 69–126.",
  },
  {
    key: "janis",
    short: "Janis",
    year: "1972",
    full: "Janis, I. L. (1972). Victims of groupthink: A psychological study of foreign-policy decisions and fiascoes. Houghton Mifflin.",
  },
  {
    key: "jostbanaji",
    short: "Jost & Banaji",
    year: "1994",
    full: "Jost, J. T., & Banaji, M. R. (1994). The role of stereotyping in system-justification and the production of false consciousness. British Journal of Social Psychology, 33(1), 1–27.",
  },
  {
    key: "jost03",
    short: "Jost et al.",
    year: "2003",
    full: "Jost, J. T., Glaser, J., Kruglanski, A. W., & Sulloway, F. J. (2003). Political conservatism as motivated social cognition. Psychological Bulletin, 129(3), 339–375.",
  },
  {
    key: "kahan13",
    short: "Kahan",
    year: "2013",
    full: "Kahan, D. M. (2013). Ideology, motivated reasoning, and cognitive reflection. Judgment and Decision Making, 8(4), 407–424.",
  },
  {
    key: "kahan17",
    short: "Kahan et al.",
    year: "2017",
    full: "Kahan, D. M., Peters, E., Dawson, E. C., & Slovic, P. (2017). Motivated numeracy and enlightened self-government. Behavioural Public Policy, 1(1), 54–86.",
  },
  {
    key: "kahneman",
    short: "Kahneman",
    year: "2011",
    full: "Kahneman, D. (2011). Thinking, fast and slow. Farrar, Straus and Giroux.",
  },
  {
    key: "kant",
    short: "Kant",
    year: "1784",
    full: "Kant, I. (1784). Beantwortung der Frage: Was ist Aufklärung? Berlinische Monatsschrift, 4, 481–494.",
  },
  {
    key: "kruglanski",
    short: "Kruglanski & Webster",
    year: "1996",
    full: "Kruglanski, A. W., & Webster, D. M. (1996). Motivated closing of the mind: “Seizing” and “freezing.” Psychological Review, 103(2), 263–283.",
  },
  {
    key: "kunda",
    short: "Kunda",
    year: "1990",
    full: "Kunda, Z. (1990). The case for motivated reasoning. Psychological Bulletin, 108(3), 480–498.",
  },
  {
    key: "mill",
    short: "Mill",
    year: "1859",
    full: "Mill, J. S. (1859). On liberty. John W. Parker and Son.",
  },
  {
    key: "orwell",
    short: "Orwell",
    year: "1945",
    full: "Orwell, G. (1945). Notes on nationalism. Polemic, 1, 1–7.",
  },
  {
    key: "popper",
    short: "Popper",
    year: "1945",
    full: "Popper, K. R. (1945). The open society and its enemies. Routledge.",
  },
  {
    key: "rokeach",
    short: "Rokeach",
    year: "1960",
    full: "Rokeach, M. (1960). The open and closed mind: Investigations into the nature of belief systems and personality systems. Basic Books.",
  },
  {
    key: "sunstein",
    short: "Sunstein",
    year: "2002",
    full: "Sunstein, C. R. (2002). The law of group polarization. Journal of Political Philosophy, 10(2), 175–195.",
  },
  {
    key: "taber",
    short: "Taber & Lodge",
    year: "2006",
    full: "Taber, C. S., & Lodge, M. (2006). Motivated skepticism in the evaluation of political beliefs. American Journal of Political Science, 50(3), 755–769.",
  },
  {
    key: "tajfel",
    short: "Tajfel & Turner",
    year: "1979",
    full: "Tajfel, H., & Turner, J. C. (1979). An integrative theory of intergroup conflict. In W. G. Austin & S. Worchel (Eds.), The social psychology of intergroup relations (pp. 33–47). Brooks/Cole.",
  },
  {
    key: "tetlock",
    short: "Tetlock",
    year: "2003",
    full: "Tetlock, P. E. (2003). Thinking the unthinkable: Sacred values and taboo cognitions. Trends in Cognitive Sciences, 7(7), 320–324.",
  },
  {
    key: "turner",
    short: "Turner et al.",
    year: "1987",
    full: "Turner, J. C., Hogg, M. A., Oakes, P. J., Reicher, S. D., & Wetherell, M. S. (1987). Rediscovering the social group: A self-categorization theory. Blackwell.",
  },
];

export const refMap: Record<string, Ref> = Object.fromEntries(
  refs.map((r) => [r.key, r]),
);

/** 参考文献按作者字母序排列 */
export const sortedRefs: Ref[] = [...refs].sort((a, b) =>
  a.full.localeCompare(b.full, "en"),
);
