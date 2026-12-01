const crypto = require('node:crypto');
const vm = require('node:vm');

class FakeRange {
  constructor(sheet, row, column, numRows = 1, numColumns = 1) {
    this.sheet = sheet;
    this.row = row;
    this.column = column;
    this.numRows = numRows;
    this.numColumns = numColumns;
  }

  getValues() {
    const values = [];
    for (let r = 0; r < this.numRows; r++) {
      const source = this.sheet.rows[this.row - 1 + r] || [];
      const row = [];
      for (let c = 0; c < this.numColumns; c++) {
        row.push(source[this.column - 1 + c] ?? '');
      }
      values.push(row);
    }
    return values;
  }

  getValue() {
    return this.getValues()[0][0];
  }

  setValue(value) {
    this.sheet.ensureCell(this.row, this.column);
    this.sheet.rows[this.row - 1][this.column - 1] = value;
    return this;
  }

  setValues(values) {
    values.forEach((row, r) => row.forEach((value, c) => {
      this.sheet.ensureCell(this.row + r, this.column + c);
      this.sheet.rows[this.row + r - 1][this.column + c - 1] = value;
    }));
    return this;
  }

  setFontWeight() { return this; }
  setBackground() { return this; }
  createFilter() { this.sheet.filterCreated = true; return this; }
}

class FakeSheet {
  constructor(name) {
    this.name = name;
    this.rows = [];
    this.frozenRows = 0;
    this.filterCreated = false;
  }

  ensureCell(row, column) {
    while (this.rows.length < row) this.rows.push([]);
    while (this.rows[row - 1].length < column) this.rows[row - 1].push('');
  }

  appendRow(row) {
    this.rows.push(Array.from(row));
    return this;
  }

  getDataRange() {
    return new FakeRange(this, 1, 1, Math.max(1, this.getLastRow()), Math.max(1, this.getLastColumn()));
  }

  getLastRow() {
    return this.rows.length;
  }

  getLastColumn() {
    return this.rows.reduce((max, row) => Math.max(max, row.length), 0);
  }

  getRange(row, column, numRows = 1, numColumns = 1) {
    return new FakeRange(this, row, column, numRows, numColumns);
  }

  deleteRow(row) {
    this.rows.splice(row - 1, 1);
  }

  setFrozenRows(count) {
    this.frozenRows = count;
  }

  autoResizeColumns() {}
  getName() { return this.name; }
}

class FakeSpreadsheet {
  constructor() {
    this.sheets = new Map();
  }

  getSheetByName(name) {
    return this.sheets.get(name) || null;
  }

  insertSheet(name) {
    if (this.sheets.has(name)) throw new Error('Sheet already exists: ' + name);
    const sheet = new FakeSheet(name);
    this.sheets.set(name, sheet);
    return sheet;
  }

  getSheets() {
    return Array.from(this.sheets.values());
  }
}

class FakeFolder {
  constructor(name) {
    this.name = name;
    this.folders = [];
    this.files = [];
  }

  getFoldersByName(name) {
    const found = this.folders.filter((folder) => folder.name === name);
    let index = 0;
    return {
      hasNext: () => index < found.length,
      next: () => found[index++]
    };
  }

  createFolder(name) {
    const folder = new FakeFolder(name);
    this.folders.push(folder);
    return folder;
  }

  createFile(name, content, mimeType) {
    const file = { name, content, mimeType };
    this.files.push(file);
    return file;
  }

  getUrl() { return 'https://drive.invalid/folder/' + this.name; }
  getId() { return 'fake-folder-' + this.name; }
}

class FakeTextOutput {
  constructor(content) { this.content = content; }
  setMimeType() { return this; }
  getContent() { return this.content; }
}

function createAppsScriptEnvironment(source, options = {}) {
  const gos = new FakeSpreadsheet();
  const users = new FakeSpreadsheet();
  const rootFolder = new FakeFolder('root');
  const properties = {
    SPREADSHEET_ID: 'GOS_TEST',
    GPSPEDIA_SPREADSHEET_ID: 'LEGACY_USERS_TEST',
    ROOT_FOLDER_ID: 'DRIVE_TEST'
  };
  const lockState = { waitAttempts: 0, waitTimeouts: [], acquired: 0, releaseAttempts: 0, released: 0 };
  const logs = [];

  const context = {
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (key) => properties[key] || null
      })
    },
    SpreadsheetApp: {
      openById: (id) => {
        if (id === properties.SPREADSHEET_ID) return gos;
        if (id === properties.GPSPEDIA_SPREADSHEET_ID) return users;
        throw new Error('Unexpected Spreadsheet destination: ' + String(id));
      }
    },
    LockService: {
      getScriptLock: () => ({
        waitLock: (timeout) => {
          lockState.waitAttempts++;
          lockState.waitTimeouts.push(timeout);
          if (options.lockWaitError) throw new Error(String(options.lockWaitError));
          lockState.acquired++;
        },
        releaseLock: () => {
          lockState.releaseAttempts++;
          if (options.lockReleaseError) throw new Error(String(options.lockReleaseError));
          lockState.released++;
        }
      })
    },
    ContentService: {
      MimeType: { TEXT: 'text/plain' },
      createTextOutput: (value) => new FakeTextOutput(value)
    },
    DriveApp: {
      getFolderById: (id) => {
        if (id !== properties.ROOT_FOLDER_ID) throw new Error('Unexpected Drive destination');
        return rootFolder;
      }
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      Charset: { UTF_8: 'UTF-8' },
      getUuid: () => crypto.randomUUID(),
      computeDigest: (_algorithm, value) => Array.from(
        crypto.createHash('sha256').update(String(value), 'utf8').digest()
      ).map((byte) => byte > 127 ? byte - 256 : byte)
    },
    console: {
      log: (...args) => logs.push(['log', ...args]),
      warn: (...args) => logs.push(['warn', ...args]),
      error: (...args) => logs.push(['error', ...args])
    }
  };

  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'gos-core.js' });

  return { context, gos, users, rootFolder, properties, lockState, logs };
}

module.exports = {
  FakeSheet,
  FakeSpreadsheet,
  createAppsScriptEnvironment
};
