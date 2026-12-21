/**
 * ==============================================================================
 * BUMP-VERSION.JS — Otomatisasi SemVer, Build Info & Global Cache Busting
 * POS & E-Commerce Percetakan Terpadu - Songer Creative
 * ==============================================================================
 *
 * Penggunaan:
 *   npm run bump-assets                      -> Naikkan PATCH (1.0.x) + timestamp WIB
 *   npm run bump-assets -- --minor           -> Naikkan MINOR (1.x.0) + timestamp WIB
 *   npm run bump-assets -- --major           -> Naikkan MAJOR (x.0.0) + timestamp WIB
 *   node scripts/bump-version.js [--minor|--major|--patch] [<versi-aset-kustom>]
 *
 * Fitur:
 *   1. Membaca & menaikkan versi SemVer di package.json (default PATCH).
 *   2. Menghitung timestamp build WIB (UTC+7) berformat YYYYMMDDHHmm.
 *   3. Menulis/memperbarui js/version.js (window.APP_VERSION & window.APP_BUILD).
 *   4. Menyinkronkan field "version" pada manifest.json.
 *   5. Menyeragamkan seluruh query string .css?v=... dan .js?v=... di file HTML aktif.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

// 1. Fungsi penentu timestamp build WIB (UTC+7)
function getTimestamp() {
  const now = new Date();
  const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
  const wibDate = new Date(utcMs + (7 * 3600000));

  const yyyy = wibDate.getFullYear();
  const mm = String(wibDate.getMonth() + 1).padStart(2, '0');
  const dd = String(wibDate.getDate()).padStart(2, '0');
  const hh = String(wibDate.getHours()).padStart(2, '0');
  const min = String(wibDate.getMinutes()).padStart(2, '0');

  return `${yyyy}${mm}${dd}${hh}${min}`;
}

function parseSemVer(versionStr) {
  const match = String(versionStr || '').trim().match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!match) return { major: 1, minor: 0, patch: 0, isValid: false };
  return {
    major: parseInt(match[1], 10),
    minor: parseInt(match[2], 10),
    patch: parseInt(match[3], 10),
    isValid: true
  };
}

function bumpSemVer(currentVersion, bumpType = 'patch') {
  const parsed = parseSemVer(currentVersion);
  if (bumpType === 'major') {
    return `${parsed.major + 1}.0.0`;
  }
  if (bumpType === 'minor') {
    return `${parsed.major}.${parsed.minor + 1}.0`;
  }
  return `${parsed.major}.${parsed.minor}.${parsed.patch + 1}`;
}

function parseBumpOptions(argv = process.argv.slice(2), explicitArg) {
  const args = explicitArg !== undefined ? [String(explicitArg)] : argv;
  let bumpType = 'patch';
  let customAssetTag = '';

  args.forEach(raw => {
    const token = String(raw || '').trim();
    if (!token) return;
    if (token === '--major' || token === 'major') {
      bumpType = 'major';
    } else if (token === '--minor' || token === 'minor') {
      bumpType = 'minor';
    } else if (token === '--patch' || token === 'patch') {
      bumpType = 'patch';
    } else if (!token.startsWith('--')) {
      customAssetTag = token;
    }
  });

  return { bumpType, customAssetTag };
}

function writeJsonPreservingFormat(filePath, dataObj, fallbackRaw = '') {
  const hasCRLF = fallbackRaw.includes('\r\n');
  const endsWithNewline = fallbackRaw.endsWith('\n');
  let serialized = JSON.stringify(dataObj, null, 2);
  if (hasCRLF) {
    serialized = serialized.replace(/\n/g, '\r\n');
  }
  if (endsWithNewline || !fallbackRaw) {
    serialized += hasCRLF ? '\r\n' : '\n';
  }
  fs.writeFileSync(filePath, serialized, 'utf8');
}

function syncPackageVersion(bumpType = 'patch', baseDir = ROOT_DIR) {
  const pkgPath = path.join(baseDir, 'package.json');
  const raw = fs.readFileSync(pkgPath, 'utf8');
  const pkg = JSON.parse(raw);
  const previousVersion = parseSemVer(pkg.version).isValid ? String(pkg.version).trim() : '1.0.0';
  const nextVersion = bumpSemVer(previousVersion, bumpType);
  pkg.version = nextVersion;
  writeJsonPreservingFormat(pkgPath, pkg, raw);
  return { previousVersion, nextVersion, pkgPath };
}

function writeVersionJs(appVersion, buildTimestamp, baseDir = ROOT_DIR) {
  const versionJsPath = path.join(baseDir, 'js', 'version.js');
  const content =
    `window.APP_VERSION = '${appVersion}';\n` +
    `window.APP_BUILD = '${buildTimestamp}';\n`;
  fs.writeFileSync(versionJsPath, content, 'utf8');
  return versionJsPath;
}

function syncManifestVersion(appVersion, baseDir = ROOT_DIR) {
  const manifestPath = path.join(baseDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) return null;
  const raw = fs.readFileSync(manifestPath, 'utf8');
  const manifest = JSON.parse(raw);

  if (Object.prototype.hasOwnProperty.call(manifest, 'version')) {
    manifest.version = appVersion;
    writeJsonPreservingFormat(manifestPath, manifest, raw);
  } else {
    const ordered = {};
    let inserted = false;
    Object.keys(manifest).forEach(key => {
      ordered[key] = manifest[key];
      if (key === 'short_name') {
        ordered.version = appVersion;
        inserted = true;
      }
    });
    if (!inserted) {
      ordered.version = appVersion;
    }
    writeJsonPreservingFormat(manifestPath, ordered, raw);
  }
  return manifestPath;
}

function resolveTargetVersion(customArg, appVersion, timestamp) {
  const arg = customArg !== undefined ? String(customArg).trim() : '';
  if (arg) return arg;
  if (appVersion && timestamp) return `${appVersion}-${timestamp}`;
  return timestamp || getTimestamp();
}

// 2. Fungsi pengumpul seluruh file HTML proyek
function collectTargetHtmlFiles(baseDir = ROOT_DIR) {
  const files = [];

  if (fs.existsSync(baseDir)) {
    const rootEntries = fs.readdirSync(baseDir).sort();
    rootEntries.forEach(entry => {
      const fullPath = path.join(baseDir, entry);
      if (entry.toLowerCase().endsWith('.html') && fs.statSync(fullPath).isFile()) {
        files.push(entry);
      }
    });
  }

  const candidateSubFiles = [
    path.join('superadmin', 'superadmin.html')
  ];

  candidateSubFiles.forEach(subFile => {
    const fullPath = path.join(baseDir, subFile);
    if (fs.existsSync(fullPath) && !files.includes(subFile)) {
      files.push(subFile);
    }
  });

  return files;
}

// 3. Eksekusi auto-versioning SemVer + penyeragaman versi query string
function bumpAssets(targetArg) {
  const { bumpType, customAssetTag } = parseBumpOptions(process.argv.slice(2), targetArg);
  const timestamp = getTimestamp();
  const { previousVersion, nextVersion } = syncPackageVersion(bumpType, ROOT_DIR);
  writeVersionJs(nextVersion, timestamp, ROOT_DIR);
  const manifestUpdated = syncManifestVersion(nextVersion, ROOT_DIR);

  const assetVersion = resolveTargetVersion(customAssetTag, nextVersion, timestamp);
  const htmlFiles = collectTargetHtmlFiles(ROOT_DIR);

  console.log('\n' + '='.repeat(66));
  console.log(' 🚀 BUMP-VERSION: SemVer & Cache Busting Automator (Songer Creative)');
  console.log(` 📦 SemVer       : ${previousVersion} -> ${nextVersion} (${bumpType.toUpperCase()})`);
  console.log(` 🕒 Build Stamp  : ${timestamp}`);
  console.log(` 🏷️  Target Aset  : ?v=${assetVersion}`);
  console.log('='.repeat(66));
  console.log(` [✓] package.json                 : version -> ${nextVersion}`);
  console.log(` [✓] js/version.js                : APP_VERSION=${nextVersion}, APP_BUILD=${timestamp}`);
  if (manifestUpdated) {
    console.log(` [✓] manifest.json                : version -> ${nextVersion}`);
  }

  const versionRegex = /(\.(?:css|js)\?v=)[0-9a-zA-Z._-]+/g;
  let totalFilesUpdated = 0;
  let totalAssetsUpdated = 0;

  htmlFiles.forEach(relativeFilePath => {
    const fullPath = path.join(ROOT_DIR, relativeFilePath);
    if (!fs.existsSync(fullPath)) return;

    const originalContent = fs.readFileSync(fullPath, 'utf8');
    const matches = originalContent.match(versionRegex) || [];

    if (matches.length === 0) {
      console.log(` [-] ${relativeFilePath.padEnd(28)} : (Tidak ada aset dengan query ?v=...)`);
      return;
    }

    const updatedContent = originalContent.replace(versionRegex, `$1${assetVersion}`);
    fs.writeFileSync(fullPath, updatedContent, 'utf8');

    totalFilesUpdated++;
    totalAssetsUpdated += matches.length;

    console.log(` [✓] ${relativeFilePath.padEnd(28)} : ${matches.length.toString().padStart(2, ' ')} aset diseragamkan -> ?v=${assetVersion}`);
  });

  console.log('='.repeat(66));
  console.log(` ✨ Selesai! Versi ${nextVersion} (build ${timestamp}) aktif di ${totalFilesUpdated} file HTML (${totalAssetsUpdated} aset).`);
  console.log('='.repeat(66) + '\n');

  return {
    previousVersion,
    appVersion: nextVersion,
    buildTimestamp: timestamp,
    version: assetVersion,
    totalFilesUpdated,
    totalAssetsUpdated
  };
}

if (require.main === module) {
  bumpAssets();
}

module.exports = {
  bumpAssets,
  getTimestamp,
  parseSemVer,
  bumpSemVer,
  parseBumpOptions,
  syncPackageVersion,
  writeVersionJs,
  syncManifestVersion,
  collectTargetHtmlFiles,
  resolveTargetVersion
};
