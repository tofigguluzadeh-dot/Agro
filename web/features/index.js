// AgroPulse funksiya modulları. Hər modul (CX) => {id,label,vis,load,view,click,submit,change,after,alerts,i18n} qaytarır.
import tasks from "./tasks.js";
import payroll from "./payroll.js";
import machines from "./machines.js";
import seasons from "./seasons.js";
import report from "./report.js";
import notify from "./notify.js";
import security from "./security.js";
import backup from "./backup.js";
import offline from "./offline.js";
import settings from "./settings.js";
export const FEATURES=[tasks,payroll,machines,seasons,report,notify,security,backup,offline,settings];
