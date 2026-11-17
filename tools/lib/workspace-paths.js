'use strict';

const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const APP = path.join(ROOT, 'app');
const DATABASE = path.join(ROOT, 'database');
const SOURCES = path.join(DATABASE, 'sources');
const LEGACY_CATALOGS = path.join(DATABASE, 'legacy', 'catalogs');
const REPORTS = path.join(DATABASE, 'reports');
const SINGLE_HTML = path.join(ROOT, 'Material-Finder.html');

const SOURCE_PACKAGES = Object.freeze({
  frenzelitFull: path.join(SOURCES, 'frenzelit', 'full-catalog'),
  frenzelitGasketSheet: path.join(SOURCES, 'frenzelit', 'gasket-sheet'),
  garlockReview: path.join(SOURCES, 'garlock', 'review'),
  jeil: path.join(SOURCES, 'jeil', 'catalogue'),
  taehwa: path.join(SOURCES, 'taehwa', 'catalogue'),
  tombo: path.join(SOURCES, 'tombo', 'catalogue'),
  valqua: path.join(SOURCES, 'valqua', 'catalogue')
});

const REPORT_FILES = Object.freeze({
  dropProducts: path.join(REPORTS, 'maintenance', 'drop-products-report.json'),
  pruneNonSheet: path.join(REPORTS, 'maintenance', 'prune-non-sheet-report.json'),
  frenzelitImport: path.join(REPORTS, 'imports', 'frenzelit-import-report.json'),
  jeilImport: path.join(REPORTS, 'imports', 'jeil-import-report.json'),
  jpKrReimport: path.join(REPORTS, 'imports', 'jp-kr-reimport-report.json'),
  deploymentVerification: path.join(REPORTS, 'verification', 'material-finder-deployment-verification.json'),
  webRepairChecks: path.join(REPORTS, 'verification', 'material-finder-web-repair-checks.json')
});

module.exports = {
  ROOT,
  APP,
  DATABASE,
  SOURCES,
  LEGACY_CATALOGS,
  REPORTS,
  SINGLE_HTML,
  SOURCE_PACKAGES,
  REPORT_FILES
};

