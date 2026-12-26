import Link from "next/link";
import { generatePageMetadata } from "@/lib/metadata";

export const metadata = generatePageMetadata(
  "Privacy",
  "What personal data CUVA Sports collects, why, who handles it, how long it is kept and the rights you have."
);

const EMAIL = "cuvasports@gmail.com";

/**
 * A fact nobody has confirmed yet. Kept visible on purpose: do not publish
 * this page while any remain, and do not delete one without an answer.
 * `npm run check-articles` counts what is left.
 */
function ToConfirm({ children }: { children?: React.ReactNode }) {
  return (
    <mark className="bg-[#FFF1C2] px-1 text-cuva-ink">
      [TO CONFIRM{children ? <>: {children}</> : null}]
    </mark>
  );
}

const Email = () => <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;

const sections = [
  ["who", "Who we are"],
  ["collect", "What we collect and why"],
  ["device", "Cookies and device storage"],
  ["video", "YouTube videos"],
  ["recipients", "Who handles your data"],
  ["transfers", "Transfers outside the UK"],
  ["retention", "How long we keep it"],
  ["rights", "Your rights"],
  ["withdraw", "Unsubscribing"],
  ["complaints", "Complaints"],
  ["reporting", "People named in our reports"],
  ["changes", "Changes to this page"],
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-12 min-[390px]:px-5 sm:px-6">
      <h1 className="font-heading text-4xl font-bold text-cuva-ink md:text-5xl">Privacy</h1>
      <p className="font-prose mt-4 text-[1.1875rem] leading-[1.5] text-cuva-navy-800">
        You can read CUVA Sports without giving us your name or an account. We
        receive personal details only when you send us a message or sign up for
        the newsletter. This page explains what happens to them.
      </p>
      <p className="font-ui mt-4 text-[0.8125rem] text-cuva-muted">
        Last updated: <ToConfirm>date of publication</ToConfirm>
      </p>

      <nav aria-label="On this page" className="mt-8 border-y border-cuva-rule py-3">
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {sections.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="font-ui target-44 flex items-center text-[0.9375rem] text-cuva-link hover:text-cuva-ink hover:underline hover:underline-offset-[3px]"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="prose-article break-words [&_h2]:scroll-mt-20">
        <h2 id="who">Who we are</h2>
        <p>
          CUVA Sports is the publication at cuvasports.com. The person or
          business legally responsible for your data (the
          &ldquo;controller&rdquo;) is{" "}
          <ToConfirm>full legal name and postal address</ToConfirm>.
        </p>
        <p>
          For anything about your data, email <Email />.
        </p>

        <h2 id="collect">What we collect and why</h2>

        <h3>When you use the contact form</h3>
        <p>
          We receive your name, email address, chosen subject and message. We
          use them to read and answer you. Our lawful basis is legitimate
          interests: we need these details to reply to people who write to us.
          You do not have to give them, but we cannot reply without them.
        </p>

        <h3>When you sign up for the newsletter</h3>
        <p>
          We receive your email address and use it only to send you the CUVA
          Sports newsletter. Our lawful basis is your consent, which you can
          withdraw at any time.
        </p>

        <h3>Technical details sent with either form</h3>
        <p>
          Both forms are delivered by a service called Web3Forms. It may also
          record your IP address, browser type, the time you sent the form and
          the page you came from. This helps it deliver messages and block spam,
          and our lawful basis is legitimate interests in running forms that
          work and are not abused.
        </p>

        <h3>When you email us directly</h3>
        <p>
          We receive your email address and whatever you choose to write. We use
          it to answer you, on the basis of legitimate interests.
        </p>

        <h3>When you visit the site</h3>
        <p>
          We use Vercel Web Analytics to see which pages are read, so that we can
          improve the site. It records the page address, the site you came from,
          approximate location, device type, operating system, browser and time.
          The page address can include words typed into our search box, so please
          do not search for private information. Vercel says it recognises a visit
          using a code made from the request, discards that code after 24 hours,
          and does not tie page views to an individual or an IP address. Our
          lawful basis is legitimate interests in understanding how the site is
          used.
        </p>
        <p>
          Vercel also hosts the site. Like any web host, it processes your IP
          address and request details to deliver pages and keep the service
          secure, on the basis of legitimate interests.
        </p>
        <p>
          We do not sell personal data, show advertising based on it, or use it to
          make automated decisions about you. Our shop page is a preview: it takes
          no orders or payments.
        </p>

        <h2 id="device">Cookies and device storage</h2>
        <p>
          We do not set cookies. Vercel Web Analytics works without them. If we
          offer a language switch and you use it, your choice is saved on your own
          device under the name &ldquo;cuva-lang&rdquo; so the site opens in the
          same language next time. It is not sent to us, and clearing your browser
          data removes it.
        </p>

        <h2 id="video">YouTube videos</h2>
        <p>
          Some pages include a YouTube video. Nothing is sent to YouTube until you
          press play. When you do, the player loads from YouTube&rsquo;s
          privacy-enhanced address, Google receives your IP address and browser
          details, and YouTube will store information on your device and collect
          data about your viewing. Google decides how it uses that data: see{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Google&rsquo;s privacy policy
          </a>
          .
        </p>

        <h2 id="recipients">Who handles your data</h2>
        <ul>
          <li>
            <strong>Web3Forms (Web3Creative, India)</strong> receives and stores
            form submissions and emails them to us.
          </li>
          <li>
            <strong>Google</strong> provides the Gmail address listed on this page,
            and YouTube videos.{" "}
            <ToConfirm>
              the inbox that receives form submissions, and who can open it
            </ToConfirm>
          </li>
          <li>
            <strong>Vercel (United States)</strong> hosts the site and provides
            visitor statistics.
          </li>
          <li>
            <strong>Newsletter sending</strong>:{" "}
            <ToConfirm>which service sends the newsletter and stores the list</ToConfirm>
          </li>
        </ul>
        <p>
          We may also share information if the law requires it. Links to X and other
          sites take you to services with their own privacy policies.
        </p>

        <h2 id="transfers">Transfers outside the UK</h2>
        <p>
          Web3Forms is based in India and uses servers in the United States and
          suppliers in other regions. Vercel and Google are based in the United
          States. Your data may therefore leave the UK.
        </p>
        <p>
          The legal safeguards for these transfers are{" "}
          <ToConfirm>
            the UK transfer agreement or adequacy decision relied on for Web3Forms,
            Vercel and Google
          </ToConfirm>
          . Email <Email /> for details or a copy.
        </p>

        <h2 id="retention">How long we keep it</h2>
        <ul>
          <li>
            <strong>Form submissions held by Web3Forms</strong>: its standard period
            is three years, or 30 days for messages marked as spam.{" "}
            <ToConfirm>the period set on our account</ToConfirm>
          </li>
          <li>
            <strong>Messages in our inbox</strong>:{" "}
            <ToConfirm>how long we keep correspondence</ToConfirm>
          </li>
          <li>
            <strong>Newsletter address</strong>: until you unsubscribe. We then keep{" "}
            <ToConfirm>
              whether a minimal record is kept so that you are not emailed again
            </ToConfirm>
          </li>
          <li>
            <strong>Visitor statistics</strong>:{" "}
            <ToConfirm>the reporting period on our Vercel plan</ToConfirm>
          </li>
        </ul>

        <h2 id="rights">Your rights</h2>
        <p>
          <strong>
            You have the right to object to any use of your data that is based on
            legitimate interests.
          </strong>{" "}
          That covers the contact form, visitor statistics and hosting. Tell us and
          we will stop unless we have a compelling reason not to.
        </p>
        <p>You can also ask us to:</p>
        <ul>
          <li>give you a copy of the personal data we hold about you</li>
          <li>correct anything wrong or incomplete</li>
          <li>delete your data</li>
          <li>limit how we use it while a concern is looked into</li>
          <li>
            send you, or another service, the newsletter details you gave us in a
            reusable format
          </li>
        </ul>
        <p>
          These rights have some legal limits. Email <Email />. It is free, and we
          will normally answer within one month. We may need to check who you are
          first.
        </p>

        <h2 id="withdraw">Unsubscribing</h2>
        <p>
          You can withdraw your consent to the newsletter at any time. Email{" "}
          <a href={`mailto:${EMAIL}?subject=Unsubscribe`}>{EMAIL}</a> with the word
          &ldquo;Unsubscribe&rdquo; from the address you signed up with. This does
          not affect emails already sent.
        </p>

        <h2 id="complaints">Complaints</h2>
        <p>
          If you are unhappy with how we have handled your data, email <Email /> with
          the subject &ldquo;Data protection complaint&rdquo;, or use our{" "}
          <Link href="/contact">contact form</Link>. We will acknowledge it within 30
          days, look into it without undue delay and tell you the outcome.
        </p>
        <p>
          You can also complain to the Information Commissioner&rsquo;s Office, the
          UK regulator, at{" "}
          <a href="https://ico.org.uk/make-a-complaint/" target="_blank" rel="noopener noreferrer">
            ico.org.uk/make-a-complaint
          </a>{" "}
          or on 0303 123 1113.
        </p>

        <h2 id="reporting">People named in our reports</h2>
        <p>
          Our journalism names players, managers, officials and others involved in
          sport, using what our reporters see, public information and match data. We
          do this on the basis of legitimate interests in reporting sport, and data
          protection law makes specific allowances for journalism. If something about
          you is wrong, email <Email /> and we will look at it.
        </p>

        <h2 id="changes">Changes to this page</h2>
        <p>
          We will update this page when what we do changes, and tell newsletter
          subscribers before using their details for anything new.
        </p>
      </div>
    </div>
  );
}
