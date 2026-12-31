import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, BookOpen, GraduationCap, KeyRound, LoaderCircle, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react';
import { supabase } from './supabaseClient';
import '../student-auth.css';

type Mode = 'login' | 'register';
type Student = { id: string; full_name: string | null; email: string | null; phone_number: string | null };
type Course = { id: string; title: string; category: string; is_published: boolean };
type CourseAssignment = { id: string; status: string; created_at: string; email_sent_at: string | null; profiles?: { full_name: string | null; email: string | null } | null; courses?: { title: string } | null };
type Enrollment = {
  id: string;
  course_id: string;
  started_at: string;
  expires_at: string;
  status: string;
  courses?: { title: string; category: string } | null;
};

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
  const [signedInUserId, setSignedInUserId] = useState<string | null>(null);
  const [accessCode, setAccessCode] = useState('');
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loadingEnrollments, setLoadingEnrollments] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [role, setRole] = useState('student');
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<CourseAssignment[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [checkingAssignment, setCheckingAssignment] = useState(false);

  const refreshEnrollments = async (userId: string) => {
    setLoadingEnrollments(true);
    const { data, error: enrollmentError } = await supabase
      .from('enrollments')
      .select('id, course_id, started_at, expires_at, status, courses(title, category)')
      .eq('student_id', userId)
      .order('started_at', { ascending: false });
    if (enrollmentError) setError(enrollmentError.message);
    else setEnrollments((data ?? []) as unknown as Enrollment[]);
    setLoadingEnrollments(false);
  };

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) { setSignedInEmail(data.session?.user.email ?? null); setSignedInUserId(data.session?.user.id ?? null); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedInEmail(session?.user.email ?? null);
      setSignedInUserId(session?.user.id ?? null);
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (signedInUserId) void refreshEnrollments(signedInUserId);
    else setEnrollments([]);
  }, [signedInUserId]);

  const checkAssignedCourse = async () => {
    setCheckingAssignment(true);
    setError('');
    setMessage('Checking for a course assigned by GENZ EDU TECH…');
    const { data, error: invokeError } = await supabase.functions.invoke('issue-assigned-course-codes');
    if (invokeError) setError(invokeError.message);
    else if (data?.error) setError(data.error);
    else setMessage(data?.message || 'No pending assigned course codes were found.');
    setCheckingAssignment(false);
  };

  const redeemCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accessCode.trim()) return;
    setRedeeming(true);
    setError('');
    setMessage('');
    try {
      const { data, error: redeemError } = await supabase.rpc('redeem_course_access_code', {
        p_code: accessCode.trim().toUpperCase(),
      });
      if (redeemError) throw redeemError;
      const result = data as { course_title?: string; expires_at?: string };
      setMessage(`Access activated for ${result.course_title ?? 'your course'}. Your three-month access period has started.`);
      setAccessCode('');
      if (signedInUserId) await refreshEnrollments(signedInUserId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not redeem this code. Please check it and try again.');
    } finally {
      setRedeeming(false);
    }
  };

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
            emailRedirectTo: `${window.location.origin}/?portal=1`,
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
        setMessage('You are signed in. Checking your assigned courses and sending any available course-specific access codes to your email…');
        await checkAssignedCourse();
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
    else { setMessage('You have signed out.'); setSignedInUserId(null); setEnrollments([]); }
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
            role === 'admin' ? (
              <div className="student-auth-success">
                <div className="student-auth-icon"><GraduationCap size={25} /></div>
                <span className="student-auth-label">ADMINISTRATION</span>
                <h3>Student course assignments</h3>
                <p>Signed in as <strong>{signedInEmail}</strong>. Assign one course to a student; the code is emailed after their account email is confirmed.</p>
                <div className="student-course-access">
                  <h4>Assign a course</h4>
                  <form onSubmit={assignCourse}>
                    <label className="student-auth-field"><span>Student</span>
                      <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)} required>
                        <option value="">Select a student</option>
                        {students.map(student => <option key={student.id} value={student.id}>{student.full_name || 'Unnamed student'} — {student.email || 'No email'}</option>)}
                      </select>
                    </label>
                    <label className="student-auth-field"><span>Course</span>
                      <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)} required>
                        <option value="">Select one course</option>
                        {courses.map(course => <option key={course.id} value={course.id}>{course.title} ({course.category}){course.is_published ? '' : ' — content setup pending'}</option>)}
                      </select>
                    </label>
                    <button className="student-auth-submit" type="submit" disabled={assigning || !selectedStudent || !selectedCourse}>
                      {assigning ? <LoaderCircle className="spin" size={18} /> : <>Assign course <ArrowRight size={18} /></>}
                    </button>
                  </form>
                </div>
                <div className="student-enrolled-courses">
                  <h4>Registered students ({students.length})</h4>
                  {students.map(student => <article className="student-enrollment-card" key={student.id}>
                    <strong>{student.full_name || 'Name not provided'}</strong>
                    <span>{student.email} · {student.phone_number || 'Phone not provided'}</span>
                  </article>)}
                  <h4>Recent course assignments</h4>
                  {assignments.length === 0 ? <p>No course assignments yet.</p> : assignments.map(item => <article className="student-enrollment-card" key={item.id}>
                    <strong>{item.profiles?.full_name || item.profiles?.email || 'Student'} — {item.courses?.title || 'Course'}</strong>
                    <span>Status: {item.status.replaceAll('_', ' ')}</span>
                    {item.email_sent_at && <small>Code email sent {new Date(item.email_sent_at).toLocaleString('en-IN')}</small>}
                  </article>)}
                  {adminLoading && <p>Refreshing admin records…</p>}
                </div>
                {message && <div className="student-auth-message" role="status">{message}</div>}
                {error && <div className="student-auth-error" role="alert">{error}</div>}
                <button className="student-auth-submit" type="button" onClick={signOut} disabled={busy}>Sign out</button>
              </div>
            ) : (
            <div className="student-auth-success">
              <div className="student-auth-icon"><GraduationCap size={25} /></div>
              <span className="student-auth-label">STUDENT ACCOUNT</span>
              <h3>Welcome back!</h3>
              <p>You are signed in as <strong>{signedInEmail}</strong>.</p>
              <div className="student-course-access">
                <h4><KeyRound size={17} /> Activate a course</h4>
                <p>If an administrator has assigned a course to your confirmed account, check here to receive its access code by email.</p>
                <button className="student-auth-submit" type="button" onClick={checkAssignedCourse} disabled={checkingAssignment}>
                  {checkingAssignment ? <LoaderCircle className="spin" size={18} /> : <>Check assigned course email <Mail size={18} /></>}
                </button>
                <p>Each access code unlocks only the one course assigned to it. A separate code is required for every additional course.</p>
                <form onSubmit={redeemCode}>
                  <label className="student-auth-field">
                    <span>Course access code</span>
                    <div><KeyRound size={18} /><input value={accessCode} onChange={e => setAccessCode(e.target.value.toUpperCase())} placeholder="Enter your course code" required minLength={6} maxLength={128} autoComplete="off" /></div>
                  </label>
                  <button className="student-auth-submit" type="submit" disabled={redeeming || !accessCode.trim()}>
                    {redeeming ? <LoaderCircle className="spin" size={18} /> : <>Redeem course code <ArrowRight size={18} /></>}
                  </button>
                </form>
              </div>
              <div className="student-enrolled-courses">
                <h4>Your enrolled courses</h4>
                {loadingEnrollments ? <p>Loading your course access…</p> : enrollments.length === 0 ? (
                  <p>No course is activated yet. Redeem the access code supplied for your course.</p>
                ) : enrollments.map(enrollment => (
                  <article className="student-enrollment-card" key={enrollment.id}>
                    <strong>{enrollment.courses?.title ?? 'Your course'}</strong>
                    <span>{enrollment.courses?.category ?? 'Course'} · {enrollment.status}</span>
                    <small>Access until {new Date(enrollment.expires_at).toLocaleDateString('en-IN')}</small>
                  </article>
                ))}
              </div>
              {message && <div className="student-auth-message" role="status">{message}</div>}
              {error && <div className="student-auth-error" role="alert">{error}</div>}
              <button className="student-auth-submit" type="button" onClick={signOut} disabled={busy}>
                {busy ? <LoaderCircle className="spin" size={18} /> : null} Sign out
              </button>
              <p className="student-auth-footnote">A course code cannot be used to unlock a different course. Keep each course code private.</p>
            </div>
            )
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
