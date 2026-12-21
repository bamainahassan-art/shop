import { useRef, useState, type FormEvent } from 'react';
import { MapPin, Phone, Mail, MessageCircle, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useStore } from '../context/StoreContext.tsx';
import { GoogleMapsLocation } from '../components/GoogleMapsLocation.tsx';
import { buildWhatsAppUrl, cleanPhoneDigits } from '../data/defaults.ts';
import { db, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import { LIMITS } from '../types.ts';

export function ContactPage() {
  const { settings } = useStore();
  const mountedAtRef = useRef<number>(Date.now());

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedOk, setSubmittedOk] = useState(false);

  const phoneHref = `tel:${cleanPhoneDigits(settings.phone)}`;
  const waHref = buildWhatsAppUrl(settings.whatsapp);
  const mailHref = `mailto:${settings.email}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedOk(false);

    // Spam protection: honeypot & rapid submission check
    if (websiteHoneypot.trim().length > 0) {
      setSubmittedOk(true);
      return;
    }
    if (Date.now() - mountedAtRef.current < 1500) {
      setErrorMsg('Please review your message and wait a moment before submitting.');
      return;
    }

    const nameTrim = fullName.trim();
    const phoneTrim = phone.trim();
    const emailTrim = email.trim();
    const subjectTrim = subject.trim();
    const messageTrim = message.trim();

    if (nameTrim.length < 2 || nameTrim.length > LIMITS.ENQUIRY_NAME_MAX) {
      setErrorMsg('Please enter your full name (2–120 characters).');
      return;
    }
    if (phoneTrim.length < 7 || phoneTrim.length > LIMITS.ENQUIRY_PHONE_MAX) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (emailTrim && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      setErrorMsg('Please enter a valid email address or leave it blank.');
      return;
    }
    if (subjectTrim.length < 2 || subjectTrim.length > LIMITS.ENQUIRY_SUBJECT_MAX) {
      setErrorMsg('Please enter a subject for your enquiry.');
      return;
    }
    if (messageTrim.length < 5 || messageTrim.length > LIMITS.ENQUIRY_MESSAGE_MAX) {
      setErrorMsg('Please enter a short message (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const enquiryRef = doc(collection(db, 'enquiries'));
      await setDoc(enquiryRef, {
        fullName: nameTrim,
        phone: phoneTrim,
        email: emailTrim,
        subject: subjectTrim,
        message: messageTrim,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedOk(true);
      setFullName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'enquiries');
      } catch {
        setErrorMsg(
          'We could not submit your enquiry right now. Please call us or contact us directly on WhatsApp.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-16 space-y-16">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-[#A6851B]">Contact Us</p>
        <h1 className="font-display text-4xl font-semibold text-[#102B50]">
          Get in Touch
        </h1>
        <p className="text-sm md:text-base text-[#526074] leading-relaxed">
          Reach {settings.businessName} for product enquiries, availability checks, in-store
          collection, or delivery discussions.
        </p>
      </div>

      {/* Contact Details + Enquiry Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-6 border-b border-[#E2E6EC] pb-8">
            <h2 className="font-display text-2xl font-semibold text-[#102B50]">
              Official Business Details
            </h2>
            <div className="space-y-4 text-sm text-[#526074]">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#A6851B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#102B50]">{settings.businessName}</p>
                  <p className="leading-relaxed">{settings.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#A6851B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#102B50]">Telephone</p>
                  <a href={phoneHref} className="hover:text-[#102B50] underline tabular-nums">
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-[#1D7A4C] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#102B50]">WhatsApp</p>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#1D7A4C] underline tabular-nums"
                  >
                    {settings.whatsapp}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#A6851B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#102B50]">Email</p>
                  <a href={mailHref} className="hover:text-[#102B50] underline break-all">
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#A6851B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#102B50]">Operating Hours</p>
                  <p className="leading-relaxed whitespace-pre-line">{settings.operatingHours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E] transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4" />
              Call Now
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1D7A4C] hover:bg-[#16603B] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {/* Customer Enquiry Form */}
        <div className="lg:col-span-7 bg-[#F5F6F8] border border-[#E2E6EC] p-8">
          <h2 className="font-display text-2xl font-semibold text-[#102B50] mb-2">
            Customer Enquiry Form
          </h2>
          <p className="text-sm text-[#526074] mb-6">
            Send us a message and our team will respond using your preferred contact details.
          </p>

          {submittedOk && (
            <div className="mb-6 bg-white border border-[#1D7A4C]/40 p-4 flex items-start gap-3 text-sm text-[#102B50]">
              <CheckCircle2 className="w-5 h-5 text-[#1D7A4C] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Enquiry received</p>
                <p className="text-[#526074]">
                  Thank you for contacting {settings.businessName}. Our team will review your
                  message shortly.
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-6 bg-white border border-red-300 p-4 flex items-start gap-3 text-sm text-red-800">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p>{errorMsg}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Honeypot spam trap */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Leave empty</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteHoneypot}
                onChange={(e) => setWebsiteHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="enq-name" className="block text-sm font-medium text-[#102B50]">
                  Full name <span className="text-red-700">*</span>
                </label>
                <input
                  id="enq-name"
                  type="text"
                  required
                  maxLength={LIMITS.ENQUIRY_NAME_MAX}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6EC] focus:border-[#102B50]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="enq-phone" className="block text-sm font-medium text-[#102B50]">
                  Phone number <span className="text-red-700">*</span>
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  required
                  maxLength={LIMITS.ENQUIRY_PHONE_MAX}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., 080XXXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6EC] tabular-nums focus:border-[#102B50]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="enq-email" className="block text-sm font-medium text-[#102B50]">
                  Email address
                </label>
                <input
                  id="enq-email"
                  type="email"
                  maxLength={LIMITS.ENQUIRY_EMAIL_MAX}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6EC] focus:border-[#102B50]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="enq-subject" className="block text-sm font-medium text-[#102B50]">
                  Subject <span className="text-red-700">*</span>
                </label>
                <input
                  id="enq-subject"
                  type="text"
                  required
                  maxLength={LIMITS.ENQUIRY_SUBJECT_MAX}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Product enquiry, delivery, etc."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6EC] focus:border-[#102B50]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="enq-message" className="block text-sm font-medium text-[#102B50]">
                Message <span className="text-red-700">*</span>
              </label>
              <textarea
                id="enq-message"
                rows={5}
                required
                maxLength={LIMITS.ENQUIRY_MESSAGE_MAX}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your enquiry here..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6EC] focus:border-[#102B50]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Sending Enquiry…' : 'Send Enquiry'}
            </button>
          </form>
        </div>
      </div>

      {/* Google Maps Location */}
      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-[#102B50]">
            Location Map
          </h2>
          <p className="text-sm text-[#526074]">
            Bamaina Town, Birnin Kudu L.G.A, Jigawa State, Nigeria.
          </p>
        </div>
        <GoogleMapsLocation
          queryText={settings.mapQuery || settings.address}
          businessName={settings.businessName}
          address={settings.address}
        />
      </section>
    </div>
  );
}
