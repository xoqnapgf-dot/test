import intro from "../article/00-intro.txt?raw";
import tax from "../article/01-tax.txt?raw";
import inflation from "../article/02-inflation.txt?raw";
import election from "../article/03-election.txt?raw";
import regulation from "../article/04-regulation.txt?raw";
import prison from "../article/05-prison.txt?raw";
import death from "../article/06-death.txt?raw";
import conscription from "../article/07-conscription.txt?raw";
import borders from "../article/08-borders.txt?raw";
import citizenship from "../article/09-citizenship.txt?raw";
import coda from "../article/10-coda.txt?raw";
import sources from "../article/sources.txt?raw";

export const ARTICLES: Record<string, string> = {
  intro,
  tax,
  inflation,
  election,
  regulation,
  prison,
  death,
  conscription,
  borders,
  citizenship,
  coda,
};

export const SOURCES_RAW = sources;
