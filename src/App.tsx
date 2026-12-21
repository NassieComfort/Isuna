
import { useEffect, useRef, useState, type FormEvent } from 'react';
import './index.css';
import Dashboard from './components/common/dashboard/Dashboard';

const CURRENCIES = [
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$' },
];

type CurrencyCode = (typeof CURRENCIES)[number]['code'];

type SecurityData = {
  version: 1;
  salt: string;
  hash: string;
  iterations: number;
};

const SECURITY_KEY = 'isuna.security.v1';
const LOCK_AFTER_MS = 60_000;
const PIN_ITERATIONS = 210_000;

function bytesToBase64(bytes: Uint8Array) {
  let binary = '';

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary);
}

function base64ToBytes(value: string) {
  const binary = atob(value);

  return Uint8Array.from(binary, (character) =>
    character.charCodeAt(0),
  );
}

async function hashPin(pin: string, salt: Uint8Array, iterations: number) {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: new Uint8Array(salt),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );

  return bytesToBase64(new Uint8Array(bits));
}

async function createSecurityData(pin: string): Promise<SecurityData> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await hashPin(pin, salt, PIN_ITERATIONS);

  return {
    version: 1,
    salt: bytesToBase64(salt),
    hash,
    iterations: PIN_ITERATIONS,
  };
}

async function verifyPin(pin: string, security: SecurityData) {
  const salt = base64ToBytes(security.salt);
  const attemptedHash = await hashPin(
    pin,
    salt,
    security.iterations,
  );

  return attemptedHash === security.hash;
}

function WelcomeScreen({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <main className="welcome-page">
      <div className="welcome-glow welcome-glow-one" />
      <div className="welcome-glow welcome-glow-two" />

      <section className="welcome-content">
        <a className="brand" href="/" aria-label="Ìṣúná home">
          <span className="brand-mark">
            <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path d="M8 7V29L17 34V13L8 7Z" fill="currentColor" />
              <path
                d="M22 11V27L32 33V17L22 11Z"
                fill="currentColor"
                opacity=".65"
              />
            </svg>
          </span>
          <span>Ìṣúná</span>
        </a>

        <div className="welcome-copy">
          <span className="eyebrow">YOUR MONEY. YOUR DIRECTION.</span>

          <h1>
            A smarter way
            <br />
            to track your
            <br />
            <span>spending.</span>
          </h1>

          <p>
            Understand your money, manage your everyday spending,
            and make room for the things that matter.
          </p>

          <button className="get-started-button" onClick={onGetStarted}>
            Get Started
            <span aria-hidden="true">→</span>
          </button>

          <div className="welcome-footnote">
            <span className="status-dot" />
            A clearer view of your finances starts here.
          </div>
        </div>
      </section>

      <div className="growth-art" aria-hidden="true">
        <div className="art-orbit art-orbit-one" />
        <div className="art-orbit art-orbit-two" />

        <svg
          className="growth-arrow"
          viewBox="0 0 420 440"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="arrowGradient" x1="80" y1="360" x2="340" y2="60">
              <stop stopColor="#235347" />
              <stop offset=".48" stopColor="#8EB69B" />
              <stop offset="1" stopColor="#DAF1DE" />
            </linearGradient>
            <filter id="arrowShadow" x="0" y="0" width="420" height="440">
              <feGaussianBlur stdDeviation="12" />
            </filter>
          </defs>

          <path
            d="M65 350L160 255L215 290L350 105"
            stroke="#8EB69B"
            strokeWidth="54"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity=".2"
            filter="url(#arrowShadow)"
          />
          <path
            d="M65 350L160 255L215 290L350 105"
            stroke="url(#arrowGradient)"
            strokeWidth="43"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M272 105H350V183"
            stroke="#DAF1DE"
            strokeWidth="43"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M65 350L160 255L215 290L350 105"
            stroke="#DAF1DE"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity=".55"
          />
        </svg>

        <div className="art-caption">
          <span className="art-caption-line" />
          <span>Make every decision count.</span>
        </div>
      </div>

      <span className="welcome-version">ÌṢÚNÁ · PERSONAL FINANCE</span>
    </main>
  );
}

function OnboardingScreen({
  onComplete,
}: {
  onComplete: (
    currency: CurrencyCode,
    accountName: string,
    openingBalance: number,
  ) => void;
}) {
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [accountName, setAccountName] = useState('Main Account');
  const [openingBalance, setOpeningBalance] = useState('0');
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const balance = Number(openingBalance);

    if (!accountName.trim()) {
      setError('Please enter an account name.');
      return;
    }

    if (!Number.isFinite(balance) || balance < 0) {
      setError('Please enter a valid opening balance.');
      return;
    }

    onComplete(currency, accountName.trim(), balance);
  }

  return (
    <main className="setup-page">
      <div className="setup-card">
        <a className="brand setup-brand" href="/" aria-label="Ìṣúná home">
          <span className="brand-mark">
            <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path d="M8 7V29L17 34V13L8 7Z" fill="currentColor" />
              <path
                d="M22 11V27L32 33V17L22 11Z"
                fill="currentColor"
                opacity=".65"
              />
            </svg>
          </span>
          <span>Ìṣúná</span>
        </a>

        <span className="eyebrow">LET'S GET YOU STARTED</span>
        <h1>Set up your finances.</h1>
        <p className="setup-description">
          Choose your account currency and add the money you already have.
          You can create more accounts later.
        </p>

        <form onSubmit={handleSubmit} className="setup-form">
          <label htmlFor="currency">Account currency</label>
          <select
            id="currency"
            value={currency}
            onChange={(event) =>
              setCurrency(event.target.value as CurrencyCode)
            }
          >
            {CURRENCIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.code} — {item.name}
              </option>
            ))}
          </select>

          <label htmlFor="accountName">First account name</label>
          <input
            id="accountName"
            value={accountName}
            onChange={(event) => setAccountName(event.target.value)}
            placeholder="e.g. Main Bank Account"
            maxLength={60}
          />

          <label htmlFor="openingBalance">
            Opening balance ({currency})
          </label>
          <input
            id="openingBalance"
            type="number"
            min="0"
            step="0.01"
            value={openingBalance}
            onChange={(event) => setOpeningBalance(event.target.value)}
            placeholder="0.00"
          />

          <p className="setup-hint">
            Your opening balance is the money you already have. It won't be
            counted as new income.
          </p>

          {error && <p className="form-error">{error}</p>}

          <button className="get-started-button setup-submit" type="submit">
            Continue to Ìṣúná <span aria-hidden="true">→</span>
          </button>
        </form>

        <p className="local-note">
          Your initial setup is saved on this device. Keep a backup of your
          financial records.
        </p>
      </div>
    </main>
  );
}

function PinScreen({
  mode,
  onSubmit,
}: {
  mode: 'create' | 'verify';
  onSubmit: (pin: string, confirmation?: string) => Promise<void>;
}) {
  const [pin, setPin] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(pin)) {
      setError('Your PIN must contain exactly six digits.');
      return;
    }

    if (mode === 'create' && pin !== confirmation) {
      setError('The PINs do not match. Please try again.');
      return;
    }

    setLoading(true);

    try {
      await onSubmit(pin, confirmation);
    } catch {
      setError(
        mode === 'verify'
          ? 'Incorrect PIN. Please try again.'
          : 'Unable to save your PIN. Please try again.',
      );
      setPin('');
      setConfirmation('');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="setup-page">
      <div className="setup-card">
        <a className="brand setup-brand" href="/" aria-label="Ìṣúná home">
          <span className="brand-mark">
            <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path d="M8 7V29L17 34V13L8 7Z" fill="currentColor" />
              <path
                d="M22 11V27L32 33V17L22 11Z"
                fill="currentColor"
                opacity=".65"
              />
            </svg>
          </span>
          <span>Ìṣúná</span>
        </a>

        <span className="eyebrow">
          {mode === 'create' ? 'SECURE YOUR FINANCES' : 'WELCOME BACK'}
        </span>

        <h1>
          {mode === 'create' ? 'Create your PIN.' : 'Unlock Ìṣúná.'}
        </h1>

        <p className="setup-description">
          {mode === 'create'
            ? 'Create a six-digit PIN to protect access to your financial dashboard.'
            : 'Enter your six-digit PIN to access your financial dashboard.'}
        </p>

        <form onSubmit={handleSubmit} className="setup-form">
          <label htmlFor="pin">Six-digit PIN</label>
          <input
            id="pin"
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            maxLength={6}
            pattern="[0-9]{6}"
            value={pin}
            onChange={(event) =>
              setPin(event.target.value.replace(/\D/g, '').slice(0, 6))
            }
            placeholder="Enter six digits"
            required
          />

          {mode === 'create' && (
            <>
              <label htmlFor="confirmPin">Confirm your PIN</label>
              <input
                id="confirmPin"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                maxLength={6}
                pattern="[0-9]{6}"
                value={confirmation}
                onChange={(event) =>
                  setConfirmation(
                    event.target.value.replace(/\D/g, '').slice(0, 6),
                  )
                }
                placeholder="Enter your PIN again"
                required
              />
            </>
          )}

          {error && <p className="form-error">{error}</p>}

          <button
            className="get-started-button setup-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : mode === 'create'
                ? 'Save PIN'
                : 'Unlock dashboard'}
            {!loading && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="local-note">
          Ìṣúná automatically locks after one minute of inactivity.
        </p>
      </div>
    </main>
  );
}

function App() {
  const [showSetup, setShowSetup] = useState(false);

  const [setupData, setSetupData] = useState(() => {
    try {
      const saved = localStorage.getItem('isuna.onboarding.v1');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [securityData, setSecurityData] = useState<SecurityData | null>(() => {
    try {
      const saved = localStorage.getItem(SECURITY_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isLocked, setIsLocked] = useState(true);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const activityRef = useRef(lastActivity);

  function recordActivity() {
    const now = Date.now();
    activityRef.current = now;
    setLastActivity(now);
  }

  function lockApp() {
    setIsLocked(true);
  }

  useEffect(() => {
    if (!setupData?.completed || !securityData || isLocked) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsLocked(true);
    }, Math.max(0, LOCK_AFTER_MS - (Date.now() - lastActivity)));

    return () => window.clearTimeout(timer);
  }, [setupData, securityData, isLocked, lastActivity]);

  useEffect(() => {
    if (!setupData?.completed || !securityData || isLocked) {
      return;
    }

    const activityEvents = [
      'pointerdown',
      'keydown',
      'touchstart',
      'scroll',
    ] as const;

    const handleActivity = () => recordActivity();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        lockApp();
      } else if (Date.now() - activityRef.current >= LOCK_AFTER_MS) {
        lockApp();
      } else {
        recordActivity();
      }
    };

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, handleActivity);
    });

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, handleActivity);
      });

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      );
    };
  }, [setupData, securityData, isLocked]);

  function completeSetup(
    currency: CurrencyCode,
    accountName: string,
    openingBalance: number,
  ) {
    const data = {
      version: 1,
      completed: true,
      currency,
      accounts: [
        {
          id: crypto.randomUUID(),
          name: accountName,
          kind: 'bank',
          openingBalanceMinor: Math.round(openingBalance * 100),
          currency,
        },
      ],
    };

    try {
      localStorage.setItem('isuna.onboarding.v1', JSON.stringify(data));
      setSetupData(data);
    } catch {
      alert('Unable to save your setup. Please try again.');
    }
  }

  async function savePin(pin: string) {
    const data = await createSecurityData(pin);

    try {
      localStorage.setItem(SECURITY_KEY, JSON.stringify(data));
      setSecurityData(data);
      recordActivity();
      setIsLocked(false);
    } catch {
      throw new Error('Could not save security settings.');
    }
  }

  async function unlockWithPin(pin: string) {
    if (!securityData) {
      throw new Error('Security settings are unavailable.');
    }

    const isValid = await verifyPin(pin, securityData);

    if (!isValid) {
      throw new Error('Incorrect PIN.');
    }

    recordActivity();
    setIsLocked(false);
  }

  if (!setupData?.completed) {
    return showSetup ? (
      <OnboardingScreen onComplete={completeSetup} />
    ) : (
      <WelcomeScreen onGetStarted={() => setShowSetup(true)} />
    );
  }

  if (!securityData) {
    return <PinScreen mode="create" onSubmit={savePin} />;
  }

  if (isLocked) {
    return <PinScreen mode="verify" onSubmit={unlockWithPin} />;
  }

  return <Dashboard setup={setupData} onLock={lockApp} />;
}

export default App;
