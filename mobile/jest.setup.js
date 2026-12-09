import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';

jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);

jest.mock('expo-secure-store', () => {
  const store = new Map();
  return {
    getItemAsync: jest.fn(async (key) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key, val) => {
      store.set(key, val);
    }),
    deleteItemAsync: jest.fn(async (key) => {
      store.delete(key);
    }),
  };
});

jest.mock('expo-crypto', () => {
  const nodeCrypto = require('node:crypto');
  return {
    CryptoDigestAlgorithm: {
      SHA256: 'SHA-256',
    },
    getRandomBytesAsync: jest.fn(async (byteCount) => {
      return new Uint8Array(nodeCrypto.randomBytes(byteCount));
    }),
    digestStringAsync: jest.fn(async (_algo, data) => {
      return nodeCrypto.createHash('sha256').update(data).digest('hex');
    }),
  };
});

jest.mock('expo-sqlite', () => {
  const { DatabaseSync } = require('node:sqlite');

  function createInMemoryAdapter() {
    const rawDb = new DatabaseSync(':memory:');
    return {
      execAsync: async (source) => {
        rawDb.exec(source);
      },
      runAsync: async (source, ...params) => {
        const stmt = rawDb.prepare(source);
        const res = stmt.run(...params);
        return {
          changes: Number(res.changes ?? 0),
          lastInsertRowId: Number(res.lastInsertRowid ?? 0),
        };
      },
      getFirstAsync: async (source, ...params) => {
        const stmt = rawDb.prepare(source);
        const row = stmt.get(...params);
        return row ?? null;
      },
      getAllAsync: async (source, ...params) => {
        const stmt = rawDb.prepare(source);
        return stmt.all(...params);
      },
      withTransactionAsync: async (task) => {
        rawDb.exec('BEGIN IMMEDIATE');
        try {
          await task();
          rawDb.exec('COMMIT');
        } catch (err) {
          rawDb.exec('ROLLBACK');
          throw err;
        }
      },
      closeAsync: async () => {
        rawDb.close();
      },
    };
  }

  return {
    openDatabaseAsync: jest.fn(async () => createInMemoryAdapter()),
  };
});

jest.mock('lucide-react-native', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return new Proxy(
    {},
    {
      get: (_target, prop) => (props) =>
        React.createElement(Text, { testID: `icon-${String(prop)}` }, String(prop)),
    }
  );
});

jest.mock('expo-print', () => ({
  printAsync: jest.fn(async () => undefined),
  printToFileAsync: jest.fn(async () => ({
    uri: 'file:///mock-cache/sakhicare-report.pdf',
  })),
}));

jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));
