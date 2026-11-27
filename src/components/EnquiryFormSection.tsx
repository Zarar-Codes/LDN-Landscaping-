import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Mail,
  MapPin,
  Phone,
  Trash2,
  Upload,
} from 'lucide-react';
import {LDN_BUSINESS, PROJECT_TYPE_OPTIONS} from '../data/ldnData';
import {RevealSection} from './MotionPrimitives';

export interface EnquiryPrefill {
  projectType?: string;
  preferredMaterials?: string;
  notes?: string;
  nonce: number;
}

interface EnquiryFormSectionProps {
  prefill: EnquiryPrefill | null;
}

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  postcode: string;
  projectType: string;
  dimensions: string;
  currentSpace: string;
  desiredChanges: string;
  preferredMaterials: string;
  needsRemoval: string;
  gardenAccess: string;
  startTimeframe: string;
  budgetRange: string;
  hasDrawings: string;
  materialsSelected: string;
  website: string; // invisible honeypot
}

const INITIAL_FORM: FormState = {
  fullName: '',
  email: '',
  phone: '',
  postcode: '',
  projectType: '',
  dimensions: '',
  currentSpace: '',
  desiredChanges: '',
  preferredMaterials: '',
  needsRemoval: '',
  gardenAccess: '',
  startTimeframe: '',
  budgetRange: '',
  hasDrawings: '',
  materialsSelected: '',
  website: '',
};

const MAX_FILES = 5;
const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

interface SubmissionSuccess {
  referenceId: string;
  submittedAt: string;
  attachmentCount: number;
  projectType: string;
  fullName: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function EnquiryFormSection({prefill}: EnquiryFormSectionProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [files, setFiles] = useState<File[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [fileError, setFileError] = useState<string>('');
  const [submitError, setSubmitError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const [success, setSuccess] = useState<SubmissionSuccess | null>(null);

  const formStartedAtRef = useRef<number>(Date.now());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!prefill) return;
    setSuccess(null);
    setForm((prev) => ({
      ...prev,
      projectType: prefill.projectType || prev.projectType,
      preferredMaterials: prefill.preferredMaterials
        ? prefill.preferredMaterials
        : prev.preferredMaterials,
      desiredChanges:
        prefill.notes && !prev.desiredChanges
          ? prefill.notes
          : prev.desiredChanges,
    }));
    if (prefill.projectType) {
      setFieldErrors((prev) => {
        const next = {...prev};
        delete next.projectType;
        return next;
      });
    }
  }, [prefill]);

  const updateField = (name: keyof FormState, value: string) => {
    setForm((prev) => ({...prev, [name]: value}));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = {...prev};
        delete next[name];
        return next;
      });
    }
  };

  const addValidatedFiles = (incoming: FileList | File[]) => {
    setFileError('');
    const list = Array.from(incoming);
    const nextFiles = [...files];

    for (const file of list) {
      if (nextFiles.length >= MAX_FILES) {
        setFileError(`You can attach up to ${MAX_FILES} files per enquiry.`);
        break;
      }
      if (!ALLOWED_TYPES.has(file.type)) {
        setFileError(
          `"${file.name}" is not a supported format. Please upload JPG, PNG, WebP, or PDF files.`,
        );
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFileError(`"${file.name}" exceeds the 8 MB per-file limit.`);
        continue;
      }
      const duplicate = nextFiles.some(
        (existing) =>
          existing.name === file.name && existing.size === file.size,
      );
      if (!duplicate) {
        nextFiles.push(file);
      }
    }
    setFiles(nextFiles);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addValidatedFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      addValidatedFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setFileError('');
  };

  const validateClientSide = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (form.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (form.phone.replace(/[^\d+]/g, '').length < 9) {
      errors.phone = 'Please enter a valid UK telephone or mobile number.';
    }
    if (!/^[A-Za-z0-9\s]{4,10}$/.test(form.postcode.trim())) {
      errors.postcode = 'Please enter your project postcode (e.g. TW18 3AW).';
    }
    if (!form.projectType) {
      errors.projectType = 'Please select the main type of work you need.';
    }
    if (form.desiredChanges.trim().length < 10) {
      errors.desiredChanges =
        'Please briefly describe what you would like to change, replace, or install.';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const errors = validateClientSide();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstKey = Object.keys(errors)[0];
      document.getElementById(`field-${firstKey}`)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = new FormData();
      (Object.keys(form) as Array<keyof FormState>).forEach((key) => {
        payload.append(key, form[key]);
      });
      payload.append('formStartedAt', String(formStartedAtRef.current));
      files.forEach((f) => payload.append('attachments', f));

      const response = await fetch('/api/enquiries', {
        method: 'POST',
        body: payload,
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        referenceId?: string;
        submittedAt?: string;
        attachmentCount?: number;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setSubmitError(
          data.error ||
            'Your enquiry could not be submitted right now. Please try again or call +44 7961 710313.',
        );
        return;
      }

      setSuccess({
        referenceId: data.referenceId || 'LDN-RECEIVED',
        submittedAt: data.submittedAt || new Date().toISOString(),
        attachmentCount: data.attachmentCount ?? files.length,
        projectType: form.projectType,
        fullName: form.fullName.trim(),
      });
      setForm(INITIAL_FORM);
      setFiles([]);
      setFieldErrors({});
      formStartedAtRef.current = Date.now();
    } catch {
      setSubmitError(
        'Network error while sending your enquiry. Please check your connection or call +44 7961 710313.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 bg-[#F7F6F2] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left Column: Direct Contact Details & What Happens Next */}
          <RevealSection className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="text-[13px] font-medium text-[#1F4A37]">
              Project Enquiry &amp; Quotation
            </p>
            <h2
              id="contact-heading"
              className="mt-3 font-display text-[clamp(1.85rem,3.3vw,2.7rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#181C1A]"
            >
              Tell Us About Your Outdoor Project.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.68] text-[#464F4A]">
              Whether you’re planning a new patio, replacing your fencing,
              installing decking, or improving your lawn, share a few details
              about your project so the LDN team can understand what you’re
              looking for.
            </p>

            {/* Consistent Verified Business Contact Details */}
            <div className="mt-8 space-y-4 border-t border-[#181C1A]/12 pt-7">
              <a
                href={LDN_BUSINESS.phoneHref}
                className="group flex items-start gap-3.5 text-[#181C1A] transition-colors hover:text-[#1F4A37]"
              >
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4A37]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[12px] text-[#525B55]">Telephone</p>
                  <p className="font-display text-[16px] font-bold tabular-nums">
                    {LDN_BUSINESS.phoneDisplay}
                  </p>
                </div>
              </a>

              <a
                href={LDN_BUSINESS.emailHref}
                className="group flex items-start gap-3.5 text-[#181C1A] transition-colors hover:text-[#1F4A37]"
              >
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4A37]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[12px] text-[#525B55]">Email</p>
                  <p className="font-display text-[15.5px] font-bold break-all">
                    {LDN_BUSINESS.email}
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-3.5 text-[#181C1A]">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4A37]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[12px] text-[#525B55]">Address</p>
                  <address className="not-italic text-[14.5px] leading-[1.55] text-[#2F3632]">
                    {LDN_BUSINESS.addressLine1},<br />
                    {LDN_BUSINESS.town}, {LDN_BUSINESS.postcode},<br />
                    {LDN_BUSINESS.county}, {LDN_BUSINESS.country}
                  </address>
                </div>
              </div>
            </div>

            <div className="mt-8 border border-[#181C1A]/10 bg-[#ECEAE3] p-5 text-[13.5px] leading-[1.6] text-[#464F4A]">
              <p className="font-semibold text-[#181C1A]">
                What happens after you enquire?
              </p>
              <p className="mt-1.5">
                Your project summary and any attached garden photographs are
                reviewed directly so we can arrange an initial discussion and,
                where appropriate, a site assessment prior to preparing a
                quotation.
              </p>
            </div>
          </RevealSection>

          {/* Right Column: Structured Project Enquiry Form */}
          <RevealSection delay={0.06} className="lg:col-span-8">
            <div className="border border-[#181C1A]/12 bg-white p-6 sm:p-9 lg:p-10">
              {success ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="py-6 text-left"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center bg-[#1F4A37]/10 text-[#1F4A37]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl sm:text-[28px] font-bold text-[#181C1A]">
                    Thank you, {success.fullName}. Your enquiry has been logged.
                  </h3>
                  <p className="mt-3 max-w-xl text-[15px] leading-[1.65] text-[#464F4A]">
                    We have recorded your{' '}
                    <strong className="font-semibold text-[#181C1A]">
                      {success.projectType}
                    </strong>{' '}
                    enquiry
                    {success.attachmentCount > 0
                      ? ` along with ${success.attachmentCount} attached file${success.attachmentCount > 1 ? 's' : ''}`
                      : ''}
                    . Please keep your reference number below if you choose to
                    follow up by phone or email.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 border border-[#181C1A]/10 bg-[#F7F6F2] p-5 text-[14px]">
                    <div>
                      <p className="text-[12px] text-[#525B55]">
                        Enquiry Reference
                      </p>
                      <p className="mt-1 font-display font-bold text-[#181C1A] tabular-nums">
                        {success.referenceId}
                      </p>
                    </div>
                    <div>
                      <p className="text-[12px] text-[#525B55]">
                        Direct Telephone
                      </p>
                      <p className="mt-1 font-display font-bold text-[#181C1A] tabular-nums">
                        {LDN_BUSINESS.phoneDisplay}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSuccess(null)}
                    className="mt-7 inline-flex min-h-[46px] items-center justify-center border border-[#181C1A]/20 px-5 py-2.5 text-[14px] font-semibold text-[#181C1A] transition-colors hover:bg-[#F7F6F2] cursor-pointer"
                  >
                    Submit Another Project Enquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-8"
                  aria-label="LDN Landscaping project enquiry form"
                >
                  {/* Invisible Honeypot Field for Spam Protection */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="field-website">Website</label>
                    <input
                      id="field-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => updateField('website', e.target.value)}
                    />
                  </div>

                  {/* Step 1: Contact Information */}
                  <div>
                    <h3 className="font-display text-[17px] font-bold text-[#181C1A]">
                      1. Contact Information
                    </h3>
                    <p className="mt-1 text-[13px] text-[#525B55]">
                      Required fields are marked with an asterisk (*).
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="field-fullName"
                          className="block text-[13.5px] font-medium text-[#181C1A]"
                        >
                          Full name *
                        </label>
                        <input
                          id="field-fullName"
                          type="text"
                          required
                          autoComplete="name"
                          value={form.fullName}
                          onChange={(e) =>
                            updateField('fullName', e.target.value)
                          }
                          aria-invalid={Boolean(fieldErrors.fullName)}
                          aria-describedby={
                            fieldErrors.fullName ? 'err-fullName' : undefined
                          }
                          placeholder="Your name"
                          className="mt-1.5 w-full min-h-[46px] border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3.5 py-2.5 text-[15px] text-[#181C1A] placeholder:text-[#7A837D] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                        />
                        {fieldErrors.fullName && (
                          <p
                            id="err-fullName"
                            className="mt-1 text-[12.5px] text-red-700"
                          >
                            {fieldErrors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="field-email"
                          className="block text-[13.5px] font-medium text-[#181C1A]"
                        >
                          Email address *
                        </label>
                        <input
                          id="field-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={form.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          aria-invalid={Boolean(fieldErrors.email)}
                          aria-describedby={
                            fieldErrors.email ? 'err-email' : undefined
                          }
                          placeholder="name@example.co.uk"
                          className="mt-1.5 w-full min-h-[46px] border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3.5 py-2.5 text-[15px] text-[#181C1A] placeholder:text-[#7A837D] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                        />
                        {fieldErrors.email && (
                          <p
                            id="err-email"
                            className="mt-1 text-[12.5px] text-red-700"
                          >
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="field-phone"
                          className="block text-[13.5px] font-medium text-[#181C1A]"
                        >
                          Phone number *
                        </label>
                        <input
                          id="field-phone"
                          type="tel"
                          required
                          autoComplete="tel"
                          value={form.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          aria-invalid={Boolean(fieldErrors.phone)}
                          aria-describedby={
                            fieldErrors.phone ? 'err-phone' : undefined
                          }
                          placeholder="07xxx xxxxxx"
                          className="mt-1.5 w-full min-h-[46px] border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3.5 py-2.5 text-[15px] text-[#181C1A] placeholder:text-[#7A837D] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                        />
                        {fieldErrors.phone && (
                          <p
                            id="err-phone"
                            className="mt-1 text-[12.5px] text-red-700"
                          >
                            {fieldErrors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="field-postcode"
                          className="block text-[13.5px] font-medium text-[#181C1A]"
                        >
                          Project postcode *
                        </label>
                        <input
                          id="field-postcode"
                          type="text"
                          required
                          autoComplete="postal-code"
                          value={form.postcode}
                          onChange={(e) =>
                            updateField('postcode', e.target.value.toUpperCase())
                          }
                          aria-invalid={Boolean(fieldErrors.postcode)}
                          aria-describedby={
                            fieldErrors.postcode ? 'err-postcode' : undefined
                          }
                          placeholder="e.g. TW18 3AW"
                          className="mt-1.5 w-full min-h-[46px] border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3.5 py-2.5 text-[15px] text-[#181C1A] placeholder:text-[#7A837D] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                        />
                        {fieldErrors.postcode && (
                          <p
                            id="err-postcode"
                            className="mt-1 text-[12.5px] text-red-700"
                          >
                            {fieldErrors.postcode}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Project Type Selector & Scope */}
                  <div className="border-t border-[#181C1A]/10 pt-7">
                    <h3 className="font-display text-[17px] font-bold text-[#181C1A]">
                      2. Project Details
                    </h3>

                    <fieldset className="mt-4">
                      <legend className="text-[13.5px] font-medium text-[#181C1A]">
                        What type of work do you need? *
                      </legend>
                      <div
                        id="field-projectType"
                        tabIndex={-1}
                        className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3"
                      >
                        {PROJECT_TYPE_OPTIONS.map((option) => {
                          const selected = form.projectType === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => updateField('projectType', option)}
                              aria-pressed={selected}
                              className={`min-h-[44px] border px-3.5 py-2.5 text-left text-[13.5px] font-medium transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#1F4A37] bg-[#1F4A37] text-white'
                                  : 'border-[#181C1A]/15 bg-[#F7F6F2]/60 text-[#2F3632] hover:border-[#181C1A]/35 hover:bg-white'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                      {fieldErrors.projectType && (
                        <p className="mt-1.5 text-[12.5px] text-red-700">
                          {fieldErrors.projectType}
                        </p>
                      )}
                    </fieldset>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="field-dimensions"
                          className="block text-[13.5px] font-medium text-[#181C1A]"
                        >
                          Approximate project dimensions
                        </label>
                        <input
                          id="field-dimensions"
                          type="text"
                          value={form.dimensions}
                          onChange={(e) =>
                            updateField('dimensions', e.target.value)
                          }
                          placeholder="e.g. 5m x 4m patio or 18m fence run"
                          className="mt-1.5 w-full min-h-[46px] border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3.5 py-2.5 text-[14.5px] text-[#181C1A] placeholder:text-[#7A837D] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="field-preferredMaterials"
                          className="block text-[13.5px] font-medium text-[#181C1A]"
                        >
                          Preferred materials (if known)
                        </label>
                        <input
                          id="field-preferredMaterials"
                          type="text"
                          value={form.preferredMaterials}
                          onChange={(e) =>
                            updateField('preferredMaterials', e.target.value)
                          }
                          placeholder="e.g. Porcelain paving, composite decking, natural turf"
                          className="mt-1.5 w-full min-h-[46px] border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3.5 py-2.5 text-[14.5px] text-[#181C1A] placeholder:text-[#7A837D] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label
                        htmlFor="field-currentSpace"
                        className="block text-[13.5px] font-medium text-[#181C1A]"
                      >
                        Description of the current outdoor space
                      </label>
                      <textarea
                        id="field-currentSpace"
                        rows={2}
                        value={form.currentSpace}
                        onChange={(e) =>
                          updateField('currentSpace', e.target.value)
                        }
                        placeholder="e.g. Sloped rear lawn with older concrete slabs and timber fence on two sides"
                        className="mt-1.5 w-full border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3.5 py-2.5 text-[14.5px] text-[#181C1A] placeholder:text-[#7A837D] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="mt-4">
                      <label
                        htmlFor="field-desiredChanges"
                        className="block text-[13.5px] font-medium text-[#181C1A]"
                      >
                        What would you like to change or install? *
                      </label>
                      <textarea
                        id="field-desiredChanges"
                        rows={3}
                        required
                        value={form.desiredChanges}
                        onChange={(e) =>
                          updateField('desiredChanges', e.target.value)
                        }
                        aria-invalid={Boolean(fieldErrors.desiredChanges)}
                        aria-describedby={
                          fieldErrors.desiredChanges
                            ? 'err-desiredChanges'
                            : undefined
                        }
                        placeholder="Outline the layout, seating area, boundary work, turfing, decking, or planting you have in mind..."
                        className="mt-1.5 w-full border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3.5 py-2.5 text-[14.5px] text-[#181C1A] placeholder:text-[#7A837D] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.desiredChanges && (
                        <p
                          id="err-desiredChanges"
                          className="mt-1 text-[12.5px] text-red-700"
                        >
                          {fieldErrors.desiredChanges}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="field-needsRemoval"
                          className="block text-[13px] font-medium text-[#181C1A]"
                        >
                          Existing work needing removal?
                        </label>
                        <select
                          id="field-needsRemoval"
                          value={form.needsRemoval}
                          onChange={(e) =>
                            updateField('needsRemoval', e.target.value)
                          }
                          className="mt-1.5 w-full min-h-[46px] border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3 py-2 text-[14px] text-[#181C1A] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                        >
                          <option value="">Select an option</option>
                          <option value="Yes — removal required">
                            Yes — removal required
                          </option>
                          <option value="No — clear ground">
                            No — clear ground
                          </option>
                          <option value="Unsure / discuss on site">
                            Unsure / discuss on site
                          </option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="field-gardenAccess"
                          className="block text-[13px] font-medium text-[#181C1A]"
                        >
                          Vehicle or equipment access?
                        </label>
                        <select
                          id="field-gardenAccess"
                          value={form.gardenAccess}
                          onChange={(e) =>
                            updateField('gardenAccess', e.target.value)
                          }
                          className="mt-1.5 w-full min-h-[46px] border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3 py-2 text-[14px] text-[#181C1A] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                        >
                          <option value="">Select access type</option>
                          <option value="Direct vehicle / driveway access">
                            Direct vehicle / driveway access
                          </option>
                          <option value="Side gate / pedestrian pathway">
                            Side gate / pedestrian pathway
                          </option>
                          <option value="Rear alley / lane access">
                            Rear alley / lane access
                          </option>
                          <option value="Through house only">
                            Through house only
                          </option>
                          <option value="Unsure">Unsure</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="field-startTimeframe"
                          className="block text-[13px] font-medium text-[#181C1A]"
                        >
                          Preferred start timeframe
                        </label>
                        <select
                          id="field-startTimeframe"
                          value={form.startTimeframe}
                          onChange={(e) =>
                            updateField('startTimeframe', e.target.value)
                          }
                          className="mt-1.5 w-full min-h-[46px] border border-[#181C1A]/18 bg-[#F7F6F2]/50 px-3 py-2 text-[14px] text-[#181C1A] focus:border-[#1F4A37] focus:bg-white focus:outline-none"
                        >
                          <option value="">Select timeframe</option>
                          <option value="As soon as practical">
                            As soon as practical
                          </option>
                          <option value="Within 1–3 months">
                            Within 1–3 months
                          </option>
                          <option value="3–6 months ahead">
                            3–6 months ahead
                          </option>
                          <option value="Flexible / planning stage">
                            Flexible / planning stage
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Step 3: File Upload (Garden Photos, Inspiration, Drawings, Measurements) */}
                  <div className="border-t border-[#181C1A]/10 pt-7">
                    <h3 className="font-display text-[17px] font-bold text-[#181C1A]">
                      3. Photos, Drawings or Measurements (Optional)
                    </h3>
                    <p className="mt-1 text-[13px] text-[#525B55]">
                      Attach current garden photographs, inspiration images,
                      sketches, or measurements. Up to 5 files (JPG, PNG, WebP,
                      or PDF · max 8 MB each).
                    </p>

                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      className={`mt-3.5 border border-dashed p-5 text-center transition-colors ${
                        isDragging
                          ? 'border-[#1F4A37] bg-[#1F4A37]/5'
                          : 'border-[#181C1A]/25 bg-[#F7F6F2]/60'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                        onChange={handleFileChange}
                        className="sr-only"
                        id="field-attachments"
                      />
                      <Upload
                        className="mx-auto h-5 w-5 text-[#1F4A37]"
                        aria-hidden="true"
                      />
                      <p className="mt-2 text-[14px] font-medium text-[#181C1A]">
                        Drag and drop garden photos or project files here
                      </p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-3 inline-flex min-h-[40px] items-center border border-[#181C1A]/20 bg-white px-4 py-1.5 text-[13px] font-semibold text-[#181C1A] transition-colors hover:border-[#1F4A37] hover:text-[#1F4A37] cursor-pointer"
                      >
                        Choose Files
                      </button>
                    </div>

                    {fileError && (
                      <p
                        role="alert"
                        className="mt-2 flex items-center gap-1.5 text-[12.5px] text-red-700"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{fileError}</span>
                      </p>
                    )}

                    {files.length > 0 && (
                      <ul className="mt-3 divide-y divide-[#181C1A]/8 border border-[#181C1A]/12 bg-[#F7F6F2]">
                        {files.map((file, idx) => (
                          <li
                            key={`${file.name}-${file.size}`}
                            className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13.5px]"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FileText
                                className="h-4 w-4 shrink-0 text-[#1F4A37]"
                                aria-hidden="true"
                              />
                              <span className="truncate font-medium text-[#181C1A]">
                                {file.name}
                              </span>
                              <span className="shrink-0 text-[12px] text-[#525B55] tabular-nums">
                                ({formatBytes(file.size)})
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFile(idx)}
                              aria-label={`Remove ${file.name}`}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#525B55] hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Step 4: Optional Qualification Fields (Budget strictly optional) */}
                  <div className="border-t border-[#181C1A]/10 pt-6">
                    <button
                      type="button"
                      onClick={() => setShowOptional((prev) => !prev)}
                      aria-expanded={showOptional}
                      className="text-[13.5px] font-semibold text-[#1F4A37] underline underline-offset-4 cursor-pointer"
                    >
                      {showOptional
                        ? 'Hide optional planning details'
                        : '+ Add optional planning details (budget range, drawings, material status)'}
                    </button>

                    {showOptional && (
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 bg-[#F7F6F2] p-4 sm:p-5">
                        <div>
                          <label
                            htmlFor="field-budgetRange"
                            className="block text-[13px] font-medium text-[#181C1A]"
                          >
                            Approximate budget (Optional)
                          </label>
                          <select
                            id="field-budgetRange"
                            value={form.budgetRange}
                            onChange={(e) =>
                              updateField('budgetRange', e.target.value)
                            }
                            className="mt-1.5 w-full min-h-[44px] border border-[#181C1A]/18 bg-white px-3 py-2 text-[13.5px] text-[#181C1A] focus:border-[#1F4A37] focus:outline-none"
                          >
                            <option value="">Prefer not to specify</option>
                            <option value="Under £2,500">Under £2,500</option>
                            <option value="£2,500 – £5,000">
                              £2,500 – £5,000
                            </option>
                            <option value="£5,000 – £10,000">
                              £5,000 – £10,000
                            </option>
                            <option value="£10,000 – £20,000">
                              £10,000 – £20,000
                            </option>
                            <option value="Over £20,000">Over £20,000</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="field-hasDrawings"
                            className="block text-[13px] font-medium text-[#181C1A]"
                          >
                            Do you have drawings or a design?
                          </label>
                          <select
                            id="field-hasDrawings"
                            value={form.hasDrawings}
                            onChange={(e) =>
                              updateField('hasDrawings', e.target.value)
                            }
                            className="mt-1.5 w-full min-h-[44px] border border-[#181C1A]/18 bg-white px-3 py-2 text-[13.5px] text-[#181C1A] focus:border-[#1F4A37] focus:outline-none"
                          >
                            <option value="">Select</option>
                            <option value="Yes — drawings ready">
                              Yes — drawings ready
                            </option>
                            <option value="Rough sketch / measurements">
                              Rough sketch / measurements
                            </option>
                            <option value="No — looking for guidance">
                              No — looking for guidance
                            </option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="field-materialsSelected"
                            className="block text-[13px] font-medium text-[#181C1A]"
                          >
                            Materials already chosen?
                          </label>
                          <select
                            id="field-materialsSelected"
                            value={form.materialsSelected}
                            onChange={(e) =>
                              updateField('materialsSelected', e.target.value)
                            }
                            className="mt-1.5 w-full min-h-[44px] border border-[#181C1A]/18 bg-white px-3 py-2 text-[13.5px] text-[#181C1A] focus:border-[#1F4A37] focus:outline-none"
                          >
                            <option value="">Select</option>
                            <option value="Yes — chosen">Yes — chosen</option>
                            <option value="Narrowing down options">
                              Narrowing down options
                            </option>
                            <option value="Not yet">Not yet</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Error Banner */}
                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 border border-red-300 bg-red-50 px-4 py-3.5 text-[14px] text-red-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Submit Action */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-[#181C1A]/10 pt-6">
                    <p className="text-[12.5px] leading-relaxed text-[#525B55]">
                      Your details are used solely to review and respond to your
                      project enquiry.
                    </p>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex min-h-[52px] shrink-0 items-center justify-center bg-[#1F4A37] px-8 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#163628] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap cursor-pointer"
                    >
                      {isSubmitting
                        ? 'Sending Your Enquiry...'
                        : 'Send Project Enquiry'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
