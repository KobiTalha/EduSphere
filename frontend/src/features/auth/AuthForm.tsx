'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Shield, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { write } from '../../api/client';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../../lib/schemas';
import type {
  ForgotPasswordFormValues,
  LoginFormValues,
  RegisterFormValues,
  ResetPasswordFormValues,
} from '../../lib/schemas';
import type { User } from '../../types';
import { Brand } from '../../components/common/Brand';
import { FormInput } from '../../components/ui/Input';

export type AuthMode =
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'reset-password';

const TITLES: Record<AuthMode, string> = {
  login: 'Sign in',
  register: 'Create your account',
  'forgot-password': 'Forgot password',
  'reset-password': 'Reset password',
};

const SUBTITLES: Record<AuthMode, string> = {
  login: 'Access your learning workspace.',
  register: 'Create a student account to get started.',
  'forgot-password': 'Enter your account email to request a reset token.',
  'reset-password':
    'Enter the token from your email and choose a new password.',
};

function AuthShell({
  mode,
  children,
}: {
  mode: AuthMode;
  children: React.ReactNode;
}) {
  return (
    <main className="auth-shell">
      <section className="auth-brand">
        <Link href="/">
          <Brand />
        </Link>
        <div className="auth-copy">
          <span className="eyebrow">
            <Sparkles size={14} /> EDUSPHERE
          </span>
          <h1>
            Make learning
            <br />
            <em>your superpower.</em>
          </h1>
          <p>One place to learn, teach, and manage your academic work.</p>
        </div>
      </section>
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <Link className="back-link" href="/">
            ← EduSphere home
          </Link>
          <h2>{TITLES[mode]}</h2>
          <p className="auth-sub">{SUBTITLES[mode]}</p>
          {children}
          <div className="auth-switch">
            {mode === 'login' ? (
              <>
                <Link href="/forgot-password">Forgot password?</Link> ·{' '}
                <Link href="/register">Create account</Link>
              </>
            ) : (
              <Link href="/login">Back to sign in</Link>
            )}
          </div>
          <div className="auth-security">
            <Shield size={14} /> Secure account access
          </div>
        </div>
      </section>
    </main>
  );
}

function LoginForm() {
  const { login } = useAuth();
  const { notify } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError('');
    try {
      const result = await write<{ access_token: string; user: User }>(
        'post',
        '/auth/login',
        values,
      );
      login(result.access_token, result.user);
      notify('Signed in successfully.');
      const from = searchParams.get('from');
      router.replace(
        from && from.startsWith('/') && !from.startsWith('//')
          ? from
          : '/dashboard',
      );
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Sign in failed.');
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormInput
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <FormInput
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      {serverError && (
        <div className="form-error" role="alert">
          {serverError}
        </div>
      )}
      <button
        type="submit"
        className="button primary auth-submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Please wait…' : 'Sign in'} <ArrowRight size={16} />
      </button>
    </form>
  );
}

function RegisterForm() {
  const { login } = useAuth();
  const { notify } = useToast();
  const router = useRouter();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
  });

  async function onSubmit(values: RegisterFormValues) {
    setServerError('');
    try {
      const result = await write<{ access_token: string; user: User }>(
        'post',
        '/auth/register',
        values,
      );
      login(result.access_token, result.user);
      notify('Account created and signed in.');
      router.replace('/dashboard');
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Registration failed.',
      );
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormInput
        label="Full name"
        autoComplete="name"
        placeholder="Alex Morgan"
        error={errors.full_name?.message}
        {...register('full_name')}
      />
      <FormInput
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <FormInput
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        error={errors.password?.message}
        {...register('password')}
      />
      {serverError && (
        <div className="form-error" role="alert">
          {serverError}
        </div>
      )}
      <button
        type="submit"
        className="button primary auth-submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Please wait…' : 'Create your account'}{' '}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}

function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onTouched',
  });

  async function onSubmit(values: ForgotPasswordFormValues) {
    setServerError('');
    try {
      await write('post', '/auth/forgot-password', values);
      setSent(true);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Request failed.');
    }
  }

  if (sent) {
    return (
      <div className="state-box" role="status">
        If the account exists, a reset token will be sent to its email.
        <Link className="inline-link" href="/reset-password">
          Enter reset token
        </Link>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormInput
        label="Email address"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
      />
      {serverError && (
        <div className="form-error" role="alert">
          {serverError}
        </div>
      )}
      <button
        type="submit"
        className="button primary auth-submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Please wait…' : 'Forgot password'}{' '}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}

function ResetPasswordForm() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onTouched',
  });

  async function onSubmit(values: ResetPasswordFormValues) {
    setServerError('');
    try {
      await write('post', '/auth/reset-password', {
        token: values.token,
        password: values.password,
      });
      setSent(true);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Reset failed.');
    }
  }

  if (sent) {
    return (
      <div className="state-box" role="status">
        Password reset. You can now sign in.
        <Link className="inline-link" href="/login">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormInput
        label="Reset token"
        type="password"
        autoComplete="off"
        placeholder="64-character hex token"
        error={errors.token?.message}
        {...register('token')}
      />
      <FormInput
        label="New password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        error={errors.password?.message}
        {...register('password')}
      />
      <FormInput
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirm?.message}
        {...register('confirm')}
      />
      {serverError && (
        <div className="form-error" role="alert">
          {serverError}
        </div>
      )}
      <button
        type="submit"
        className="button primary auth-submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Please wait…' : 'Reset password'}{' '}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}

export function AuthPageClient({ mode }: { mode: AuthMode }) {
  const { user, isReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isReady && user) {
      router.replace('/dashboard');
    }
  }, [isReady, user, router]);

  return (
    <AuthShell mode={mode}>
      {mode === 'login' && <LoginForm />}
      {mode === 'register' && <RegisterForm />}
      {mode === 'forgot-password' && <ForgotPasswordForm />}
      {mode === 'reset-password' && <ResetPasswordForm />}
    </AuthShell>
  );
}
