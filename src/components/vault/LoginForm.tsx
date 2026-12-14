import React, { useState } from 'react';
import { login } from '../../lib/vaultApi';
import { Lock } from 'lucide-react';

export const LoginForm: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(password);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto py-10 text-center">
      <div className="w-12 h-12 mx-auto mb-4 border border-orbit-border bg-orbit-surface-alt flex items-center justify-center text-orbit-teal">
        <Lock className="w-5 h-5" />
      </div>
      <h2 className="font-display font-bold uppercase tracking-[0.2em] text-orbit-ink text-base mb-1.5">
        RESTRICTED ACCESS
      </h2>
      <p className="text-orbit-muted text-sm font-mono mb-6 leading-relaxed">
        This vault is private. Enter the password to continue.
      </p>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="password"
          autoFocus
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter vault passphrase..."
          className="w-full text-center bg-orbit-surface border border-orbit-border focus:bg-orbit-card focus:border-orbit-teal text-orbit-ink text-sm px-4 py-2.5 focus:outline-none placeholder:text-orbit-muted/70 transition-colors font-mono"
        />
        {error && (
          <p className="font-mono text-xs text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/40 px-3 py-2">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-orbit-active-bg hover:bg-orbit-teal text-orbit-active-fg hover:text-white dark:hover:bg-orbit-teal-deep dark:hover:text-[#0b131e] text-xs sm:text-sm font-mono font-semibold uppercase tracking-[0.18em] transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? 'VERIFYING…' : 'UNLOCK VAULT'}
        </button>
      </form>
    </div>
  );
};
