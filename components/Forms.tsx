"use client";

import { FormEvent, useState } from "react";
import { deleteApplication, deletePost, deleteUser, signIn, signUp, submitApplication, updateApplicationStatus, updateUserRole } from "@/lib/actions";
import { loanTypes, statuses } from "@/lib/data";
import type { ApplicationStatus, Role } from "@/lib/types";

function useFormAction(action: (formData: FormData) => Promise<{ error?: string; message?: string } | void>) {
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    const result = await action(new FormData(event.currentTarget));
    if (result?.error) setError(result.error);
    if (result?.message) setMessage(result.message);
    setPending(false);
  }

  return { error, message, pending, onSubmit };
}

export function LoginForm() {
  const form = useFormAction(signIn);
  return (
    <form className="form-card" onSubmit={form.onSubmit}>
      <h3>Sign in</h3>
      {form.error ? <p className="form-error">{form.error}</p> : null}
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" />
      </div>
      <button className="btn btn-green" type="submit" disabled={form.pending}>{form.pending ? "Signing in..." : "Sign in"}</button>
    </form>
  );
}

export function RegisterForm() {
  const form = useFormAction(signUp);
  if (form.message) return <p className="form-success">{form.message}</p>;
  return (
    <form className="form-card" onSubmit={form.onSubmit}>
      <h3>Create an account</h3>
      {form.error ? <p className="form-error">{form.error}</p> : null}
      <div className="form-group">
        <label htmlFor="full_name">Full name</label>
        <input id="full_name" name="full_name" required />
      </div>
      <div className="form-group">
        <label htmlFor="phone">Phone</label>
        <input id="phone" name="phone" type="tel" />
      </div>
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required minLength={6} autoComplete="new-password" />
      </div>
      <button className="btn btn-green" type="submit" disabled={form.pending}>{form.pending ? "Creating account..." : "Create account"}</button>
    </form>
  );
}

export function ContactForm() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!name || !email.includes("@") || !message) {
      setError("Enter your name, a valid email, and a message.");
      return;
    }
    setError(null);
    setDone(true);
  }

  if (done) return <p className="form-success">Thank you. Your message is ready. Call or WhatsApp us and a teammate will follow up.</p>;

  return (
    <form className="form-card" onSubmit={onSubmit} noValidate>
      <h3>Send Us a Message</h3>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="form-group"><label htmlFor="name">Your Name</label><input id="name" name="name" required /></div>
      <div className="form-group"><label htmlFor="email">Your Email</label><input id="email" name="email" type="email" required /></div>
      <div className="form-group"><label htmlFor="phone">Your Phone</label><input id="phone" name="phone" type="tel" /></div>
      <div className="form-group"><label htmlFor="subject">Subject</label><input id="subject" name="subject" /></div>
      <div className="form-group"><label htmlFor="message">Your Message</label><textarea id="message" name="message" required /></div>
      <button className="btn btn-green" type="submit">Send Message</button>
    </form>
  );
}

export function LoanCalculator() {
  const [result, setResult] = useState<{ monthly: string; total: string; interest: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const loanAmount = Number(data.get("loanAmount"));
    const loanTerm = Number(data.get("loanTerm"));
    const interestRate = Number(data.get("interestRate"));
    if (!(loanAmount > 0) || !(loanTerm > 0) || !(interestRate > 0)) {
      setResult(null);
      setError("All values must be greater than zero.");
      return;
    }
    const monthlyInterestRate = interestRate / 100;
    const totalInterest = loanAmount * monthlyInterestRate * loanTerm;
    const totalPayment = loanAmount + totalInterest;
    const monthlyPayment = totalPayment / loanTerm;
    const money = (value: number) => `UGX ${value.toFixed(2)}`;
    setError(null);
    setResult({ monthly: money(monthlyPayment), total: money(totalPayment), interest: money(totalInterest) });
  }

  return (
    <form className="calculator" onSubmit={onSubmit}>
      <h2>Calculate Your Loan Payments</h2>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="form-group"><label htmlFor="loanAmount">Loan Amount (UGX)</label><input id="loanAmount" name="loanAmount" type="number" min="1" required /></div>
      <div className="form-group"><label htmlFor="loanTerm">Loan Term (months)</label><input id="loanTerm" name="loanTerm" type="number" min="1" required /></div>
      <div className="form-group"><label htmlFor="interestRate">Interest Rate (%)</label><input id="interestRate" name="interestRate" type="number" min="0.1" step="0.1" required /></div>
      <button className="btn btn-gold" type="submit">Calculate</button>
      {result ? (
        <div className="calc-result">
          <h3>Your Monthly Payment: {result.monthly}</h3>
          <p>Total Payment: {result.total}</p>
          <p>Total Interest: {result.interest}</p>
        </div>
      ) : null}
    </form>
  );
}

export function ApplyForm({ fullName, phone }: { fullName: string; phone: string }) {
  const form = useFormAction(submitApplication);
  return (
    <form className="form-card" onSubmit={form.onSubmit}>
      <h3>Loan application</h3>
      {form.error ? <p className="form-error">{form.error}</p> : null}
      <div className="form-group"><label htmlFor="full_name">Full name</label><input id="full_name" name="full_name" defaultValue={fullName} required /></div>
      <div className="form-group"><label htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" defaultValue={phone} /></div>
      <div className="form-group">
        <label htmlFor="loan_type">Loan type</label>
        <select id="loan_type" name="loan_type" required defaultValue="personal">
          {loanTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
        </select>
      </div>
      <div className="form-group"><label htmlFor="amount">Amount (UGX)</label><input id="amount" name="amount" type="number" min="1" required /></div>
      <div className="form-group"><label htmlFor="term_months">Term (months)</label><input id="term_months" name="term_months" type="number" min="1" required /></div>
      <div className="form-group"><label htmlFor="purpose">What is the loan for?</label><textarea id="purpose" name="purpose" required /></div>
      <button className="btn btn-green" type="submit" disabled={form.pending}>{form.pending ? "Submitting..." : "Submit application"}</button>
    </form>
  );
}

export function StatusForm({ id, status }: { id: string; status: ApplicationStatus }) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  return (
    <form className="inline-form" action={async (formData) => {
      setSaved(false);
      const result = await updateApplicationStatus(formData);
      setError(result?.error ?? null);
      if (result && "ok" in result && result.ok) setSaved(true);
    }}>
      <input type="hidden" name="id" value={id} />
      <select name="status" defaultValue={status} aria-label="Application status">
        {statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
      <button className="btn btn-green" type="submit">Save</button>
      {saved ? <span style={{ color: "var(--green)", fontSize: "0.85rem", fontWeight: 600 }}>Saved</span> : null}
      {error ? <span className="form-error">{error}</span> : null}
    </form>
  );
}

export function RoleForm({ id, role, disabled }: { id: string; role: Role; disabled?: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  return (
    <form className="inline-form" action={async (formData) => {
      setSaved(false);
      const result = await updateUserRole(formData);
      setError(result?.error ?? null);
      if (result && "ok" in result && result.ok) setSaved(true);
    }}>
      <input type="hidden" name="id" value={id} />
      <select name="role" defaultValue={role} aria-label="User role" disabled={disabled}>
        <option value="customer">Customer</option>
        <option value="staff">Staff</option>
        <option value="admin">Admin</option>
      </select>
      <button className="btn btn-green" type="submit" disabled={disabled}>Save</button>
      {saved ? <span style={{ color: "var(--green)", fontSize: "0.85rem", fontWeight: 600 }}>Saved</span> : null}
      {error ? <span className="form-error">{error}</span> : null}
    </form>
  );
}

function ConfirmDeleteForm({
  id,
  label,
  confirmText,
  disabled,
  action,
}: {
  id: string;
  label: string;
  confirmText: string;
  disabled?: boolean;
  action: (formData: FormData) => Promise<{ error?: string; ok?: boolean } | void>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || !window.confirm(confirmText)) return;
    setPending(true);
    setError(null);
    const result = await action(new FormData(event.currentTarget));
    if (result?.error) setError(result.error);
    setPending(false);
  }

  return (
    <form className="inline-form" onSubmit={onSubmit}>
      <input type="hidden" name="id" value={id} />
      <button className="btn btn-danger" type="submit" disabled={disabled || pending}>
        {pending ? "Deleting..." : label}
      </button>
      {error ? <span className="form-error">{error}</span> : null}
    </form>
  );
}

export function DeleteApplicationForm({ id }: { id: string }) {
  return (
    <ConfirmDeleteForm
      id={id}
      label="Delete"
      confirmText="Delete this loan application? This action cannot be undone."
      action={deleteApplication}
    />
  );
}

export function DeletePostForm({ id }: { id: string }) {
  return (
    <ConfirmDeleteForm
      id={id}
      label="Delete post"
      confirmText="Delete this blog post? This action cannot be undone."
      action={deletePost}
    />
  );
}

export function DeleteUserForm({ id, disabled }: { id: string; disabled?: boolean }) {
  return (
    <ConfirmDeleteForm
      id={id}
      label="Delete"
      confirmText="Delete this account and all of its loan applications? This action cannot be undone."
      disabled={disabled}
      action={deleteUser}
    />
  );
}
