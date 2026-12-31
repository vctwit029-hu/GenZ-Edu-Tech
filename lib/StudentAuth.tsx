import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, BookOpen, GraduationCap, LoaderCircle, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react';
import { supabase } from './supabaseClient';
import '../student-auth.css';

type Mode = 'login' | 'register';

export default function StudentAuth() {
  const [mode, setMode] = useState<Mode>('login');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) setSignedInEmail(data.session?.user.email ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedInEmail(session?.user.email ?? null);
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (mode === 'register') {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim(), phone_number: phoneNumber.trim(), account_type: 'student' },
            emailRedirectTo: `${window.location.origin}/#student-portal`,
          },
        });
        if (authError) throw authError;
        if (data.session) {
          setMessage('Your account is ready. You are now signed in.');
        } else {
          setMessage('Registration successful. Check your email for the confirmation link, then return here to sign in.');
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
        setMessage('You are signed in. Your student learning area will be available here as we complete the course portal.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    setError('');
    const { error: authError } = await supabase.auth.signOut();
    if (authError) setError(authError.message);
    else setMessage('You have signed out.');
    setBusy(false);
  };

  return (
    <section className="student-auth-section" id="student-portal">
      <div className="student-auth-shell">
        <div className="student-auth-intro">
          <span className="student-auth-eyebrow"><GraduationCap size={17} /> GENZ LEARNING PORTAL</span>
          <h2>Your learning journey<br /><span>starts here.</span></h2>
          <p>Sign in to access your enrolled courses, learning modules, assignments and progress.</p>
          <div className="student-auth-points">
            <span><BookOpen size={17} /> Structured course modules</span>
            <span><LockKeyhole size={17} /> Secure student access</span>
            <span><GraduationCap size={17} /> Learn at your own pace</span>
          </div>
        </div>

        <div className="student-auth-card">
          {signedInEmail ? (
            <div className="student-auth-success">
              <div className="student-auth-icon"><GraduationCap size={25} /></div>
              <span className="student-auth-label">STUDENT ACCOUNT</span>
              <h3>Welcome back!</h3>
              <p>You are signed in as <strong>{signedInEmail}</strong>.</p>
              {message && <div className="student-auth-message">{message}</div>}
              {error && <div className="student-auth-error">{error}</div>}
              <button className="student-auth-submit" type="button" onClick={signOut} disabled={busy}>
                {busy ? <LoaderCircle className="spin" size={18} /> : null} Sign out
              </button>
              <p className="student-auth-footnote">Your course dashboard will appear here once course access and module progression are connected.</p>
            </div>
          ) : (
            <>
              <div className="student-auth-tabs" role="tablist" aria-label="Student account">
                <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setMessage(''); setError(''); }}>Sign in</button>
                <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setMessage(''); setError(''); }}>Create account</button>
              </div>
              <span className="student-auth-label">{mode === 'login' ? 'WELCOME BACK' : 'JOIN GENZ EDU TECH'}</span>
              <h3>{mode === 'login' ? 'Student sign in' : 'Create your student account'}</h3>
              <p className="student-auth-subtitle">{mode === 'login' ? 'Enter your registered email and password.' : 'Register with your name, phone number, email and a secure password.'}</p>
              {mode === 'register' && (
                <div className="student-auth-message" role="note">
                  A confirmation email is sent for your first registration with this email address. Registering again with the same email will not send another confirmation email. After confirming, return here and sign in. Need help? Contact <a href="mailto:genzedutech01@gmail.com">genzedutech01@gmail.com</a>.
                </div>
              )}
              <form onSubmit={submit}>
                {mode === 'register' && (
                  <>
                    <label className="student-auth-field">
                      <span>Full name</span>
                      <div><UserRound size={18} /><input value={fullName} onChange={e => setFullName(e.target.value)} autoComplete="name" placeholder="Your full name" required minLength={2} /></div>
                    </label>
                    <label className="student-auth-field">
                      <span>Phone number</span>
                      <div><Phone size={18} /><input type="tel" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} autoComplete="tel" placeholder="+91 98765 43210" required minLength={7} maxLength={20} /></div>
                    </label>
                  </>
                )}
                <label className="student-auth-field">
                  <span>Email address</span>
                  <div><Mail size={18} /><input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required /></div>
                </label>
                <label className="student-auth-field">
                  <span>Password</span>
                  <div><LockKeyhole size={18} /><input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="At least 8 characters" required minLength={8} /></div>
                </label>
                {error && <div className="student-auth-error" role="alert">{error}</div>}
                {message && <div className="student-auth-message" role="status">{message}</div>}
                <button className="student-auth-submit" type="submit" disabled={busy}>
                  {busy ? <LoaderCircle className="spin" size={18} /> : <>{mode === 'login' ? 'Sign in to portal' : 'Create account'} <ArrowRight size={18} /></>}
                </button>
              </form>
              <p className="student-auth-footnote">By continuing, you agree to use your account for your own learning activities.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
