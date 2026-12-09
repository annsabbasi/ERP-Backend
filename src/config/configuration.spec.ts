import { jwtSecretFrom } from './configuration';

describe('jwtSecretFrom', () => {
  const strong = 'x'.repeat(32);

  it.each(['development', 'production', undefined])(
    'refuses to start without a secret (NODE_ENV=%s)',
    (NODE_ENV) => {
      expect(() => jwtSecretFrom({ NODE_ENV })).toThrow(/JWT_SECRET/);
    },
  );

  it('refuses a short secret outside tests', () => {
    expect(() =>
      jwtSecretFrom({ NODE_ENV: 'development', JWT_SECRET: 'secret' }),
    ).toThrow(/at least 32/);
  });

  it('never falls back to a default', () => {
    expect(() => jwtSecretFrom({})).toThrow();
  });

  it('accepts a long enough secret', () => {
    expect(jwtSecretFrom({ NODE_ENV: 'production', JWT_SECRET: strong })).toBe(
      strong,
    );
  });

  it('only requires presence under tests', () => {
    expect(jwtSecretFrom({ NODE_ENV: 'test', JWT_SECRET: 'short' })).toBe(
      'short',
    );
    expect(() => jwtSecretFrom({ NODE_ENV: 'test' })).toThrow(/must be set/);
  });
});
