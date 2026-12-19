// Tile registry, in README order. Each module exports tiles(ctx) -> [{key, slot, href?, alt, group?, draw(theme)}].
// `group` ties tiles into one README row-set; `slot` is the README width (see kit.mjs).
import * as hero from "./hero.mjs";
import * as stats from "./stats.mjs";
import * as activity from "./activity.mjs";
import * as languages from "./languages.mjs";
import * as wakatime from "./wakatime.mjs";
import * as history from "./history.mjs";
import * as oss from "./oss.mjs";
import * as nowCard from "./now.mjs";
import * as experience from "./experience.mjs";
import * as education from "./education.mjs";
import * as lists from "./lists.mjs";
import * as stack from "./stack.mjs";
import * as footer from "./footer.mjs";

export const MODULES = [hero, stats, activity, languages, wakatime, history, oss, nowCard, experience, education, lists, stack, footer];

export const allTiles = (ctx) => MODULES.flatMap((m) => m.tiles(ctx));
