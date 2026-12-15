import type { Metadata } from "next";
import Link from "next/link";
import { LoanCalculator } from "@/components/Forms";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Loan Calculator",
  description: "Estimate your monthly loan payments, total interest, and total repayment with the Anekama Microfinance calculator.",
  alternates: { canonical: "/calculator" },
};

export default function CalculatorPage() {
  return (
    <>
      <PageHero title="Loan Calculator" text="Estimate your loan payments" image="/img/at.jpg" />
      <main>
        <section className="section">
          <div className="container calc-grid">
            <LoanCalculator />
            <div className="calculator-info">
              <h3>Understanding Your Loan</h3>
              <p>
                Our loan calculator helps you estimate your monthly payments based on the loan amount, term, and flat monthly
                interest rate. Remember that this is an estimate and actual loan terms may vary based on your creditworthiness
                and other factors.
              </p>
              <h4>Tips for Borrowing</h4>
              <ul className="tips">
                <li>Only borrow what you need and can comfortably repay</li>
                <li>Shorter loan terms typically have lower total interest costs</li>
                <li>Consider your monthly budget when choosing a repayment term</li>
                <li>Review all loan terms and conditions before accepting</li>
              </ul>
              <Link href="/apply" className="btn btn-green">Apply for a Loan</Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
